import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { safeFetch, UnsafeUrlError } from '@/lib/ssrf';
import { extractRecipeFromHtml } from '@/lib/recipeParser';

const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60_000;

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const windowStart = new Date(Date.now() - RATE_WINDOW_MS).toISOString();
  const { count } = await supabase
    .from('import_requests')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .gte('created_at', windowStart);

  if ((count ?? 0) >= RATE_LIMIT) {
    return NextResponse.json({ error: 'Too many import requests, try again in a minute' }, { status: 429 });
  }

  await supabase.from('import_requests').insert({ user_id: user.id });

  const { url } = await request.json();
  if (typeof url !== 'string' || !url) {
    return NextResponse.json({ error: 'Missing url' }, { status: 400 });
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return NextResponse.json({ error: "That doesn't look like a valid URL" }, { status: 400 });
  }

  try {
    const { body, finalUrl } = await safeFetch(parsedUrl.toString());
    const extracted = extractRecipeFromHtml(body, finalUrl);

    if (!extracted) {
      return NextResponse.json(
        { error: "Couldn't parse a recipe from that page — paste the text instead" },
        { status: 422 }
      );
    }

    return NextResponse.json({ recipe: extracted, sourceUrl: finalUrl });
  } catch (err) {
    if (err instanceof UnsafeUrlError) {
      return NextResponse.json({ error: 'That URL cannot be fetched' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Could not fetch that page' }, { status: 502 });
  }
}
