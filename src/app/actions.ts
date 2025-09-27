
'use server';

import { recommendBestRestaurant, type RecommendBestRestaurantOutput } from '@/ai/flows/recommend-best-restaurant';
import { z } from 'zod';

const SearchSchema = z.object({
  food: z.string().min(1, { message: 'Please enter a food to search for.' }),
  location: z.string().min(1, { message: 'Location is required.' }),
});

export async function searchForRestaurant(
  formData: FormData
): Promise<{ recommendation?: RecommendBestRestaurantOutput; error?: string; }> {
  const validatedFields = SearchSchema.safeParse({
    food: formData.get('food'),
    location: formData.get('location'),
  });

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors.food?.[0] || 'Invalid input.',
    };
  }

  const { food, location } = validatedFields.data;

  try {
    // This simulates a delay, as AI model responses can take time.
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const recommendation = await recommendBestRestaurant({ food, location });
    
    if (!recommendation.restaurant) {
      return {
        error: recommendation.reason || 'Could not find a suitable restaurant. Try a different food or location!',
      };
    }

    return { recommendation };
  } catch (e) {
    console.error(e);
    return {
      error: 'An unexpected error occurred while searching. Please try again later.',
    };
  }
}
