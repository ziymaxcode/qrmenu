import React from "react";
import { Clock, CheckCircle, ChefHat, Check } from "lucide-react";

interface OrderCardProps {
  key?: React.Key;
  order: any;
  onUpdateStatus: (id: number, status: string) => void;
}

export default function OrderCard({ order, onUpdateStatus }: OrderCardProps) {
  let cardClasses = "bg-[#1a1c22] border border-[#2d2f36] rounded-xl p-4 flex flex-col";
  if (order.status === "Pending") cardClasses = "bg-orange-500/10 border-2 border-orange-500 rounded-xl p-4 flex flex-col";
  else if (order.status === "Preparing") cardClasses = "bg-[#1a1c22] border-2 border-yellow-500/50 rounded-xl p-4 flex flex-col";
  else if (order.status === "Ready") cardClasses = "bg-blue-500/10 border-2 border-blue-500 rounded-xl p-4 flex flex-col";
  else if (order.status === "Served") cardClasses = "bg-[#1a1c22] border border-[#2d2f36] rounded-xl p-4 opacity-60 flex flex-col";

  return (
    <div className={cardClasses}>
      <div className="flex justify-between items-center mb-3">
        <span className="text-[10px] uppercase font-mono font-bold text-[#666]">#ORD-{order.id}</span>
        <span className="text-xs font-bold text-white">Table {order.table_number}</span>
      </div>

      <ul className="text-xs space-y-1 mb-4 opacity-90 font-medium text-[#e0e0e0] flex-1">
        {order.items.map((item: any, i: number) => (
          <li key={i}>
            <span className="text-orange-500 mr-2">{item.quantity}x</span> {item.name}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex justify-between items-center border-t border-[#2d2f36] pt-3">
        <span className="text-xs font-mono font-bold text-white">₹{order.total_amount}</span>
        
        <div className="flex gap-2">
          {order.status === "Pending" && (
            <button onClick={() => onUpdateStatus(order.id, "Preparing")} className="bg-orange-500 text-black text-[10px] font-bold px-3 py-1.5 rounded uppercase">
              Accept
            </button>
          )}
          {order.status === "Preparing" && (
            <button onClick={() => onUpdateStatus(order.id, "Ready")} className="bg-yellow-500 text-black text-[10px] font-bold px-3 py-1.5 rounded uppercase">
              Ready
            </button>
          )}
          {order.status === "Ready" && (
            <button onClick={() => onUpdateStatus(order.id, "Served")} className="bg-blue-500 text-black text-[10px] font-bold px-3 py-1.5 rounded uppercase">
              Serve
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
