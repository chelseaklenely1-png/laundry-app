'use client'
import { useState, useEffect, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import { buildWhatsAppUrl } from '@/lib/whatsapp'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

type Order = {
  id: number
  order_code: string
  customer_name: string
  phone: string
  service_type: string
  weight: number
  items: string | null
  price: number
  status: string
  payment_status: string
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([])
  const [customers, setCustomers] = useState<{ name: string; phone: string; orders: number }[]>([])
  const [loading, setLoading] = useState(true)
  const isAuthorized = typeof window !== 'undefined' && localStorage.getItem('admin_auth') === 'true'
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()

  const fetchOrders = useCallback(async () => {
    if (!supabase) return
    setLoading(true)
    const { data } = await supabase
      .from('orders')
      .select('*')
      .order('id', { ascending: false })

    if (data) {
      const ordersData = data as Order[]
      setOrders(ordersData)

      const customerMap = new Map<string, { name: string; phone: string; orders: number }>()
      ordersData.forEach((order) => {
        const key = `${order.customer_name}|${order.phone}`
        const existing = customerMap.get(key)
        if (existing) {
          existing.orders += 1
          customerMap.set(key, existing)
        } else {
          customerMap.set(key, { name: order.customer_name, phone: order.phone, orders: 1 })
        }
      })

      setCustomers(Array.from(customerMap.values()))
    }

    setLoading(false)
  }, [supabase])

  useEffect(() => {
    if (typeof window === 'undefined') return

    if (isAuthorized) {
      const loadOrders = async () => {
        await fetchOrders()
      }
      loadOrders()
    } else {
      router.push('/admin/login')
    }
  }, [isAuthorized, router, fetchOrders])

  const handleLogout = () => {
    localStorage.removeItem('admin_auth');
    router.push('/');
  };

  async function updateStatus(id: number, newStatus: string) {
    if (!supabase) return
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', id);
    if (!error) fetchOrders();
  }

  async function updatePayment(id: number, newStatus: string) {
    if (!supabase) return
    const { error } = await supabase
      .from('orders')
      .update({ payment_status: newStatus })
      .eq('id', id);
    if (!error) fetchOrders();
  }

  async function deleteOrder(id: number) {
    if (!supabase) return
    if (confirm("Yakin ingin menghapus pesanan ini? 🗑️")) {
      await supabase.from('orders').delete().eq('id', id);
      fetchOrders();
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Diterima': return 'bg-blue-100 text-blue-600';
      case 'Dicuci': return 'bg-orange-100 text-orange-600';
      case 'Dikeringkan': return 'bg-purple-100 text-purple-600';
      case 'Selesai': return 'bg-green-100 text-green-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  if (!isAuthorized) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white">Dashboard Admin 🛠️</h1>
          <p className="text-gray-500 font-medium">Kelola semua pesanan laundry pelanggan Anda di sini.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={fetchOrders}
            className="px-6 py-3 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-xl font-bold text-gray-600 dark:text-zinc-300 hover:bg-gray-50 flex items-center gap-2 transition-all"
          >
            🔄 Refresh
          </button>
          <button 
            onClick={handleLogout}
            className="px-6 py-3 bg-red-50 text-red-600 rounded-xl font-bold hover:bg-red-600 hover:text-white transition-all flex items-center gap-2"
          >
            🚪 Keluar
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_2fr] mb-10">
        <div className="rounded-[2rem] border border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
          <h2 className="text-xl font-black text-gray-900 dark:text-white mb-3">Pelanggan Terdaftar</h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400 mb-5">Berdasarkan data order, ini adalah pelanggan unik yang pernah memesan.</p>

          {customers.length === 0 ? (
            <div className="rounded-3xl bg-gray-50 dark:bg-zinc-950 p-6 text-center text-sm text-gray-500">Belum ada data pelanggan yang terdaftar.</div>
          ) : (
            <div className="space-y-3">
              {customers.slice(0, 5).map((customer) => (
                <div key={`${customer.name}-${customer.phone}`} className="rounded-3xl border border-gray-100 dark:border-zinc-800 p-4 bg-gray-50 dark:bg-zinc-950">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-gray-400 uppercase tracking-[0.2em] font-bold mb-1">{customer.phone}</p>
                      <p className="font-black text-gray-900 dark:text-white">{customer.name}</p>
                    </div>
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">{customer.orders} order</span>
                  </div>
                </div>
              ))}
              {customers.length > 5 && (
                <p className="text-xs text-gray-500 dark:text-gray-400">Menampilkan 5 pelanggan teratas dari total {customers.length} pelanggan.</p>
              )}
            </div>
          )}
        </div>

        <div className="rounded-[2rem] overflow-hidden bg-white dark:bg-zinc-900 shadow-2xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-zinc-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-zinc-800/50 border-b border-gray-100 dark:border-zinc-800">
                <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-400">Kode & Pelanggan</th>
                <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-400">Rincian & Berat</th>
                <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-400">Total Harga</th>
                <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-400">Status Proses</th>
                <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-400">Pembayaran</th>
                <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-400">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-zinc-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-20 text-center text-gray-400 font-bold">Sedang memuat data... 🪄</td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-20 text-center text-gray-400 font-bold">Belum ada pesanan masuk nih. 📭</td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="p-6">
                      <p className="font-black text-blue-600 mb-1">{o.order_code}</p>
                      <p className="font-bold text-gray-900 dark:text-white uppercase text-sm">{o.customer_name}</p>
                      <p className="text-xs text-gray-400 font-medium">{o.phone}</p>
                    </td>
                    <td className="p-6">
                      <p className="text-sm font-bold text-gray-700 dark:text-zinc-300">{o.service_type}</p>
                      <p className="text-xs font-medium text-gray-400 uppercase">{o.weight} KG • {o.items || '-'}</p>
                    </td>
                    <td className="p-6">
                      <p className="font-black text-gray-900 dark:text-white">Rp{o.price?.toLocaleString()}</p>
                    </td>
                    <td className="p-6">
                      <select 
                        value={o.status} 
                        onChange={(e) => updateStatus(o.id, e.target.value)}
                        className={`text-xs font-black uppercase px-3 py-2 rounded-lg outline-none border-none cursor-pointer ${getStatusBadge(o.status)}`}
                      >
                        <option value="Diterima">Diterima</option>
                        <option value="Dicuci">Dicuci</option>
                        <option value="Dikeringkan">Dikeringkan</option>
                        <option value="Selesai">Selesai</option>
                      </select>
                    </td>
                    <td className="p-6">
                       <select 
                        value={o.payment_status} 
                        onChange={(e) => updatePayment(o.id, e.target.value)}
                        className={`text-xs font-black uppercase px-3 py-2 rounded-lg outline-none border-none cursor-pointer ${o.payment_status === 'Lunas' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}
                      >
                        <option value="Belum Lunas">Belum Lunas</option>
                        <option value="Lunas">Lunas</option>
                      </select>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-4">
                        <a 
                          href={buildWhatsAppUrl(
                            o.phone,
                            `Halo Kak ${o.customer_name}, ini info pesanan laundry ${o.order_code}.\n\n` +
                              `Statusnya sekarang: *${o.status.toUpperCase()}*.\n\n` +
                              `Silahkan ditunggu kak, terima kasih!🧺✨`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Chat WhatsApp"
                          className="w-10 h-10 flex items-center justify-center bg-green-50 text-green-600 rounded-xl hover:bg-green-600 hover:text-white transition-all"
                        >
                          💬
                        </a>
                        <Link 
                          href={`/nota/${o.id}`} 
                          target="_blank"
                          title="Lihat Struk"
                          className="w-10 h-10 flex items-center justify-center bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all"
                        >
                          📄
                        </Link>
                        <button 
                          onClick={() => deleteOrder(o.id)}
                          title="Hapus Pesanan"
                          className="w-10 h-10 flex items-center justify-center bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
  )
}
