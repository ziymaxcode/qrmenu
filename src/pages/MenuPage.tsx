import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { ShoppingCart, Leaf } from "lucide-react";
import MenuItemCard from "../components/MenuItemCard";
import CartDrawer from "../components/CartDrawer";
import { motion, AnimatePresence } from "motion/react";

export default function MenuPage() {
  const [searchParams] = useSearchParams();
  const table = searchParams.get("table") || "1";
  
  const [menu, setMenu] = useState<any[]>([]);
  const [cart, setCart] = useState<{ [id: number]: { item: any, quantity: number } }>({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [orderStatus, setOrderStatus] = useState<any>(null); // To show confirmation

  useEffect(() => {
    fetch("/api/menu")
      .then(res => res.json())
      .then(data => {
        setMenu(data);
        if (data.length > 0) setActiveCategory(data[0].id);
      });
  }, []);

  const addToCart = (item: any) => {
    setCart(prev => {
      const existing = prev[item.id];
      return {
        ...prev,
        [item.id]: {
          item,
          quantity: existing ? existing.quantity + 1 : 1
        }
      };
    });
  };

  const removeFromCart = (itemId: number) => {
    setCart(prev => {
      const existing = prev[itemId];
      if (!existing) return prev;
      if (existing.quantity === 1) {
        const newCart = { ...prev };
        delete newCart[itemId];
        return newCart;
      }
      return {
        ...prev,
        [itemId]: {
          ...existing,
          quantity: existing.quantity - 1
        }
      };
    });
  };

  const cartValues = Object.values(cart) as Array<{ item: any, quantity: number }>;
  const cartItemsCount = cartValues.reduce((sum, { quantity }) => sum + quantity, 0);
  const cartTotal = cartValues.reduce((sum, { item, quantity }) => sum + (item.price * quantity), 0);

  const placeOrder = async () => {
    const items = cartValues.map(c => ({
      menu_item_id: c.item.id,
      quantity: c.quantity
    }));

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ table_number: parseInt(table), items })
      });
      const data = await res.json();
      setOrderStatus(data);
      setCart({});
      setIsCartOpen(false);
    } catch (e) {
      alert("Failed to place order. Please try again.");
    }
  };

  if (orderStatus) {
    return (
      <div className="min-h-screen bg-[#fcfaf7] flex flex-col items-center justify-center p-6 text-center font-sans text-[#1a1a1a]">
        <div className="bg-white p-8 rounded-[40px] border-[8px] border-[#333] shadow-2xl max-w-sm w-full">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
            ✓
          </div>
          <h2 className="text-xl font-serif italic text-[#8b4513] mb-2">Order Received</h2>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-6 font-bold">Your order #{orderStatus.id} is being prepared</p>
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 mb-6 flex justify-between items-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#666]">Table {table}</p>
            <p className="text-xs font-bold text-[#8b4513]">Total: ₹{orderStatus.total_amount}</p>
          </div>
          <button 
            onClick={() => setOrderStatus(null)}
            className="w-full py-3 bg-[#8b4513] text-white text-xs font-bold tracking-widest uppercase rounded-lg shadow-lg"
          >
            Order More
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfaf7] text-[#1a1a1a] font-sans pb-24">
      {/* Header */}
      <header className="bg-transparent sticky top-0 z-10 pt-4">
        <div className="max-w-md mx-auto px-4 py-2 flex justify-between items-center">
          <h1 className="text-xl font-serif italic text-[#8b4513]">Spices Corner</h1>
          <span className="bg-orange-100 text-orange-800 text-[10px] px-2 py-1 rounded font-bold uppercase border border-orange-200">Table {table}</span>
        </div>
        
        {/* Categories */}
        <div className="flex overflow-x-auto px-4 py-3 gap-2 no-scrollbar max-w-md mx-auto">
          {menu.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`whitespace-nowrap px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors ${
                activeCategory === cat.id 
                  ? "bg-[#8b4513] text-white shadow-md" 
                  : "bg-white border border-gray-200 text-[#666] hover:bg-gray-50"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </header>

      {/* Menu Items */}
      <main className="max-w-md mx-auto px-4 py-4 space-y-4">
        {menu.filter(c => c.id === activeCategory).map(category => (
          <div key={category.id} className="space-y-0 bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
            {category.items.map((item: any) => (
              <MenuItemCard 
                key={item.id} 
                item={item} 
                quantity={cart[item.id]?.quantity || 0}
                onAdd={() => addToCart(item)}
                onRemove={() => removeFromCart(item.id)}
              />
            ))}
          </div>
        ))}
      </main>

      {/* Sticky Cart Button */}
      <AnimatePresence>
        {cartItemsCount > 0 && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-0 left-0 right-0 bg-[#8b4513] p-4 text-white z-20 flex justify-center shadow-[0_-10px_20px_rgba(139,69,19,0.15)]"
          >
            <div className="max-w-md w-full flex justify-between items-center">
              <div>
                <p className="text-[10px] opacity-80 uppercase tracking-widest font-bold">{cartItemsCount} Items</p>
                <p className="text-sm font-bold tracking-tight">₹{cartTotal.toFixed(2)}</p>
              </div>
              <button
                onClick={() => setIsCartOpen(true)}
                className="bg-white text-[#8b4513] px-4 py-2 rounded-lg text-xs font-bold shadow-lg flex items-center gap-2"
              >
                View Cart <span>→</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <CartDrawer 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onAdd={addToCart}
        onRemove={removeFromCart}
        onPlaceOrder={placeOrder}
        total={cartTotal}
      />
    </div>
  );
}
