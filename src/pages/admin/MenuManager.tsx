import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { toast } from "sonner";
import { Trash2, Edit3, Loader2, ArrowLeft, Utensils, Store } from "lucide-react";

// Professional Food Categories to match Main Page filters
const FOOD_CATEGORIES = [
  "Main Course",
  "Appetizers",
  "Fast Food",
  "Desserts",
  "Beverages",
  "Breakfast",
  "Salads",
  "Sushi"
];

const MenuManager = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  
  // States for Dropdowns
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchData = async () => {
    setFetching(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/login");
        return;
      }

      // 1. Fetch all restaurants owned by this admin
      const { data: restData, error: restError } = await supabase
        .from('restaurants')
        .select('id, name')
        .eq('owner_id', user.id);

      if (restError) throw restError;
      setRestaurants(restData || []);

      // 2. Set default restaurant if available
      if (restData && restData.length > 0) {
        const defaultId = restData[0].id;
        setSelectedRestaurantId(defaultId);
        fetchMenu(defaultId);
      }
    } catch (err: any) {
      toast.error("Initialization Error: " + err.message);
    } finally {
      setFetching(false);
    }
  };

  const fetchMenu = async (id: string) => {
    const { data: menuData } = await supabase
      .from('menu_items')
      .select('*')
      .eq('restaurant_id', id)
      .order('created_at', { ascending: false });

    setMenuItems(menuData || []);
  };

  useEffect(() => {
    fetchData();
  }, [navigate]);

  // Refetch menu when restaurant dropdown changes
  const handleRestaurantChange = (id: string) => {
    setSelectedRestaurantId(id);
    fetchMenu(id);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedRestaurantId) return toast.error("Please select a restaurant.");
    if (!selectedCategory) return toast.error("Please select a category.");
    
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const file = (formData.get('image') as File);
    let imageUrl = editingItem?.image_url || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c";

    try {
      // Image Upload Logic
      if (file && file.size > 0) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${selectedRestaurantId}/${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('food-images').upload(fileName, file);
        if (uploadError) throw uploadError;
        const { data: urlData } = supabase.storage.from('food-images').getPublicUrl(fileName);
        imageUrl = urlData.publicUrl;
      }

      const payload = {
        name: formData.get('name'),
        category: selectedCategory, // Using state from dropdown
        price: parseFloat(formData.get('price') as string),
        restaurant_id: selectedRestaurantId, // Using state from dropdown
        image_url: imageUrl,
        is_available: true
      };

      if (editingItem) {
        await supabase.from('menu_items').update(payload).eq('id', editingItem.id);
        toast.success("Dish updated!");
      } else {
        await supabase.from('menu_items').insert([payload]);
        toast.success("New dish added to menu!");
      }

      setEditingItem(null);
      setSelectedCategory("");
      (e.target as HTMLFormElement).reset();
      fetchMenu(selectedRestaurantId);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (id: string) => {
    if (!confirm("Delete this dish?")) return;
    const { error } = await supabase.from('menu_items').delete().eq('id', id);
    if (!error) {
      toast.success("Dish removed");
      fetchMenu(selectedRestaurantId);
    }
  };

  if (fetching) return <div className="flex justify-center py-40"><Loader2 className="animate-spin text-orange-600" size={40} /></div>;

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full">
            <ArrowLeft size={24} />
          </Button>
          <div>
            <h1 className="text-2xl font-black text-slate-900 uppercase">Menu Inventory</h1>
            <p className="text-sm text-slate-500 font-medium">Manage dishes for your active restaurants</p>
          </div>
        </div>

        {/* RESTAURANT SELECTOR DROPDOWN */}
        <div className="flex items-center gap-2 bg-white p-2 rounded-xl border shadow-sm min-w-[250px]">
          <Store size={18} className="text-orange-600 ml-2" />
          <Select value={selectedRestaurantId} onValueChange={handleRestaurantChange}>
            <SelectTrigger className="border-none shadow-none focus:ring-0">
              <SelectValue placeholder="Select Restaurant" />
            </SelectTrigger>
            <SelectContent>
              {restaurants.map((res) => (
                <SelectItem key={res.id} value={res.id}>{res.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* ADD DISH FORM */}
        <Card className="p-6 h-fit border-none shadow-xl bg-white rounded-2xl">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Utensils size={20} className="text-orange-600" />
            {editingItem ? "Update Dish" : "Create New Dish"}
          </h2>
          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase ml-1">Dish Identity</label>
              <Input name="name" placeholder="E.g. Spicy Grilled Chicken" required defaultValue={editingItem?.name} className="mt-1 h-11" />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 uppercase ml-1">Category Filter</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="mt-1 h-11">
                  <SelectValue placeholder="Choose Category" />
                </SelectTrigger>
                <SelectContent>
                  {FOOD_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 uppercase ml-1">Price ($)</label>
              <Input name="price" type="number" step="0.01" placeholder="0.00" required defaultValue={editingItem?.price} className="mt-1 h-11" />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 uppercase ml-1">Menu Visual</label>
              <Input name="image" type="file" accept="image/*" ref={fileInputRef} className="mt-1 cursor-pointer h-11 flex items-center pt-2" />
            </div>

            <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700 text-white h-12 rounded-xl font-bold text-lg" disabled={loading}>
              {loading ? <Loader2 className="animate-spin mr-2" /> : editingItem ? "Apply Changes" : "Save to Menu"}
            </Button>
            
            {editingItem && (
              <Button type="button" variant="ghost" className="w-full h-10" onClick={() => {
                setEditingItem(null);
                setSelectedCategory("");
              }}>
                Discard Changes
              </Button>
            )}
          </form>
        </Card>

        {/* DISH LIST TABLE */}
        <Card className="lg:col-span-2 border-none shadow-xl overflow-hidden bg-white rounded-2xl">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow className="h-14">
                <TableHead className="w-[100px] pl-6 font-bold uppercase text-xs">Preview</TableHead>
                <TableHead className="font-bold uppercase text-xs">Dish Details</TableHead>
                <TableHead className="font-bold uppercase text-xs">Price</TableHead>
                <TableHead className="text-right pr-6 font-bold uppercase text-xs">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {menuItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-40 text-center text-slate-400">
                    No dishes found for this restaurant.
                  </TableCell>
                </TableRow>
              ) : (
                menuItems.map(item => (
                  <TableRow key={item.id} className="hover:bg-slate-50/50 group transition-colors">
                    <TableCell className="pl-6 py-4">
                      <img 
                        src={item.image_url} 
                        className="h-14 w-14 rounded-xl object-cover shadow-sm border border-slate-100" 
                        alt={item.name}
                        onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c"; }}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-slate-900 text-base">{item.name}</div>
                      <Badge variant="secondary" className="mt-1 bg-orange-50 text-orange-600 border-none font-bold text-[10px] uppercase">
                        {item.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-black text-slate-700">${Number(item.price).toFixed(2)}</TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => {
                          setEditingItem(item);
                          setSelectedCategory(item.category);
                        }} className="text-blue-600 hover:bg-blue-50">
                          <Edit3 size={18} />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteItem(item.id)} className="text-red-500 hover:bg-red-50">
                          <Trash2 size={18} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
};

export default MenuManager;