import { Clock, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { Restaurant } from "@/types";
import { motion } from "framer-motion";

interface RestaurantCardProps {
  restaurant: Restaurant;
  index?: number;
}

const RestaurantCard = ({ restaurant, index = 0 }: RestaurantCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    > 
      <Link
        to={`/restaurant/${restaurant.id}`}
        className="group block rounded-xl overflow-hidden bg-card card-shadow hover:card-shadow-hover transition-all duration-300"
      >
        <div className="relative aspect-[16/10] overflow-hidden">
          <img
            src={restaurant.image_url} // Updated from image
            alt={restaurant.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          {restaurant.featured && (
            <span className="absolute top-3 left-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
              Featured
            </span>
          )}
          <div className="absolute bottom-3 right-3 rounded-full bg-background/90 backdrop-blur px-2.5 py-1 text-xs font-medium flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {restaurant.delivery_time} {/* Updated from deliveryTime */}
          </div>
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-card-foreground leading-tight">{restaurant.name}</h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                {restaurant.cuisine} · {restaurant.price_range} {/* Updated from priceRange */}
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-md bg-success/10 px-2 py-0.5 shrink-0">
              <Star className="h-3.5 w-3.5 fill-success text-success" />
              <span className="text-sm font-semibold text-success">{restaurant.rating}</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {restaurant.delivery_fee === 0  // Updated from deliveryFee
              ? "Free delivery" 
              : `$${Number(restaurant.delivery_fee).toFixed(2)} delivery` // Wrapped in Number() for safety
            } · {restaurant.review_count}+ ratings {/* Updated from reviewCount */}
          </p>
        </div>
      </Link>
    </motion.div>
  );
};

export default RestaurantCard;