'use server';
/**
 * @fileOverview Summarizes recent reviews for a given restaurant.
 *
 * - summarizeReviewsForRestaurant - A function that takes a restaurant name and returns a summary of its recent reviews.
 * - SummarizeReviewsForRestaurantInput - The input type for the summarizeReviewsForRestaurant function.
 * - SummarizeReviewsForRestaurantOutput - The return type for the summarizeReviewsForRestaurant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeReviewsForRestaurantInputSchema = z.object({
  restaurantName: z.string().describe('The name of the restaurant to summarize reviews for.'),
});
export type SummarizeReviewsForRestaurantInput = z.infer<typeof SummarizeReviewsForRestaurantInputSchema>;

const SummarizeReviewsForRestaurantOutputSchema = z.object({
  reviewSummary: z.string().describe('A summary of recent reviews for the restaurant.'),
});
export type SummarizeReviewsForRestaurantOutput = z.infer<typeof SummarizeReviewsForRestaurantOutputSchema>;

export async function summarizeReviewsForRestaurant(input: SummarizeReviewsForRestaurantInput): Promise<SummarizeReviewsForRestaurantOutput> {
  return summarizeReviewsForRestaurantFlow(input);
}

const summarizeReviewsPrompt = ai.definePrompt({
  name: 'summarizeReviewsPrompt',
  input: {schema: SummarizeReviewsForRestaurantInputSchema},
  output: {schema: SummarizeReviewsForRestaurantOutputSchema},
  prompt: `Summarize the recent reviews for the restaurant "{{{restaurantName}}}". Focus on the overall sentiment and common themes or opinions expressed in the reviews.`,
});

const summarizeReviewsForRestaurantFlow = ai.defineFlow(
  {
    name: 'summarizeReviewsForRestaurantFlow',
    inputSchema: SummarizeReviewsForRestaurantInputSchema,
    outputSchema: SummarizeReviewsForRestaurantOutputSchema,
  },
  async input => {
    const {output} = await summarizeReviewsPrompt(input);
    return output!;
  }
);
