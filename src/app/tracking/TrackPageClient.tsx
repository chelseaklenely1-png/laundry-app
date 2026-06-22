'use client'
import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

export default function TrackPageClient() {
  const [code, setCode] = useState('');
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const searchParams = useSearchParams();
  
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    if (!supabase) return
    const codeFromUrl = searchParams.get('code');
    if (codeFromUrl) {
      setCode(codeFromUrl);
      handleTrackByCode(codeFromUrl);
    }
  }, [searchParams, supabase]);

  async function handleTrackByCode(trackCode: string) {
    if (!trackCode || !supabase) return;
    setLoading(true);
    setError(false);
    
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('order_code', trackCode.trim().toUpperCase())
      .single();
    
    if (error || !data) {
      setError(true);
      setOrder(null);
    } else {
      setOrder(data);
    }
    setLoading(false);
  }

  async function handleTrack() {
    handleTrackByCode(code);
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Diterima': return 'text-blue-500 bg-blue-50 dark:bg-blue-900/20';
      case 'Dicuci': return 'text-orange-500 bg-orange-50 dark:bg-orange-900/20';
      case 'Dikeringkan': return 'text-purple-500 bg-purple-50 dark:bg-purple-900/20';
      case 'Selesai': return 'text-green-500 bg-green-50 dark:bg-green-900/20';
      default: return 'text-gray-500 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-gray-900 dark:text-white mb-4">Lacak Pesanan 🔍</h1>
        <p className="text-gray-500 dark:text-zinc-400 font-medium italic">Masukkan kode unik laundry Kakak di bawah ini.</p>
      </div>

      <div className="flex gap-3 mb-12">
        <input 
          className="flex-1 h-16 px-6 bg-white dark:bg-zinc-900 border-2 border-gray-200 dark:border-zinc-800 rounded-2xl outline-none focus:border-blue-500 transition-all font-black text-xl tracking-[0.2em] placeholder:tracking-normal placeholder:font-bold placeholder:text-gray-300"
          placeholder="CONTOH: LAU123456" 
          value={code} 
          onChange={(e) => setCode(e.target.value)} 
        />
        <button 
          onClick={handleTrack}
          disabled={loading}
          className="px-8 bg-blue-600 text-white rounded-2xl font-black text-lg hover:bg-blue-700 transition-all flex items-center justify-center min-w-[120px]"
        >
          {loading ? '... ' : 'CARI'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/10 border-2 border-red-100 dark:border-red-900/30 p-6 rounded-3xl text-center mb-10">
          <p className="text-red-500 font-bold">Waduh, kode tidak ditemukan! 😅</p>
          <p className="text-sm text-red-400">Cek kembali kodenya atau hubungi admin ya Kak.</p>
        </div>
      )}
      
      {order && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-[2.5rem] p-10 shadow-2xl shadow-gray-200/50 dark:shadow-none">
            <div className="flex justify-between items-start mb-8">
              <div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Status Saat Ini</p>
                <div className={`inline-block px-4 py-2 rounded-full font-black text-xl uppercase ${getStatusColor(order.status)}`}>
                  {order.status}
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Pelanggan</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white uppercase">{order.customer_name}</p>
              </div>
            </div>

            <div className="space-y-6 border-t border-gray-50 dark:border-zinc-800 pt-8">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-zinc-800/50 rounded-2xl">
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Layanan</p>
                  <p className="font-bold text-gray-700 dark:text-zinc-200">{order.service_type}</p>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-zinc-800/50 rounded-2xl">
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Berat</p>
                  <p className="font-bold text-gray-700 dark:text-zinc-200">{order.weight} KG</p>
                </div>
              </div>

              {order.items && (
                <div className="p-4 bg-slate-50 dark:bg-zinc-800/50 rounded-2xl">
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Rincian Item</p>
                  <p className="font-bold text-gray-700 dark:text-zinc-200 italic">{order.items}</p>
                </div>
              )}
            </div>

            <div className="mt-10 pt-8 border-t border-dashed border-gray-200 dark:border-zinc-800 flex items-center justify-between">
               <div>
                  <p className="text-xs font-black text-gray-400 uppercase mb-1 text-left">Total Bayar</p>
                  <p className="text-2xl font-black text-gray-900 dark:text-white">Rp{order.price?.toLocaleString()}</p>
               </div>
               {order.payment_status === 'Lunas' ? (
                  <Link 
                    href={`/nota/${order.id}`}
                    target="_blank"
                    className="px-6 py-3 bg-green-500 text-white rounded-xl font-black text-sm hover:bg-green-600 transition-all inline-flex items-center gap-2 shadow-lg shadow-green-200 dark:shadow-none"
                  >
                    📄 LIHAT NOTA
                  </Link>
               ) : (
                  <div className="px-6 py-3 bg-red-100 text-red-500 rounded-xl font-black text-sm uppercase">
                    ❌ Belum Lunas
                  </div>
               )}
            </div>
          </div>
          <p className="text-center mt-8 text-gray-400 text-xs font-medium italic">
            *Nota hanya tersedia setelah status pembayaran Lunas.
          </p>
        </div>
      )}
    </div>
  )
}
