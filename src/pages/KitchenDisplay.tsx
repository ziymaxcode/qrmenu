import { useState, useEffect } from "react";
import { ChefHat } from "lucide-react";
import { io } from "socket.io-client";

export default function KitchenDisplay() {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/orders")
      .then(res => res.json())
      .then(data => setOrders(data.filter((o: any) => ["Pending", "Preparing"].includes(o.status))));

    const socket = io();
    
    socket.on("new_order", (order) => {
      setOrders(prev => [order, ...prev]);
    });

    socket.on("order_updated", (updatedOrder) => {
      if (updatedOrder.status === "Ready" || updatedOrder.status === "Served") {
        setOrders(prev => prev.filter(o => o.id !== updatedOrder.id));
      } else {
        setOrders(prev => prev.map(o => o.id === updatedOrder.id ? { ...o, ...updatedOrder } : o));
      }
    });

    return () => { socket.disconnect(); };
  }, []);

  const updateOrderStatus = async (id: number, status: string) => {
    await fetch(`/api/orders/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
  };

  return (
    <div className="min-h-screen bg-[#0f1115] text-[#e0e0e0] font-sans flex flex-col p-8">
      <header className="mb-8 flex justify-between items-center border-b border-[#2d2f36] pb-4">
        <h1 className="text-2xl font-bold uppercase tracking-tight">
          Spices Corner <span className="text-orange-500 font-light italic">Kitchen</span>
        </h1>
        <div className="text-[#666] font-mono font-bold text-lg">
          {new Date().toLocaleTimeString()}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {orders.map(order => (
          <div 
            key={order.id} 
            className={`rounded-xl p-6 border ${
              order.status === "Pending" ? "bg-orange-500/10 border-2 border-orange-500" : "bg-[#1a1c22] border-[#2d2f36]"
            } flex flex-col`}
          >
            <div className="flex justify-between items-end mb-4 border-b border-[#2d2f36] pb-3">
              <span className="text-sm font-mono font-bold text-[#666]">#ORD-{order.id}</span>
              <h2 className="text-xl font-bold text-white">Table {order.table_number}</h2>
            </div>
            
            <ul className="space-y-4 mb-8 flex-1">
              {order.items?.map((item: any, i: number) => (
                <li key={i} className="text-lg flex gap-4 font-medium text-[#e0e0e0] opacity-90">
                  <span className="font-bold text-orange-500 w-8 text-right">{item.quantity}x</span>
                  <span className="flex-1">{item.name}</span>
                </li>
              ))}
            </ul>

            <button 
              onClick={() => updateOrderStatus(order.id, order.status === "Pending" ? "Preparing" : "Ready")}
              className={`w-full py-4 text-xs tracking-widest font-bold rounded uppercase transition ${
                order.status === "Pending" 
                  ? "bg-orange-500 text-black hover:bg-orange-400 border border-orange-400" 
                  : "bg-[#1a1c22] text-yellow-500 border border-yellow-500/50 hover:bg-yellow-500/10"
              }`}
            >
              {order.status === "Pending" ? "Accept & Prepare" : "Mark as Ready"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
