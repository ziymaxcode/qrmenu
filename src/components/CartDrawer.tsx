import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: { [id: number]: { item: any, quantity: number } };
  onAdd: (item: any) => void;
  onRemove: (itemId: number) => void;
  onPlaceOrder: () => void;
  total: number;
}

export default function CartDrawer({ isOpen, onClose, cart, onAdd, onRemove, onPlaceOrder, total }: CartDrawerProps) {
  const cartItems = Object.values(cart);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-30"
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="fixed bottom-0 left-0 right-0 h-[80vh] bg-[#fcfaf7] rounded-t-[32px] z-40 flex flex-col font-sans text-[#1a1a1a] shadow-[0_0_40px_rgba(0,0,0,0.1)] border-t border-gray-200"
          >
            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-xl font-serif italic text-[#8b4513]">Your Order</h2>
              <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full text-gray-400">
                <X size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-0">
              {cartItems.length === 0 ? (
                <div className="text-center text-[10px] uppercase tracking-widest font-bold text-gray-400 mt-10">Your cart is empty</div>
              ) : (
                cartItems.map(({ item, quantity }) => (
                  <div key={item.id} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-b-0">
                     <div className="flex-1 pr-4">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          {item.is_veg ? (
                            <div className="w-[8px] h-[8px] border border-green-600 flex items-center justify-center p-[1px] rounded-[2px]">
                              <div className="w-full h-full bg-green-600 rounded-full" />
                            </div>
                          ) : (
                            <div className="w-[8px] h-[8px] border border-red-600 flex items-center justify-center p-[1px] rounded-[2px]">
                              <div className="w-full h-full bg-red-600 rounded-full" />
                            </div>
                          )}
                          <h4 className="font-bold text-sm text-[#1a1a1a]">{item.name}</h4>
                        </div>
                        <div className="text-xs font-bold text-[#8b4513]">₹{item.price * quantity}</div>
                     </div>
                     <div className="flex items-center gap-2 border border-gray-200 rounded px-2 py-1 bg-white">
                        <button onClick={() => onRemove(item.id)} className="text-[#8b4513] font-bold px-1.5 pb-0.5 leading-none">-</button>
                        <span className="text-xs font-bold text-[#1a1a1a] min-w-[12px] text-center">{quantity}</span>
                        <button onClick={() => onAdd(item)} className="text-[#8b4513] font-bold px-1.5 pb-0.5 leading-none">+</button>
                     </div>
                  </div>
                ))
              )}
              
              {cartItems.length > 0 && (
                <div className="pt-6 space-y-3 text-xs">
                  <div className="flex justify-between text-gray-500 font-medium">
                    <span>Subtotal</span>
                    <span>₹{total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500 font-medium">
                    <span>Taxes & Fees</span>
                    <span>₹{Math.round(total * 0.05).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm pt-3 border-t border-gray-200 text-[#1a1a1a]">
                    <span>To Pay</span>
                    <span>₹{(total + Math.round(total * 0.05)).toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="p-5 bg-white border-t border-gray-100">
                <button
                  onClick={onPlaceOrder}
                  className="w-full bg-[#8b4513] text-white text-xs tracking-widest font-bold uppercase py-4 rounded-xl shadow-lg hover:opacity-90 transition-opacity"
                >
                  Place Order
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
