// Design-review sandbox fixture data — mirrors the design prototype's demo
// content so the UI can be reviewed without a Supabase project. The /preview
// routes bypass auth (see middleware.ts). Delete this folder before deploying.
import type { Recipe, RecipeWithDetails, ShoppingItem } from '@/lib/types';

export const FIXTURE_RECIPES: Recipe[] = [
  {
    id: 'stirfry',
    household_id: 'h1',
    title: 'Weeknight Chicken Stir-Fry',
    source_url: 'https://seriouseats.com/stirfry',
    source_domain: 'seriouseats.com',
    image_url: null,
    total_time_text: '25 min',
    base_servings: 4,
    created_by: null,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
  },
  {
    id: 'salmon',
    household_id: 'h1',
    title: 'Miso Butter Salmon',
    source_url: 'https://justonecookbook.com/salmon',
    source_domain: 'justonecookbook.com',
    image_url: null,
    total_time_text: '30 min',
    base_servings: 4,
    created_by: null,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8).toISOString(),
  },
  {
    id: 'ragu',
    household_id: 'h1',
    title: 'Sunday Ragù',
    source_url: 'https://bonappetit.com/ragu',
    source_domain: 'bonappetit.com',
    image_url: null,
    total_time_text: '3 hr',
    base_servings: 6,
    created_by: null,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
  },
  {
    id: 'shrimp',
    household_id: 'h1',
    title: 'Garlic Butter Shrimp',
    source_url: 'https://smittenkitchen.com/shrimp',
    source_domain: 'smittenkitchen.com',
    image_url: null,
    total_time_text: '15 min',
    base_servings: 4,
    created_by: null,
    created_at: new Date().toISOString(),
  },
];

export const FIXTURE_RECIPE_DETAILS: Record<string, RecipeWithDetails> = {
  stirfry: {
    ...FIXTURE_RECIPES[0],
    ingredients: [
      { id: 'i1', recipe_id: 'stirfry', name: 'Chicken breast', amount: 500, unit: 'g', raw_text: null, position: 0 },
      { id: 'i2', recipe_id: 'stirfry', name: 'Soy sauce', amount: 3, unit: 'tbsp', raw_text: null, position: 1 },
      { id: 'i3', recipe_id: 'stirfry', name: 'Garlic', amount: 3, unit: 'cloves', raw_text: null, position: 2 },
      { id: 'i4', recipe_id: 'stirfry', name: 'Broccoli', amount: 2, unit: 'cups', raw_text: null, position: 3 },
      { id: 'i5', recipe_id: 'stirfry', name: 'Rice', amount: 2, unit: 'cups', raw_text: null, position: 4 },
      { id: 'i6', recipe_id: 'stirfry', name: 'Ginger', amount: 1, unit: 'tbsp', raw_text: null, position: 5 },
    ],
    steps: [
      { id: 's1', recipe_id: 'stirfry', position: 0, text: 'Marinate chicken in soy sauce, ginger and garlic for 10 minutes.' },
      { id: 's2', recipe_id: 'stirfry', position: 1, text: 'Heat oil in a wok over high heat, stir-fry chicken until browned.' },
      { id: 's3', recipe_id: 'stirfry', position: 2, text: 'Add broccoli, cook 3 minutes.' },
      { id: 's4', recipe_id: 'stirfry', position: 3, text: 'Add remaining sauce, toss, serve over rice.' },
    ],
  },
};

export const FIXTURE_SHOPPING: ShoppingItem[] = [
  { id: '1', household_id: 'h1', name: 'Garlic', normalized_name: 'garlic', amount: 5, unit: 'cloves', category: 'Produce', checked: false, sources: ['Stir-Fry', 'Salmon'], updated_at: '' },
  { id: '2', household_id: 'h1', name: 'Broccoli', normalized_name: 'broccoli', amount: 2, unit: 'cups', category: 'Produce', checked: false, sources: ['Stir-Fry'], updated_at: '' },
  { id: '3', household_id: 'h1', name: 'Onion', normalized_name: 'onion', amount: 1, unit: '', category: 'Produce', checked: true, sources: ['Ragù'], updated_at: '' },
  { id: '4', household_id: 'h1', name: 'Chicken breast', normalized_name: 'chicken breast', amount: 500, unit: 'g', category: 'Meat & Seafood', checked: false, sources: ['Stir-Fry'], updated_at: '' },
  { id: '5', household_id: 'h1', name: 'Salmon fillet', normalized_name: 'salmon fillet', amount: 2, unit: '', category: 'Meat & Seafood', checked: false, sources: ['Salmon'], updated_at: '' },
  { id: '6', household_id: 'h1', name: 'Butter', normalized_name: 'butter', amount: 50, unit: 'g', category: 'Dairy', checked: false, sources: ['Salmon'], updated_at: '' },
  { id: '7', household_id: 'h1', name: 'Parmesan', normalized_name: 'parmesan', amount: 100, unit: 'g', category: 'Dairy', checked: false, sources: ['Ragù'], updated_at: '' },
  { id: '8', household_id: 'h1', name: 'Rice', normalized_name: 'rice', amount: 4, unit: 'cups', category: 'Pantry', checked: false, sources: ['Stir-Fry', 'Salmon'], updated_at: '' },
  { id: '9', household_id: 'h1', name: 'Soy sauce', normalized_name: 'soy sauce', amount: 3, unit: 'tbsp', category: 'Pantry', checked: true, sources: ['Stir-Fry'], updated_at: '' },
];
