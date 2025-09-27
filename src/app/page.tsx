"use client";

import { useState, useEffect, useTransition } from 'react';
import { searchForRestaurant } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

import { UtensilsCrossed, MapPin, Search, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RestaurantCard } from '@/components/restaurant-card';
import { Skeleton } from '@/components/ui/skeleton';
import type { RecommendBestRestaurantOutput } from '@/ai/flows/recommend-best-restaurant';

interface SearchResult {
  recommendation?: RecommendBestRestaurantOutput;
  error?: string;
}

export default function Home() {
  const [location, setLocation] = useState<string>('');
  const [isLocating, setIsLocating] = useState(true);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        // In a real app, you'd convert coords to a city name via a reverse geocoding API.
        // For this demo, we'll use a well-known location.
        setLocation('New York, NY'); 
        setIsLocating(false);
      },
      () => {
        // Handle error or user denial by using a fallback location.
        setLocation('New York, NY');
        setIsLocating(false);
        toast({
          title: "Location Access Denied",
          description: "Using a default location. For better recommendations, please enable location services.",
        });
      }
    );
  }, [toast]);

  const handleSubmit = async (formData: FormData) => {
    if (!location) {
      toast({
        title: "Location not available",
        description: "Please enable location services and try again.",
        variant: "destructive",
      });
      return;
    }
    
    setResult(null); // Clear previous results
    formData.set('location', location);
    
    startTransition(async () => {
      const response = await searchForRestaurant(formData);
      setResult(response);
      if (response.error) {
        toast({
          title: 'Search Failed',
          description: response.error,
          variant: 'destructive',
        });
      }
    });
  };

  return (
    <main className="min-h-screen bg-background font-body">
      <div className="container mx-auto px-4 py-8 sm:py-12">
        <header className="text-center mb-10">
          <div className="inline-block p-4 bg-primary/10 rounded-full mb-4 transition-transform hover:scale-110">
            <UtensilsCrossed className="w-12 h-12 text-primary" />
          </div>
          <h1 className="font-headline text-5xl md:text-6xl font-bold tracking-tight text-foreground">
            FlavorFinder
          </h1>
          <p className="text-lg text-muted-foreground mt-3 max-w-2xl mx-auto">
            Your AI-powered guide to the best eats near you. Just tell us what you're craving.
          </p>
        </header>
        
        <Card className="max-w-2xl mx-auto p-4 sm:p-6 shadow-xl border-t-4 border-primary bg-card">
          <form action={handleSubmit}>
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-2xl font-headline">Find Your Next Meal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-2">
                <Label htmlFor="food" className="sr-only">Food or Dish</Label>
                <Input
                  id="food"
                  name="food"
                  type="text"
                  placeholder="e.g., 'Neapolitan Pizza', 'Spicy Tuna Roll'..."
                  className="h-14 text-lg text-center"
                  required
                />
              </div>
              
              <div className="flex flex-col items-center gap-4">
                 <Button type="submit" size="lg" className="w-full sm:w-auto font-bold text-base py-6 px-8" disabled={isPending || isLocating}>
                    {isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Search className="mr-2 h-5 w-5" />}
                    Find Restaurant
                </Button>
                 <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 text-accent"/>
                    <span>Searching near:</span>
                    {isLocating ? <Skeleton className="h-4 w-24" /> : <span className="font-medium text-foreground">{location}</span>}
                 </div>
              </div>
            </CardContent>
          </form>
        </Card>

        <div className="mt-12">
          {isPending && (
            <div className="flex justify-center items-center flex-col gap-4 text-center">
              <Loader2 className="w-12 h-12 animate-spin text-primary"/>
              <p className="text-muted-foreground font-headline text-lg">Consulting the culinary cosmos...</p>
              <p className="text-sm text-muted-foreground">Analyzing reviews to find the perfect spot for you.</p>
            </div>
          )}
          {result?.recommendation && !isPending && (
             <RestaurantCard data={result.recommendation} />
          )}
        </div>
      </div>
    </main>
  );
}
