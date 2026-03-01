import { useState, useMemo, useEffect } from "react";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import CategoryBar from "@/components/CategoryBar";
import RestaurantCard from "@/components/RestaurantCard";
import CartDrawer from "@/components/CartDrawer";
import { supabase } from "@/lib/supabase"; 
import { Restaurant } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

const Index = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState(""); 
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRestaurants = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('restaurants')
          .select('*')
          .eq('is_active', true); 

        if (error) throw error;
        setRestaurants(data as Restaurant[] || []);
      } catch (error: any) {
        console.error("Database Error:", error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchRestaurants();
  }, []);

  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((r) => {
      const lowerQuery = searchQuery.toLowerCase().trim();
      const matchesCategory = selectedCategory === "all" || 
        (r.categories && r.categories.some(cat => cat.toLowerCase() === selectedCategory.toLowerCase()));
      const matchesName = r.name.toLowerCase().includes(lowerQuery);
      const matchesCuisine = r.cuisine.toLowerCase().includes(lowerQuery);
      const matchesDishes = r.categories && r.categories.some(cat => 
        cat.toLowerCase().includes(lowerQuery)
      );
      return matchesCategory && (matchesName || matchesCuisine || matchesDishes);
    });
  }, [selectedCategory, searchQuery, restaurants]);

  const featuredRestaurants = useMemo(() => 
    restaurants.filter((r) => r.featured), 
  [restaurants]);

  return (
    <div className="min-h-screen bg-background pb-20 overflow-x-hidden">
      <Header onSearch={setSearchQuery} />
      <CartDrawer />

      {/* FIXED: Added mx-auto and horizontal padding */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10">
        <HeroSection />

        <section className="space-y-4">
          <h2 className="text-2xl font-bold tracking-tight">What are you craving?</h2>
          <CategoryBar selected={selectedCategory} onSelect={setSelectedCategory} />
        </section>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-48 w-full rounded-2xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {selectedCategory === "all" && !searchQuery && featuredRestaurants.length > 0 && (
              <section className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold tracking-tight text-primary">Featured restaurants</h2>
                  <span className="text-sm text-muted-foreground font-medium">Top picks for you</span>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {featuredRestaurants.map((r, i) => (
                    <RestaurantCard key={r.id} restaurant={r} index={i} />
                  ))}
                </div>
              </section>
            )}

            <section className="space-y-6">
              <div className="border-b pb-4">
                <h2 className="text-2xl font-bold tracking-tight">
                  {searchQuery 
                    ? `Results for "${searchQuery}"` 
                    : selectedCategory === "all" 
                      ? "All Restaurants" 
                      : `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Favorites`}
                </h2>
              </div>
              
              {filteredRestaurants.length === 0 ? (
                <div className="text-center py-24 bg-slate-50 rounded-3xl border-2 border-dashed">
                  <div className="max-w-xs mx-auto space-y-3">
                    <p className="text-xl font-bold text-slate-900">No restaurants found</p>
                    <button 
                      onClick={() => {setSearchQuery(""); setSelectedCategory("all");}}
                      className="mt-4 px-6 py-2 bg-primary text-white rounded-full font-medium hover:bg-primary/90 transition-all shadow-md"
                    >
                      Clear all filters
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredRestaurants.map((r, i) => (
                    <RestaurantCard key={r.id} restaurant={r} index={i} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <footer className="border-t border-border bg-card mt-20">
        {/* FIXED: Added mx-auto and horizontal padding */}
        <div className="container mx-auto px-4 py-16 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary mx-auto mb-4">
            <span className="text-lg font-bold text-primary-foreground">A</span>
          </div>
          <p className="font-bold text-xl text-foreground mb-2">AmariBites</p>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            Bringing the best local flavors straight to your doorstep since 2026.
          </p>
          <div className="mt-8 pt-8 border-t border-border/50 text-xs text-muted-foreground">
            © 2026 AmariBites. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;