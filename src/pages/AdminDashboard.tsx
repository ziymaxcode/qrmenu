import { useState, useEffect, useRef } from "react";
import { CopyPlus, Clock, ChefHat, CheckCircle, Search } from "lucide-react";
import { io } from "socket.io-client";
import OrderCard from "../components/OrderCard";
import QRGenerator from "../components/QRGenerator";

export default function AdminDashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [filter, setFilter] = useState("All");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create a simple beep for notifications
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const playBeep = () => {
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      oscillator.type = 'sine';
      oscillator.frequency.value = 800;
      gainNode.gain.setValueAtTime(1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.5);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.5);
    };

    if (isAuthenticated) {
      fetch("/api/orders")
        .then(res => res.json())
        .then(data => setOrders(data));

      const socket = io();
      
      socket.on("new_order", (order) => {
        setOrders(prev => [order, ...prev]);
        playBeep();
      });

      socket.on("order_updated", (updatedOrder) => {
        setOrders(prev => prev.map(o => o.id === updatedOrder.id ? { ...o, ...updatedOrder } : o));
      });

      return () => {
        socket.disconnect();
        audioContext.close();
      };
    }
  }, [isAuthenticated]);

  const updateOrderStatus = async (id: number, status: string) => {
    await fetch(`/api/orders/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0f1115] flex items-center justify-center p-4 font-sans">
        <div className="bg-[#1a1c22] border border-[#2d2f36] p-8 rounded-xl w-full max-w-sm">
          <h2 className="text-xl font-bold text-[#e0e0e0] mb-6 text-center tracking-tight uppercase">Admin Access</h2>
          <input 
            type="password" 
            placeholder="PIN (e.g., 1234)"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") setIsAuthenticated(true); }}
            className="w-full bg-[#0f1115] border border-[#2d2f36] rounded px-4 py-3 text-white mb-4 focus:outline-none focus:border-orange-500 text-center text-lg tracking-widest font-mono"
          />
          <button 
            onClick={() => setIsAuthenticated(true)}
            className="w-full bg-orange-500 text-black font-bold py-3 rounded text-[10px] tracking-widest uppercase transition-opacity hover:opacity-90"
          >
            Authenticate
          </button>
        </div>
      </div>
    );
  }

  const filteredOrders = filter === "All" 
    ? orders 
    : orders.filter(o => o.status === filter);

  return (
    <div className="min-h-screen bg-[#0f1115] text-[#e0e0e0] font-sans flex flex-col">
      <header className="h-16 border-b border-[#2d2f36] px-6 lg:px-8 flex items-center justify-between bg-[#1a1c22]">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold tracking-tight uppercase">
            Spices Corner <span className="text-orange-500 font-light italic">Admin</span>
          </h1>
          <span className="bg-green-500/10 text-green-500 text-[10px] px-2 py-0.5 rounded border border-green-500/20 uppercase font-bold tracking-tighter hidden sm:inline-block">Live: Connected</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] text-[#666] uppercase font-bold tracking-widest">Total Orders</p>
            <p className="text-lg font-mono font-bold leading-none">{orders.length}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#2d2f36] border border-[#3d3f46] flex flex-shrink-0 items-center justify-center font-bold text-xs">AD</div>
        </div>
      </header>
      
      <div className="bg-[#1a1c22] border-b border-[#2d2f36] px-6 py-3 flex gap-2 overflow-x-auto no-scrollbar">
        {["All", "Pending", "Preparing", "Ready", "Served"].map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-3 py-1.5 rounded text-[10px] uppercase font-bold tracking-widest transition-colors whitespace-nowrap ${
              filter === status 
                ? "bg-[#2d2f36] text-white" 
                : "bg-transparent text-[#666] hover:text-[#e0e0e0]"
            }`}
          >
            {status}
          </button>
        ))}
      </div>
      
      <main className="flex-1 p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <div className="col-span-1 lg:col-span-3 flex flex-col gap-4">
           <div className="flex justify-between items-center">
             <h3 className="text-xs uppercase font-bold tracking-widest text-[#666]">Live Feed</h3>
             <span className="bg-orange-500 text-black px-2 py-0.5 rounded-full text-[10px] font-bold">
               {orders.filter(o => o.status !== "Served").length} Active
             </span>
           </div>
           {filteredOrders.length === 0 ? (
             <div className="bg-[#1a1c22] border border-[#2d2f36] rounded-xl p-12 text-center text-[#666] text-xs font-mono">
               No orders found
             </div>
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
               {filteredOrders.map(order => (
                 <OrderCard key={order.id} order={order} onUpdateStatus={updateOrderStatus} />
               ))}
             </div>
           )}
        </div>
        
        <div className="col-span-1 space-y-6">
          <QRGenerator />
          <div className="bg-[#1a1c22] border border-[#2d2f36] rounded-xl p-6">
             <h4 className="text-[10px] uppercase font-bold tracking-widest text-[#666] mb-4">Notice</h4>
             <p className="text-xs text-[#e0e0e0] opacity-80 leading-relaxed font-mono">
               Keep this dashboard open to receive real-time updates and audio notifications for new orders.
             </p>
          </div>
        </div>
      </main>

      <footer className="h-10 bg-[#0a0c10] border-t border-[#2d2f36] px-6 lg:px-8 flex flex-shrink-0 items-center justify-between text-[10px] font-mono text-[#666]">
        <div className="flex gap-4">
          <span>v1.0.0-PROD</span>
          <span className="text-green-500">● DB CONNECTED</span>
        </div>
        <div className="hidden sm:block">AUTOSYNC: ON</div>
      </footer>
    </div>
  );
}
