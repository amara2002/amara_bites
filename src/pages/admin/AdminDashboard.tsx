import { useRealtimeOrders } from "@/hooks/useRealtimeOrders";
import { supabase } from "@/lib/supabase";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator"; 
import { 
  Clock, 
  ChefHat, 
  Truck, 
  User, 
  ShoppingBag,
  CheckCircle2
} from "lucide-react";
import { toast } from "sonner";

// FIX: Define types to remove 'any' errors
interface OrderItem {
  id: string;
  quantity: number;
  menu_items: {
    name: string;
  };
}

interface Order {
  id: string;
  created_at: string;
  total_amount: number;
  status: 'pending' | 'preparing' | 'delivered';
  delivery_address: string;
  customer_phone?: string;
  order_items?: OrderItem[]; // The specific food items
}

const AdminDashboard = () => {
  // Cast orders to the Order type to satisfy TypeScript
  const { orders } = useRealtimeOrders() as { orders: Order[] };

  const updateStatus = async (orderId: string, newStatus: string) => {
    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId);

    if (error) {
      toast.error("Failed to update status");
    } else {
      toast.success(`Order updated to ${newStatus}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FE] p-4 md:p-10">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight italic">KITCHEN OPS</h1>
            <p className="text-slate-500 font-medium">Live incoming orders from customers</p>
          </div>
          
          <div className="flex items-center gap-4 bg-white p-2 rounded-2xl shadow-sm border">
            <div className="px-6 py-2 text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Orders</p>
              <p className="text-xl font-black">{orders.length}</p>
            </div>
            <Separator orientation="vertical" className="h-10" />
            <div className="px-6 py-2 text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Revenue</p>
              <p className="text-xl font-black text-emerald-600">
                ${orders.reduce((acc, o) => acc + o.total_amount, 0).toFixed(2)}
              </p>
            </div>
          </div>
        </header>

        <div className="grid gap-6">
          {orders.map((order) => (
            <Card key={order.id} className="border-none shadow-md overflow-hidden bg-white rounded-[24px]">
              <div className="flex flex-col lg:grid lg:grid-cols-12">
                
                {/* 1. STATUS & CUSTOMER INFO (4 Cols) */}
                <div className="lg:col-span-4 p-6 bg-slate-50/50 border-r border-slate-100">
                  <div className="flex items-center gap-2 mb-4">
                    <Badge className={`uppercase text-[10px] font-bold ${
                      order.status === 'pending' ? 'bg-orange-500' : 
                      order.status === 'preparing' ? 'bg-blue-500' : 'bg-emerald-500'
                    }`}>
                      {order.status}
                    </Badge>
                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                      <Clock size={12} /> {new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex gap-3">
                      <div className="bg-white p-2 rounded-lg shadow-sm border h-fit"><User size={18} className="text-slate-400" /></div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{order.delivery_address}</p>
                        <p className="text-xs text-slate-500">{order.customer_phone || "No phone provided"}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. ORDER ITEMS (5 Cols) */}
                <div className="lg:col-span-5 p-6">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <ShoppingBag size={14} /> Order Contents
                  </h3>
                  <div className="space-y-2">
                    {/* Note: This assumes your realtime hook fetches 'order_items' */}
                    {order.order_items?.map((item) => (
                      <div key={item.id} className="flex justify-between items-center text-sm font-bold bg-slate-50 p-2 rounded-lg">
                        <span className="text-slate-700">{item.quantity}x {item.menu_items?.name}</span>
                      </div>
                    )) || <p className="text-xs text-slate-400 italic">No items listed</p>}
                  </div>
                </div>

                {/* 3. ACTIONS (3 Cols) */}
                <div className="lg:col-span-3 p-6 flex flex-col justify-between items-end bg-slate-50/30">
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Grand Total</p>
                    <p className="text-2xl font-black text-slate-900">${order.total_amount.toFixed(2)}</p>
                  </div>

                  <div className="w-full flex flex-col gap-2 mt-4">
                    {order.status === "pending" && (
                      <Button 
                        onClick={() => updateStatus(order.id, "preparing")}
                        className="w-full bg-blue-600 hover:bg-blue-700 rounded-xl font-bold gap-2 shadow-lg shadow-blue-100"
                      >
                        <ChefHat size={18} /> Cook Order
                      </Button>
                    )}
                    {order.status === "preparing" && (
                      <Button 
                        onClick={() => updateStatus(order.id, "delivered")}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 rounded-xl font-bold gap-2 shadow-lg shadow-emerald-100"
                      >
                        <Truck size={18} /> Mark Delivered
                      </Button>
                    )}
                    {order.status === "delivered" && (
                      <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm justify-center py-2">
                        <CheckCircle2 size={18} /> Order Finished
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;