import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, MapPin, Loader2, CheckCircle, Trash2, Ban, ChefHat, DollarSign, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

const statusConfig: Record<string, { color: string; label: string }> = {
  pending: { color: "bg-amber-100 text-amber-700 border-amber-200", label: "New Order" },
  preparing: { color: "bg-blue-100 text-blue-700 border-blue-200", label: "In Kitchen" },
  delivered: { color: "bg-emerald-100 text-emerald-700 border-emerald-200", label: "Completed" },
  cancelled: { color: "bg-red-100 text-red-700 border-red-200", label: "Cancelled" },
};

const AdminOrders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const stats = useMemo(() => {
    // Only count non-cancelled orders for revenue
    const activeOrders = orders.filter(o => o.status !== 'cancelled');
    const total = activeOrders.reduce((acc, curr) => acc + Number(curr.total_amount || 0), 0);
    return { total, count: activeOrders.length };
  }, [orders]);

  const fetchOrders = async () => {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false }); // Show everything, including cancelled for the admin

    if (error) {
      console.error(error);
      toast.error("Failed to sync with database");
    } else {
      setOrders(data || []);
    }
    setLoading(false);
  };

  const updateStatus = async (orderId: string, newStatus: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (!error) {
      toast.success(`Order marked as ${newStatus}`);
      // fetchOrders() will be called automatically by the Realtime listener
    } else {
      toast.error("Status update failed");
    }
  };

  const deleteOrder = async (orderId: string) => {
    const confirmDelete = window.confirm("PERMANENT DELETE: This will remove the order and its items from history. Proceed?");
    if (!confirmDelete) return;

    // Supabase will handle order_items if "On Delete: Cascade" is set in the DB
    const { error } = await supabase
      .from('orders')
      .delete()
      .eq('id', orderId);

    if (!error) {
      toast.success("Order record purged from database");
    } else {
      toast.error("Delete failed: Check foreign key constraints");
    }
  };

  useEffect(() => {
    fetchOrders();

    // Listen for ALL changes to keep the UI perfectly in sync with the DB
    const channel = supabase
      .channel("kitchen-updates")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, (payload) => {
        if (payload.eventType === "INSERT") {
          const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
          audio.play().catch(() => {});
          toast.info("🔔 New Order Received!");
        }
        fetchOrders(); // Refresh for any change (Insert, Update, Delete)
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center py-40 gap-4">
      <Loader2 className="animate-spin text-orange-600" size={48} />
      <p className="font-bold text-slate-400 uppercase tracking-widest">Opening Kitchen...</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 px-4">
      {/* Summary Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6 border-none shadow-sm bg-orange-600 text-white flex items-center justify-between">
          <div>
            <p className="text-orange-100 text-sm font-medium">Daily Revenue</p>
            <h3 className="text-3xl font-black">${stats.total.toFixed(2)}</h3>
          </div>
          <DollarSign size={40} className="opacity-20" />
        </Card>
        <Card className="p-6 border-none shadow-sm bg-white border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-sm font-medium">Active Orders</p>
            <h3 className="text-3xl font-black text-slate-900">{stats.count}</h3>
          </div>
          <ShoppingBag size={40} className="text-slate-100" />
        </Card>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <ChefHat className="text-orange-600" /> Live Kitchen Display
        </h2>
        <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1 animate-pulse">
          <div className="h-2 w-2 bg-emerald-500 rounded-full" /> LIVE SYSTEM
        </span>
      </div>

      {/* Orders List */}
      <div className="grid gap-4">
        {orders.length === 0 ? (
          <Card className="p-20 text-center border-2 border-dashed bg-white">
            <p className="text-slate-400 font-medium tracking-tight">Waiting for hungry customers... 🍕</p>
          </Card>
        ) : (
          orders.map((order) => (
            <Card key={order.id} className={`p-5 border-none shadow-sm transition-all bg-white overflow-hidden relative ${order.status === 'cancelled' ? 'opacity-60 grayscale-[0.5]' : ''}`}>
              <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                order.status === 'pending' ? 'bg-amber-500' : 
                order.status === 'preparing' ? 'bg-blue-500' : 
                order.status === 'delivered' ? 'bg-emerald-500' : 'bg-red-500'
              }`} />
              
              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="font-black text-xl text-slate-900">#{order.id.slice(0, 5).toUpperCase()}</span>
                    <Badge className={`${statusConfig[order.status]?.color || "bg-slate-100"} border-none px-3 py-1`}>
                      {statusConfig[order.status]?.label || order.status}
                    </Badge>
                  </div>
                  <div className="flex items-start gap-2 text-slate-600">
                    <MapPin size={18} className="text-orange-500 shrink-0 mt-0.5" />
                    <span className="text-sm font-medium leading-relaxed">{order.delivery_address}</span>
                  </div>
                </div>

                <div className="flex items-center gap-6 justify-between md:justify-end">
                  <div className="text-left md:text-right px-4 border-l border-slate-100">
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Payment</p>
                    <p className="font-black text-2xl text-slate-900">${Number(order.total_amount || 0).toFixed(2)}</p>
                    <p className="text-[10px] text-slate-400 flex items-center gap-1 md:justify-end mt-1 font-mono">
                      <Clock size={12} /> {new Date(order.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                  
                  <div className="flex gap-2">
                    {order.status === 'pending' && (
                      <Button size="lg" className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-100 font-bold" onClick={() => updateStatus(order.id, 'preparing')}>
                        Start Cooking
                      </Button>
                    )}
                    {order.status === 'preparing' && (
                      <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-100 text-white font-bold" onClick={() => updateStatus(order.id, 'delivered')}>
                        Ready to Ship
                      </Button>
                    )}
                    
                    <div className="flex flex-col gap-1 border-l pl-2 border-slate-100">
                      {order.status !== 'cancelled' && order.status !== 'delivered' && (
                        <Button size="icon" variant="ghost" className="text-slate-300 hover:text-red-500 hover:bg-red-50" onClick={() => updateStatus(order.id, 'cancelled')} title="Cancel Order">
                          <Ban size={18} />
                        </Button>
                      )}
                      <Button size="icon" variant="ghost" className="text-slate-200 hover:text-slate-900 hover:bg-slate-100" onClick={() => deleteOrder(order.id)} title="Delete Forever">
                        <Trash2 size={18} />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminOrders;