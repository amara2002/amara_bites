import { useState } from "react";
import { ArrowLeft, CheckCircle, CreditCard, MapPin, Loader2, ShieldCheck, Lock } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

const CheckoutPage = () => {
  const { items, subtotal, deliveryFee, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [loading, setLoading] = useState(false);

  const handlePlaceOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (items.length === 0) return;

    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const address = `${formData.get('street')}, ${formData.get('apt') || ''}, ${formData.get('city')}, ${formData.get('zip')}`;

    try {
      const { data: { user } } = await supabase.auth.getUser();

      // 1. Insert Order
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert([{
          restaurant_id: items[0].menuItem.restaurant_id,
          customer_id: user?.id || null,
          total_amount: total,
          delivery_address: address,
          status: "pending",
        }])
        .select().single();

      if (orderError) throw orderError;

      // 2. Insert Items
      const orderItems = items.map((item) => ({
        order_id: order.id,
        menu_item_id: item.menuItem.id,
        quantity: item.quantity,
        price_at_time: item.menuItem.price,
      }));

      await supabase.from("order_items").insert(orderItems);

      setOrderPlaced(true);
      clearCart();
      toast.success("Payment successful!");
      setTimeout(() => navigate("/order-confirmation"), 2000);

    } catch (error: any) {
      toast.error(error.message || "Checkout failed");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && !orderPlaced) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <h1 className="text-xl font-bold">Your cart is empty</h1>
        <Link to="/" className="text-orange-600 mt-2 font-bold">Browse Menu</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <Header />
      <CartDrawer />

      <main className="container max-w-6xl py-10 px-4">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm font-bold text-slate-500 mb-8 hover:text-slate-900 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Store
        </button>

        <AnimatePresence mode="wait">
          {orderPlaced ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center py-20 bg-white rounded-3xl shadow-sm border">
              <div className="bg-emerald-100 p-4 rounded-full mb-4">
                <CheckCircle className="h-12 w-12 text-emerald-600" />
              </div>
              <h1 className="text-2xl font-black">Order Received!</h1>
              <p className="text-slate-500">Redirecting to tracking page...</p>
            </motion.div>
          ) : (
            <div className="grid lg:grid-cols-12 gap-10">
              
              {/* LEFT COLUMN: FORMS */}
              <div className="lg:col-span-7 space-y-8">
                <section>
                  <h1 className="text-3xl font-black mb-2">Checkout</h1>
                  <p className="text-slate-500 font-medium">Complete your order by providing delivery and payment details.</p>
                </section>

                <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-6">
                  {/* Address Card */}
                  <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-4">
                    <h2 className="text-lg font-bold flex items-center gap-2 mb-2">
                      <MapPin className="h-5 w-5 text-orange-600" /> Shipping Address
                    </h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5"><Label className="text-xs uppercase font-bold text-slate-400">Street</Label><Input name="street" className="h-12" required /></div>
                      <div className="space-y-1.5"><Label className="text-xs uppercase font-bold text-slate-400">Apt/Suite</Label><Input name="apt" className="h-12" /></div>
                      <div className="space-y-1.5"><Label className="text-xs uppercase font-bold text-slate-400">City</Label><Input name="city" className="h-12" required /></div>
                      <div className="space-y-1.5"><Label className="text-xs uppercase font-bold text-slate-400">Zip Code</Label><Input name="zip" className="h-12" required /></div>
                    </div>
                  </div>

                  {/* Payment Card */}
                  <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-4">
                    <h2 className="text-lg font-bold flex items-center gap-2 mb-2">
                      <CreditCard className="h-5 w-5 text-orange-600" /> Payment Method
                    </h2>
                    <div className="space-y-4">
                      <div className="space-y-1.5"><Label className="text-xs uppercase font-bold text-slate-400">Card Number</Label><Input placeholder="0000 0000 0000 0000" className="h-12 font-mono" required /></div>
                      <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-1.5"><Label className="text-xs uppercase font-bold text-slate-400">Expiry</Label><Input placeholder="MM/YY" className="h-12" required /></div>
                         <div className="space-y-1.5"><Label className="text-xs uppercase font-bold text-slate-400">CVV</Label><Input placeholder="***" type="password" className="h-12" required /></div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>

              {/* RIGHT COLUMN: STICKY SUMMARY (UDEMY STYLE) */}
              <div className="lg:col-span-5">
                <div className="sticky top-24 space-y-6">
                  <div className="bg-white p-6 rounded-2xl border shadow-lg space-y-6">
                    <h2 className="text-xl font-bold border-b pb-4">Order Summary</h2>
                    
                    <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                      {items.map((item) => (
                        <div key={item.menuItem.id} className="flex gap-4">
                          <img src={item.menuItem.image_url} className="h-16 w-16 rounded-xl object-cover border" />
                          <div className="flex-1">
                            <h4 className="text-sm font-bold text-slate-900 leading-tight">{item.menuItem.name}</h4>
                            <p className="text-xs text-slate-500 mt-1">Quantity: {item.quantity}</p>
                            <p className="text-sm font-black mt-1">${(item.menuItem.price * item.quantity).toFixed(2)}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-3 pt-4 border-t">
                      <div className="flex justify-between text-sm text-slate-600"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                      <div className="flex justify-between text-sm text-slate-600"><span>Delivery</span><span className="text-emerald-600 font-bold uppercase text-[10px]">Free</span></div>
                      <Separator />
                      <div className="flex justify-between items-center py-2">
                        <span className="text-lg font-bold text-slate-900">Total:</span>
                        <span className="text-2xl font-black text-orange-600">${total.toFixed(2)}</span>
                      </div>
                    </div>

                    <Button 
                      form="checkout-form"
                      type="submit" 
                      disabled={loading}
                      className="w-full h-14 text-lg font-black rounded-xl bg-orange-600 hover:bg-orange-700 shadow-xl shadow-orange-100 transition-all active:scale-[0.98]"
                    >
                      {loading ? <Loader2 className="animate-spin" /> : "Complete Payment"}
                    </Button>

                    <div className="flex flex-col items-center gap-3 pt-4">
                       <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          <ShieldCheck size={14} className="text-emerald-500" /> 30-Day Money Back Guarantee
                       </div>
                       <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          <Lock size={12} /> Secure Checkout
                       </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default CheckoutPage;