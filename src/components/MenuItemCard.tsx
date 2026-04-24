import React from "react";
import { Leaf, Drumstick } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MenuItemCardProps {
  key?: React.Key;
  item: any;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
}

export default function MenuItemCard({ item, quantity, onAdd, onRemove }: MenuItemCardProps) {
  return (
    <div className="flex justify-between items-center p-3 border-b border-gray-100 last:border-b-0 bg-white">
      <div className="flex-1 pr-4">
        <div className="flex items-center gap-1.5 mb-1">
          {item.is_veg ? (
            <div className="w-[10px] h-[10px] border border-green-600 flex items-center justify-center p-[1px] rounded-[2px] shrink-0">
              <div className="w-full h-full bg-green-600 rounded-full" />
            </div>
          ) : (
            <div className="w-[10px] h-[10px] border border-red-600 flex items-center justify-center p-[1px] rounded-[2px] shrink-0">
              <div className="w-full h-full bg-red-600 rounded-full" />
            </div>
          )}
          <p className="font-bold text-sm text-[#1a1a1a] leading-tight">{item.name}</p>
        </div>
        <p className="text-[10px] text-gray-500 line-clamp-2 leading-tight max-w-[220px]">{item.description}</p>
        <p className="text-xs font-bold mt-1 text-[#8b4513]">₹{item.price}</p>
      </div>
      
      <div className="shrink-0 flex items-center">
        {quantity === 0 ? (
          <button 
            onClick={onAdd}
            className="bg-orange-50/50 text-[#8b4513] border border-orange-200 px-3 py-1 rounded text-xs font-bold uppercase tracking-wider"
          >
            Add
          </button>
        ) : (
          <div className="flex items-center gap-2 border border-gray-200 rounded px-2 py-1 bg-[#fcfaf7]">
            <button onClick={onRemove} className="text-[#8b4513] font-bold px-1.5 pb-0.5 leading-none">-</button>
            <span className="text-xs font-bold text-[#1a1a1a] min-w-[12px] text-center">{quantity}</span>
            <button onClick={onAdd} className="text-[#8b4513] font-bold px-1.5 pb-0.5 leading-none">+</button>
          </div>
        )}
      </div>
    </div>
  );
}
