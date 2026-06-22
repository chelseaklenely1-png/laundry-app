'use client'
import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useParams } from 'next/navigation'

type Order = {
  id: number
  order_code: string
  customer_name: string
  phone: string
  items: string | null
  weight: number
  price: number
  service_type: string
  status: string
  payment_status: string
}

export default function NotaPage() {
  const params = useParams()
  const [order, setOrder] = useState<Order | null>(null)
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    if (!supabase) return
    const client = supabase

    async function fetchOrder() {
      if (params.id) {
        const { data } = await client.from('orders').select('*').eq('id', params.id).single();
        setOrder(data);
      }
    }
    fetchOrder();
  }, [params.id, supabase]);

  if (!order) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-pulse text-gray-400 font-bold">Memuat nota...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white py-12 px-4 flex justify-center">
      {/* Clean Monochrome Invoice */}
      <div className="w-full max-w-lg bg-white flex flex-col border border-zinc-200 p-12 text-left">
        
        <div className="flex justify-between items-start mb-12 pb-8 border-b border-zinc-100">
          <div>
            <h2 className="text-2xl font-black tracking-tighter text-zinc-900">LAUNDRYKU</h2>
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">Layanan Laundry Digital</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-zinc-400 uppercase">Order ID</p>
            <p className="text-Lg font-bold text-zinc-900 tracking-tight">#{order.order_code}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-12">
          <div>
            <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">Pelanggan</h3>
            <p className="text-sm font-bold text-zinc-900 uppercase">{order.customer_name}</p>
            <p className="text-xs text-zinc-500 font-medium">{order.phone}</p>
          </div>
          <div className="text-right">
            <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">Tanggal Terbit</h3>
            <p className="text-sm font-bold text-zinc-900">{new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
          </div>
        </div>

        <div className="mb-12">
          <table className="w-full">
            <thead>
              <tr className="text-[10px] font-black text-zinc-500 uppercase tracking-widest border-b-2 border-zinc-900">
                <th className="text-left pb-4">Deskripsi Pesanan</th>
                <th className="text-right pb-4">Estimasi Harga</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              <tr>
                <td className="py-6">
                  <p className="text-sm font-bold text-zinc-900 uppercase tracking-wide">{order.service_type}</p>
                  <p className="text-xs text-zinc-400 mt-1 italic font-medium">{order.items || 'Laundry Service'}</p>
                  <p className="text-[10px] font-black text-zinc-900 mt-4 border border-zinc-900 inline-block px-3 py-1 uppercase tracking-tighter">
                    Berat Total : {order.weight} KG
                  </p>
                </td>
                <td className="py-6 text-right align-top">
                  <p className="text-lg font-black text-zinc-900">Rp{order.price?.toLocaleString()}</p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-end mb-16 pt-6 border-t font-inter">
          <div className="w-full flex justify-between items-center mb-2">
            <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Subtotal</span>
            <span className="text-sm font-bold text-zinc-900">Rp{order.price?.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2">
             <span className={`text-[10px] font-black uppercase px-4 py-1.5 rounded-full border-2 ${order.payment_status === 'Lunas' ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 text-zinc-400'}`}>
                {order.payment_status}
             </span>
          </div>
        </div>

        <div className="text-center mt-auto">
          <button 
            onClick={() => window.print()} 
            className="w-full border-2 border-zinc-900 py-4 font-black text-sm uppercase tracking-[0.3em] hover:bg-zinc-900 hover:text-white transition-all print:hidden"
          >
            Download / Print
          </button>
        </div>
      </div>
    </div>
  )
}