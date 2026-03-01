import { useEffect, useState } from "react"; // Added
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { CartProvider } from "@/context/CartContext";
import { supabase } from "@/lib/supabase"; // Import your supabase client

import Index from "./pages/Index";
import RestaurantPage from "./pages/RestaurantPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderConfirmation from "./pages/OrderConfirmation";
import NotFound from "./pages/NotFound";
import AdminLayout from "./components/layouts/AdminLayout";
import AdminOrders from "./pages/admin/AdminOrders";
import MenuManager from "./pages/admin/MenuManager";
import AdminLogin from "./pages/admin/AdminLogin";

const queryClient = new QueryClient();

const App = () => {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Check if a session exists in LocalStorage on startup
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // 2. Listen for Auth changes (Login/Logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // 3. Show nothing (or a spinner) while checking the session
  // This stops the app from jumping to the Index page by mistake
  if (loading) return null; 

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <CartProvider>
          <Toaster />
          <Sonner position="top-center" />
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Index />} />
              <Route path="/restaurant/:id" element={<RestaurantPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order-confirmation" element={<OrderConfirmation />} />
              
              {/* Login Logic: If already logged in, skip login page and go to admin */}
              <Route 
                path="/login" 
                element={session ? <Navigate to="/admin/orders" replace /> : <AdminLogin />} 
              />

              {/* Protected Admin Routes */}
              <Route 
                path="/admin" 
                element={session ? <AdminLayout /> : <Navigate to="/login" replace />}
              >
                <Route index element={<Navigate to="/admin/orders" replace />} /> 
                <Route path="orders" element={<AdminOrders />} />
                <Route path="menu" element={<MenuManager />} />
                <Route path="dashboard" element={<Navigate to="/admin/orders" replace />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;