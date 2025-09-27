'use server';

/**
 * @fileOverview A restaurant recommendation AI agent.
 *
 * - recommendBestRestaurant - A function that recommends the best restaurant for a given food.
 * - RecommendBestRestaurantInput - The input type for the recommendBestRestaurant function.
 * - RecommendBestRestaurantOutput - The return type for the recommendBestRestaurant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendBestRestaurantInputSchema = z.object({
  food: z.string().describe('The name of the food the user is craving.'),
  location: z.string().describe('The user\'s current location.'),
});
export type RecommendBestRestaurantInput = z.infer<
  typeof RecommendBestRestaurantInputSchema
>;

const RestaurantSchema = z.object({
  name: z.string().describe('The name of the restaurant.'),
  address: z.string().describe('The address of the restaurant.'),
  contactInformation: z.string().describe('The contact information of the restaurant.'),
  rating: z.number().describe('The rating of the restaurant.'),
  cuisineType: z.string().describe('The cuisine type of the restaurant.'),
  reviews: z.array(z.string()).describe('A list of user reviews for the restaurant.'),
});

const RecommendBestRestaurantOutputSchema = z.object({
  restaurant: RestaurantSchema.optional().describe(
    'The best nearby restaurant that serves the specified food.'
  ),
  reason: z.string().describe('The reason why this restaurant is recommended.'),
});
export type RecommendBestRestaurantOutput = z.infer<
  typeof RecommendBestRestaurantOutputSchema
>;

const getRestaurantReviews = ai.defineTool({
  name: 'getRestaurantReviews',
  description: 'Retrieves the most recent user reviews for a given restaurant and food craving.',
  inputSchema: z.object({
    restaurantName: z.string().describe('The name of the restaurant.'),
    food: z.string().describe('The food the user is craving.'),
    location: z.string().describe('The user\'s current location.'),
  }),
  outputSchema: z.array(z.string()).describe('A list of user reviews.'),
},
async (input) => {
  // In a real application, this would call an external API or database to get the reviews.
  // For this example, we'll just return some dummy data.
  console.log(`Getting reviews for ${input.food} at ${input.restaurantName} in ${input.location}`);
  await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network latency
  return [
    `The ${input.food} at ${input.restaurantName} is amazing!`, `I love the ${input.food} here!`, `Best ${input.food} in town!`,
  ];
});

const findNearbyRestaurants = ai.defineTool({
  name: 'findNearbyRestaurants',
  description: 'Finds nearby restaurants that serve a specific type of food in a given location.',
  inputSchema: z.object({
    food: z.string().describe('The type of food to search for.'),
    location: z.string().describe('The user\'s current location.'),
  }),
  outputSchema: z.array(RestaurantSchema).describe('A list of nearby restaurants.'),
},
async (input) => {
  // This would call an external API (e.g., Google Places API) to find restaurants.
  // For this example, we'll return some hardcoded data.
  console.log(`Searching for restaurants serving ${input.food} in ${input.location}`);
  await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network latency

  return [
    {
      name: 'Delicious Delights',
      address: '123 Main St, Anytown',
      contactInformation: '555-123-4567',
      rating: 4.5,
      cuisineType: 'Italian',
      reviews: [],
    },
    {
      name: 'The Food Spot',
      address: '456 Elm St, Anytown',
      contactInformation: '555-987-6543',
      rating: 4.0,
      cuisineType: 'American',
      reviews: [],
    },
  ];
});


export async function recommendBestRestaurant(
  input: RecommendBestRestaurantInput
): Promise<RecommendBestRestaurantOutput> {
  return recommendBestRestaurantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendBestRestaurantPrompt',
  input: {schema: RecommendBestRestaurantInputSchema},
  output: {schema: RecommendBestRestaurantOutputSchema},
  tools: [getRestaurantReviews, findNearbyRestaurants],
  prompt: `You are a restaurant recommendation expert. A user is craving a specific food and is in a particular location. Your job is to recommend the best restaurant nearby that serves the food, based on user reviews. Use the findNearbyRestaurants tool to find restaurants, and then use the getRestaurantReviews tool to get user reviews for each restaurant.  Use the reviews to make a recommendation.

User is craving: {{{food}}}
User is in: {{{location}}} `,
});

const recommendBestRestaurantFlow = ai.defineFlow(
  {
    name: 'recommendBestRestaurantFlow',
    inputSchema: RecommendBestRestaurantInputSchema,
    outputSchema: RecommendBestRestaurantOutputSchema,
  },
  async input => {
    const nearbyRestaurants = await findNearbyRestaurants(input);

    if (!nearbyRestaurants || nearbyRestaurants.length === 0) {
      return {
        restaurant: undefined,
        reason: 'No restaurants found that serve that food in your area.',
      };
    }

    let bestRestaurant = null;
    let bestRestaurantRating = 0;
    let bestRestaurantReason = 'No reviews found.';

    for (const restaurant of nearbyRestaurants) {
      const reviews = await getRestaurantReviews({
        restaurantName: restaurant.name,
        food: input.food,
        location: input.location,
      });

      if (reviews && reviews.length > 0) {
        let totalRating = 0;
        for (const review of reviews) {
          // Simple sentiment analysis: count positive words
          const positiveWords = ['amazing', 'love', 'best', 'delicious'];
          let rating = 0; // Neutral sentiment
          for (const word of positiveWords) {
            if (review.toLowerCase().includes(word)) {
              rating += 1; // Positive sentiment
            }
          }
          totalRating += rating;
        }
        const averageRating = totalRating / reviews.length;

        if (averageRating > bestRestaurantRating) {
          bestRestaurant = restaurant;
          bestRestaurantRating = averageRating;
          bestRestaurantReason = 'Based on user reviews.';
        }
      }
    }

    if (!bestRestaurant) {
      return {
        restaurant: nearbyRestaurants[0],
        reason: bestRestaurantReason,
      };
    }

    return {
      restaurant: bestRestaurant,
      reason: bestRestaurantReason,
    };
  }
);
