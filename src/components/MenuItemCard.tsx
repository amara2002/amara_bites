import { Plus } from "lucide-react";
import { MenuItem } from "@/types";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface MenuItemCardProps {
  item: MenuItem;
  restaurantName: string;
  index?: number;
}

const MenuItemCard = ({ item, restaurantName, index = 0 }: MenuItemCardProps) => {
  const { addItem } = useCart();

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className="group flex gap-4 rounded-xl bg-card p-4 card-shadow hover:card-shadow-hover transition-all duration-300"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-2">
          <h3 className="font-semibold text-card-foreground leading-tight">{item.name}</h3>
          {item.popular && (
            <span className="shrink-0 rounded-full bg-warning/15 px-2 py-0.5 text-[10px] font-bold text-warning uppercase tracking-wide">
              Popular
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{item.description}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold text-card-foreground">
            ${Number(item.price).toFixed(2)}
          </span>
          <Button
            size="sm"
            onClick={() => addItem(item, item.restaurant_id, restaurantName)} // ✅ Updated to restaurant_id
            className="h-8 gap-1 rounded-full"
          >
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
      </div>
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg">
        <img
          src={item.image_url} // ✅ Updated to image_url
          alt={item.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
          loading="lazy"
        />
      </div>
    </motion.div>
  );
};

export default MenuItemCard;