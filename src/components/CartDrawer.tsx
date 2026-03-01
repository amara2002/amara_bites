import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { Link } from "react-router-dom";

const CartDrawer = () => {
  const { 
    items, 
    updateQuantity, 
    removeItem, 
    clearCart, 
    subtotal, 
    deliveryFee, 
    total, 
    isOpen, 
    setIsOpen, 
    totalItems 
  } = useCart();

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent className="flex flex-col w-full sm:max-w-md border-l shadow-2xl">
        <SheetHeader className="pb-4">
          <SheetTitle className="flex items-center gap-2 text-xl font-bold">
            <ShoppingBag className="h-5 w-5 text-orange-600" />
            Your Order ({totalItems})
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
            <div className="h-24 w-24 rounded-full bg-slate-50 flex items-center justify-center">
              <ShoppingBag className="h-12 w-12 text-slate-300" />
            </div>
            <div>
              <p className="font-semibold text-lg text-slate-900">Your cart is empty</p>
              <p className="text-sm text-slate-500 mt-1 max-w-[200px]">
                Add delicious items from a restaurant to get started
              </p>
            </div>
            <Button 
              variant="outline" 
              onClick={() => setIsOpen(false)}
              className="mt-2 rounded-full px-8"
            >
              Start Browsing
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto -mx-6 px-6 space-y-4 py-4">
              {items.map((item) => (
                <div 
                  key={item.menuItem.id} 
                  className="flex items-center gap-4 rounded-xl bg-slate-50/80 p-3 border border-slate-100 transition-all hover:bg-slate-50"
                >
                  {/* Fixed Image Source with Fallback */}
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-white shadow-sm">
                    <img
                      src={item.menuItem.image_url || item.menuItem.image_url}
                      alt={item.menuItem.name}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c";
                      }}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-slate-900 leading-tight truncate">
                      {item.menuItem.name}
                    </p>
                    <p className="text-sm font-bold text-orange-600 mt-1">
                      ${(item.menuItem.price * item.quantity).toFixed(2)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 bg-white rounded-full border border-slate-200 p-1 shadow-sm">
                    <button
                      onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-slate-100 transition-colors text-slate-600"
                    >
                      {item.quantity === 1 ? (
                        <Trash2 className="h-3.5 w-3.5 text-red-500" />
                      ) : (
                        <Minus className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <span className="w-5 text-center text-xs font-bold text-slate-900">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-600 text-white hover:bg-orange-700 shadow-sm transition-all active:scale-95"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-auto pt-6 space-y-4 bg-white border-t border-slate-100 pb-2">
              <div className="space-y-2 text-sm px-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-semibold text-slate-900">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Delivery fee</span>
                  <span className="font-semibold text-slate-900">${deliveryFee.toFixed(2)}</span>
                </div>
                <Separator className="my-2 bg-slate-100" />
                <div className="flex justify-between text-lg font-black text-slate-900">
                  <span>Total</span>
                  <span className="text-orange-600">${total.toFixed(2)}</span>
                </div>
              </div>
              
              <Link 
                to="/checkout" 
                onClick={() => setIsOpen(false)}
                className="block"
              >
                <Button className="w-full h-14 text-lg font-bold rounded-2xl bg-orange-600 hover:bg-orange-700 shadow-lg shadow-orange-100 transition-all hover:-translate-y-0.5 active:translate-y-0">
                  Go to Checkout · ${total.toFixed(2)}
                </Button>
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawer;