import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { MapPin, Phone, Star, Building, MessageSquareQuote } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import type { RecommendBestRestaurantOutput } from "@/ai/flows/recommend-best-restaurant";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface RestaurantCardProps {
  data: RecommendBestRestaurantOutput;
}

export function RestaurantCard({ data }: RestaurantCardProps) {
  const { restaurant, reason } = data;
  const placeholderImage = PlaceHolderImages.find(img => img.id === 'restaurant-placeholder');

  if (!restaurant) {
    return null;
  }

  return (
    <div className="w-full max-w-2xl mx-auto animate-in fade-in-50 duration-500">
      <Card className="overflow-hidden w-full shadow-lg hover:shadow-2xl transition-shadow duration-300 border-2 border-transparent hover:border-primary/50">
        {placeholderImage && (
          <div className="relative h-56 w-full">
            <Image
              src={placeholderImage.imageUrl}
              alt={`A delicious dish from ${restaurant.name}`}
              fill
              className="object-cover"
              data-ai-hint={placeholderImage.imageHint}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>
        )}
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <div className="flex-grow">
                  <CardTitle className="font-headline text-3xl text-primary">{restaurant.name}</CardTitle>
                  <CardDescription className="flex items-center gap-2 pt-1 text-base">
                      <Building className="w-4 h-4 text-muted-foreground" /> {restaurant.cuisineType}
                  </CardDescription>
              </div>
              <Badge variant="outline" className="p-2 text-base self-start sm:self-center">
                <div className="flex items-center gap-1.5">
                    <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                    <span className="font-bold text-lg">{restaurant.rating.toFixed(1)}</span>
                    <span className="text-muted-foreground font-normal">/ 5</span>
                </div>
              </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 text-base">
            <Separator />
            <div className="flex items-start gap-3 pt-2">
                <MapPin className="w-5 h-5 text-accent mt-1 shrink-0" />
                <span>{restaurant.address}</span>
            </div>
            <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-accent shrink-0" />
                <span>{restaurant.contactInformation}</span>
            </div>
        </CardContent>
        {reason && (
          <CardFooter className="bg-secondary/50 p-4 mt-2">
            <div className="text-sm text-muted-foreground italic flex items-start gap-3">
              <MessageSquareQuote className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold not-italic text-foreground mb-1">Why we recommend it:</h4>
                <p>{reason}</p>
              </div>
            </div>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
