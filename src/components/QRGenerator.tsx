import { useState } from "react";
import { Download } from "lucide-react";

export default function QRGenerator() {
  const [tableNumber, setTableNumber] = useState("");
  const [qrCode, setQrCode] = useState<{ url: string, qr_code: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const generateQR = async () => {
    if (!tableNumber) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/qr/${tableNumber}`);
      const data = await res.json();
      setQrCode(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  return (
    <div className="bg-[#1a1c22] border border-[#2d2f36] rounded-xl p-6 flex flex-col gap-4">
      <div>
        <h4 className="text-[10px] uppercase font-bold tracking-widest text-[#666] mb-2">QR Generator</h4>
        <div className="flex items-center gap-2">
          <input 
            type="number" 
            placeholder="Table No."
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            className="w-16 bg-[#0f1115] border border-[#2d2f36] rounded px-2 py-1 flex flex-1 text-white text-xs text-center focus:outline-none focus:border-orange-500 font-mono"
          />
          <button 
            onClick={generateQR}
            disabled={loading || !tableNumber}
            className="border border-blue-500/50 text-blue-400 text-[10px] font-bold px-3 py-1 bg-[#1a1c22] rounded uppercase tracking-widest"
          >
            {loading ? '...' : 'Gen'}
          </button>
        </div>
      </div>

      {qrCode && (
        <div className="flex flex-col items-center bg-white p-2 rounded justify-between">
           <div className="w-full border-[3px] border-black flex items-center justify-center p-2 rounded">
             <img src={qrCode.qr_code} alt={`Table ${tableNumber} QR`} className="w-full h-auto" />
           </div>
           <a
             href={qrCode.qr_code}
             download={`table_${tableNumber}_qr.png`}
             className="text-[10px] uppercase font-bold text-gray-500 mt-2 flex items-center gap-1 hover:text-black"
           >
             <Download size={10} />
             Download
           </a>
        </div>
      )}
    </div>
  );
}
