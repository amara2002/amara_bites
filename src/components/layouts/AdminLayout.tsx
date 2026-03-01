import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { LayoutDashboard, UtensilsCrossed, LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      // 'replace: true' prevents the user from clicking 'back' to see admin data
      toast.success("Logged out successfully");
      navigate('/login', { replace: true });
    } catch (error: any) {
      toast.error("Logout failed: " + error.message);
    }
  };

  const active = (path: string) => location.pathname.includes(path) ? "secondary" : "ghost";

  return (
    <div className="min-h-screen bg-[#F8F9FC]">
      {/* Navbar */}
      <nav className="bg-white border-b px-8 py-3 flex justify-between items-center sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-10">
          <div className="flex items-center gap-2">
            <div className="bg-orange-600 p-1.5 rounded-lg text-white">
              <ShieldCheck size={20} />
            </div>
            <h1 className="text-xl font-black tracking-tighter text-slate-900">
              Amari<span className="text-orange-600">Bites</span> <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-500 ml-1">ADMIN</span>
            </h1>
          </div>
          
          <div className="flex gap-2 bg-slate-100/50 p-1 rounded-xl">
            <Link to="/admin/orders">
              <Button variant={active('orders')} size="sm" className="rounded-lg font-bold">
                <LayoutDashboard className="mr-2" size={16}/> Orders
              </Button>
            </Link>
            <Link to="/admin/menu">
              <Button variant={active('menu')} size="sm" className="rounded-lg font-bold">
                <UtensilsCrossed className="mr-2" size={16}/> Menu
              </Button>
            </Link>
          </div>
        </div>

        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleLogout}
          className="text-slate-500 hover:text-red-600 hover:bg-red-50 font-bold transition-all"
        >
          <LogOut className="mr-2" size={16}/> Logout
        </Button>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto p-6 md:p-10">
        {/* We use motion here if you want smooth transitions between admin pages */}
        <div className="animate-in fade-in duration-500">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;