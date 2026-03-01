import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export const useRealtimeOrders = () => {
  const [orders, setOrders] = useState<any[]>([]);

  const fetchOrders = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Get the restaurant ID first
    const { data: restaurant } = await supabase
      .from('restaurants')
      .select('id')
      .eq('owner_id', user.id)
      .maybeSingle();

    if (restaurant) {
      const { data } = await supabase
        .from("orders")
        .select("*")
        .eq('restaurant_id', restaurant.id)
        .order("created_at", { ascending: false });
      setOrders(data || []);
    }
  };

  useEffect(() => {
    fetchOrders();

    // Listen for NEW orders (INSERT) and status updates (UPDATE)
    const channel = supabase
      .channel("admin-orders-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        () => fetchOrders()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { orders };
};