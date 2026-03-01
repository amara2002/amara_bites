import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Clock, MapPin, Star, Utensils } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import MenuItemCard from "@/components/MenuItemCard";
import { supabase } from "@/lib/supabase"; 
import { Restaurant, MenuItem } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

const RestaurantPage = () => {
  const { id } = useParams<{ id: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRestaurantData = async () => {
      setLoading(true);
      try {
        // 1. Fetch Restaurant Details
        const { data: restaurantData, error: restError } = await supabase
          .from('restaurants')
          .select('*')
          .eq('id', id)
          .single();

        if (restError) throw restError;

        // 2. Fetch Menu Items (Sorted by category and availability)
        const { data: menuData, error: menuError } = await supabase
          .from('menu_items')
          .select('*')
          .eq('restaurant_id', id)
          .order('category', { ascending: true });

        if (menuError) throw menuError;

        setRestaurant(restaurantData as Restaurant);
        setItems(menuData as MenuItem[] || []);
      } catch (error) {
        console.error("Error fetching restaurant data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchRestaurantData();
  }, [id]);

  // Group items by category (e.g., Starters, Mains, Drinks)
  const categorizedItems = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    items.forEach((item) => {
      const cat = item.category || "Main Menu";
      const list = map.get(cat) || [];
      list.push(item);
      map.set(cat, list);
    });
    return map;
  }, [items]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container py-12 space-y-8">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-6 w-1/4" />
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {[1, 2, 4].map((i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <Utensils className="h-16 w-16 text-muted-foreground mb-4" />
        <h1 className="text-2xl font-bold text-slate-900">Restaurant not found</h1>
        <p className="text-slate-500 mb-6">The kitchen you're looking for seems to be closed.</p>
        <Link to="/" className="px-6 py-2 bg-primary text-white rounded-full font-medium">
          Back to Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <CartDrawer />

      {/* Hero Section */}
      <div className="relative h-64 md:h-96 w-full overflow-hidden">
        <img
          src={restaurant.image_url || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4"}
          alt={restaurant.name}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute top-6 left-6 z-20">
          <Link
            to="/"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-lg hover:bg-white transition-all text-slate-900"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </div>
        
        <div className="absolute bottom-10 left-0 right-0 z-20 container text-white">
           <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">{restaurant.name}</h1>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-sm font-medium text-slate-200">
                <span className="bg-primary/20 backdrop-blur-md px-3 py-1 rounded-full border border-primary/30 text-primary-foreground">
                  {restaurant.cuisine}
                </span>
                <span className="flex items-center gap-1"><Star className="h-4 w-4 fill-primary text-primary" /> {restaurant.rating}</span>
                <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {restaurant.delivery_time}</span>
              </div>
           </motion.div>
        </div>
      </div>

      <main className="container py-12">
        {/* Mobile Info Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 p-6 bg-slate-50 rounded-2xl border border-slate-100">
          <div className="text-center md:border-r">
            <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Delivery</p>
            <p className="font-bold text-slate-900">${Number(restaurant.delivery_fee).toFixed(2)}</p>
          </div>
          <div className="text-center md:border-r">
            <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Rating</p>
            <p className="font-bold text-slate-900">{restaurant.rating} / 5</p>
          </div>
          <div className="text-center md:border-r">
             <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Reviews</p>
             <p className="font-bold text-slate-900">{restaurant.review_count}+</p>
          </div>
          <div className="text-center">
             <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Price</p>
             <p className="font-bold text-slate-900">{restaurant.price_range}</p>
          </div>
        </div>

        {/* Menu Items */}
        <div className="space-y-16">
          <AnimatePresence>
            {Array.from(categorizedItems.entries()).map(([category, catItems]) => (
              <motion.section 
                key={category}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
              >
                <div className="flex items-center gap-4 mb-8">
                  <h2 className="text-2xl font-bold text-slate-900">{category}</h2>
                  <div className="h-px flex-1 bg-slate-100" />
                </div>
                
                <div className="grid gap-8 md:grid-cols-2">
                  {catItems.map((item, i) => (
                    <MenuItemCard
                      key={item.id}
                      item={item}
                      restaurantName={restaurant.name}
                      index={i}
                    />
                  ))}
                </div>
              </motion.section>
            ))}
          </AnimatePresence>
          
          {items.length === 0 && (
            <div className="text-center py-24 bg-slate-50 rounded-3xl border-2 border-dashed">
              <p className="text-xl font-bold text-slate-900">Menu is currently empty</p>
              <p className="text-sm text-slate-500 mt-2">The restaurant hasn't uploaded their menu yet.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default RestaurantPage;