'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'

type UserProfile = {
  name: string
  phone: string
}

type LaundryOrder = {
  id: string
  order_code: string
  customer_name: string
  phone: string
  items: string
  weight: number
  price: number
  service_type: string
  status: string
  payment_status: string
  created_at: string
}

function loadStoredUser(): UserProfile | null {
  if (typeof window === 'undefined') return null

  const storedProfile = window.localStorage.getItem('laundry_user')
  if (!storedProfile) return null

  try {
    return JSON.parse(storedProfile) as UserProfile
  } catch {
    window.localStorage.removeItem('laundry_user')
    return null
  }
}

export default function BookingPage() {
  const priceList: Record<string, number> = {
    'Reguler - Cuci Kering Lipat': 5000,
    'Reguler - Cuci Kering Setrika': 7000,
    'Express - Cuci Kering Lipat': 8000,
    'Express - Cuci Kering Setrika': 10000,
  }

  const [user, setUser] = useState<UserProfile | null>(loadStoredUser)
  const [authForm, setAuthForm] = useState({ name: '', phone: '' })
  const [formData, setFormData] = useState({
    weight: '0',
    items: '',
    service: 'Reguler',
    type: 'Cuci Kering Lipat',
  })
  const [loading, setLoading] = useState(false)
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null)
  const [authMessage, setAuthMessage] = useState<string | null>(null)
  const [orders, setOrders] = useState<LaundryOrder[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null)
  const [currentTime, setCurrentTime] = useState(new Date())

  const supabase = createClient()

  // Fetch customer's order history
  useEffect(() => {
    const fetchOrders = async () => {
      if (!user?.phone) return

      setLoadingHistory(true)
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('phone', user.phone)
          .order('created_at', { ascending: false })

        if (error) {
          console.error('Error fetching orders:', error)
        } else {
          setOrders(data || [])
        }
      } catch (err) {
        console.error('Error:', err)
      } finally {
        setLoadingHistory(false)
      }
    }

    if (user?.phone) {
      fetchOrders()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.phone])

  // Update relative time every second for real-time display
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000) // Update every 1 second

    return () => clearInterval(interval)
  }, [])


  const calculatePrice = () => {
    const key = `${formData.service} - ${formData.type}`
    const pricePerKg = priceList[key] || 0
    return parseFloat(formData.weight) * pricePerKg || 0
  }

  const saveUserProfile = (profile: UserProfile) => {
    window.localStorage.setItem('laundry_user', JSON.stringify(profile))
    setUser(profile)
    setAuthMessage(null)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Diterima':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900/50'
      case 'Diproses':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-900/50'
      case 'Selesai':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-200 dark:border-green-900/50'
      case 'Diambil':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-200 dark:border-green-900/50'
      default:
        return 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-900/50'
    }
  }

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'Lunas':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
      case 'Belum Lunas':
        return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
      case 'Sebagian Lunas':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
      default:
        return 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300'
    }
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return dateString
    }
  }

  const getRelativeTime = (dateString: string) => {
    try {
      const date = new Date(dateString)
      const diffInSeconds = Math.floor((currentTime.getTime() - date.getTime()) / 1000)

      if (diffInSeconds < 60) {
        return 'Baru saja'
      } else if (diffInSeconds < 3600) {
        const minutes = Math.floor(diffInSeconds / 60)
        return `${minutes} menit lalu`
      } else if (diffInSeconds < 86400) {
        const hours = Math.floor(diffInSeconds / 3600)
        return `${hours} jam lalu`
      } else if (diffInSeconds < 604800) {
        const days = Math.floor(diffInSeconds / 86400)
        return `${days} hari lalu`
      } else if (diffInSeconds < 2592000) {
        const weeks = Math.floor(diffInSeconds / 604800)
        return `${weeks} minggu lalu`
      } else if (diffInSeconds < 31536000) {
        const months = Math.floor(diffInSeconds / 2592000)
        return `${months} bulan lalu`
      } else {
        const years = Math.floor(diffInSeconds / 31536000)
        return `${years} tahun lalu`
      }
    } catch {
      return dateString
    }
  }

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('Yakin ingin menghapus pesanan ini dari riwayat?')) {
      return
    }

    setDeletingOrderId(orderId)
    try {
      const { error } = await supabase
        .from('orders')
        .delete()
        .eq('id', orderId)

      if (error) {
        alert('Gagal menghapus pesanan. Coba lagi ya Kak!')
        console.error('Error deleting order:', error)
      } else {
        // Remove from local state
        setOrders(orders.filter(order => order.id !== orderId))
      }
    } catch (err) {
      alert('Terjadi kesalahan. Coba lagi ya Kak!')
      console.error('Error:', err)
    } finally {
      setDeletingOrderId(null)
    }
  }

  const handleRegister = () => {
    if (!authForm.name.trim() || !authForm.phone.trim()) {
      setAuthMessage('Isi nama dan nomor WhatsApp terlebih dahulu ya Kak.')
      return
    }

    saveUserProfile({
      name: authForm.name.trim(),
      phone: authForm.phone.trim(),
    })
    setAuthForm({ name: '', phone: '' })
  }

  const handleLogout = () => {
    window.localStorage.removeItem('laundry_user')
    setUser(null)
    setAuthForm({ name: '', phone: '' })
    setAuthMessage(null)
    setOrders([])
  }

  async function handleSubmit() {
    if (!user) {
      alert('Silakan daftar terlebih dahulu agar pesanan valid.')
      return
    }

    if (parseFloat(formData.weight) <= 0) {
      alert('Mohon isi berat pakaian dengan benar ya Kak.')
      return
    }

    setLoading(true)
    const total = calculatePrice()
    const randomCode = 'LAU' + Math.floor(100000 + Math.random() * 900000)

    const { error } = await supabase.from('orders').insert([
      {
        customer_name: user.name,
        phone: user.phone,
        items: formData.items,
        weight: parseFloat(formData.weight),
        price: total,
        order_code: randomCode,
        service_type: `${formData.service} - ${formData.type}`,
        status: 'Diterima',
        payment_status: 'Belum Lunas',
        created_at: new Date().toISOString(),
      },
    ])

    if (error) {
      alert('Yah, gagal membuat pesanan. Coba lagi ya Kak!')
    } else {
      setOrderSuccess(randomCode)
      setFormData({ weight: '0', items: '', service: 'Reguler', type: 'Cuci Kering Lipat' })
    }
    setLoading(false)
  }

  if (orderSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-7xl mb-8">🎉</div>
        <h1 className="text-3xl font-black mb-4">Pesanan Berhasil!</h1>
        <p className="text-gray-600 dark:text-zinc-400 mb-8">
          Terima kasih {user?.name ?? 'Kak'}, pesanan sudah kami terima. <br />
          Catat kode ini untuk melacak status laundry Kakak:
        </p>
        <div className="bg-blue-600 text-white text-4xl font-black py-6 rounded-3xl mb-10 tracking-widest shadow-xl shadow-blue-200 dark:shadow-none">
          {orderSuccess}
        </div>
        <button
          onClick={() => setOrderSuccess(null)}
          className="text-blue-600 font-bold hover:underline"
        >
          Buat Pesanan Baru
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white dark:bg-zinc-900 rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-zinc-800">
        <div className="mb-8 text-center md:text-left">
          <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-2">Booking Laundry 🧺</h1>
          <p className="text-gray-500 font-medium font-inter">
            Untuk menghindari order fiktif dan agar tidak perlu input nama & nomor ulang, silakan daftar dahulu.
          </p>
        </div>

        {!user ? (
          <div className="mb-10 grid gap-6">
            <div className="rounded-[2rem] border border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-950 p-6">
              {authMessage && (
                <p className="mb-4 text-sm text-red-600 dark:text-red-400 font-bold">{authMessage}</p>
              )}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-zinc-400 mb-2">Nama Lengkap</label>
                  <input
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full h-14 px-5 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-2xl outline-none focus:border-blue-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-zinc-400 mb-2">No WhatsApp</label>
                  <input
                    type="tel"
                    value={authForm.phone}
                    onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                    placeholder="08123456789"
                    className="w-full h-14 px-5 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-2xl outline-none focus:border-blue-500 transition-all"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleRegister}
                  className="w-full h-14 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition-all"
                >
                  Daftar Sekarang
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-10 rounded-[2rem] border border-green-200 dark:border-green-900/70 bg-green-50 dark:bg-green-950 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-sm uppercase font-black text-green-700 dark:text-green-300 tracking-[0.2em]">Pelanggan Terdaftar</p>
                <p className="text-2xl font-black text-gray-900 dark:text-white">{user.name}</p>
                <p className="text-sm text-gray-500 dark:text-zinc-400">{user.phone}</p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="px-6 py-3 rounded-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 font-bold text-gray-900 dark:text-white hover:bg-gray-100 transition-all"
              >
                Keluar
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-zinc-400 mb-2">Berat Pakaian (KG)</label>
              <input
                type="number"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                className="w-full h-14 px-5 bg-gray-50 dark:bg-zinc-800 border-2 border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-zinc-900 rounded-2xl outline-none transition-all font-semibold"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-zinc-400 mb-2">Rincian Item (Opsional)</label>
              <textarea
                value={formData.items}
                onChange={(e) => setFormData({ ...formData, items: e.target.value })}
                placeholder="Contoh: 5 Kaus, 2 Celana Jeans..."
                className="w-full h-36 px-5 py-4 bg-gray-50 dark:bg-zinc-800 border-2 border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-zinc-900 rounded-2xl outline-none transition-all font-semibold resize-none"
              />
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-zinc-400 mb-2">Kecepatan Layanan</label>
              <select
                value={formData.service}
                onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                className="w-full h-14 px-5 bg-gray-50 dark:bg-zinc-800 border-2 border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-zinc-900 rounded-2xl outline-none transition-all font-bold appearance-none cursor-pointer"
              >
                <option value="Reguler">Reguler (2-3 Hari)</option>
                <option value="Express">Express (1 Hari)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-zinc-400 mb-2">Kategori Cuci</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full h-14 px-5 bg-gray-50 dark:bg-zinc-800 border-2 border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-zinc-900 rounded-2xl outline-none transition-all font-bold appearance-none cursor-pointer"
              >
                <option value="Cuci Kering Lipat">Cuci Kering Lipat</option>
                <option value="Cuci Kering Setrika">Cuci Kering Setrika</option>
              </select>
            </div>
            {!user && (
              <div className="rounded-3xl bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-100 dark:border-yellow-900/40 p-5 text-sm text-yellow-700 dark:text-yellow-200">
                Silakan daftar terlebih dahulu agar nama & nomor otomatis tersimpan untuk pesanan berikutnya.
              </div>
            )}
          </div>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/10 border-2 border-blue-100 dark:border-blue-900/30 rounded-3xl p-6 text-center mb-10">
          <p className="text-blue-600 dark:text-blue-400 text-sm font-bold uppercase tracking-wider mb-1">Estimasi Total</p>
          <p className="text-4xl font-black text-blue-700 dark:text-blue-300">Rp{calculatePrice().toLocaleString()}</p>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full h-20 bg-gray-900 dark:bg-blue-600 text-white rounded-[2rem] font-black text-xl hover:bg-black dark:hover:bg-blue-700 transform hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-gray-200 dark:shadow-none inline-flex items-center justify-center gap-3"
        >
          {loading ? (
            <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            <>KIRIM PESANAN SEKARANG ✨</>
          )}
        </button>
      </div>

      {user && orders.length > 0 && (
        <div className="max-w-3xl mx-auto px-4 py-12">
          <div className="bg-white dark:bg-zinc-900 rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-zinc-800">
            <div className="mb-8">
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">Riwayat Laundry 📋</h2>
              <p className="text-gray-500 font-medium">Total pesanan: {orders.length}</p>
            </div>

            {loadingHistory ? (
              <div className="flex justify-center items-center py-12">
                <div className="w-8 h-8 border-4 border-blue-200 dark:border-blue-900/30 border-t-blue-600 rounded-full animate-spin"></div>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-gray-200 dark:border-zinc-800 p-6 hover:shadow-lg dark:hover:shadow-xl dark:hover:shadow-blue-900/20 transition-all"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Left Column */}
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs uppercase font-black text-gray-500 dark:text-zinc-500 tracking-wider mb-1">Kode Pesanan</p>
                          <p className="text-2xl font-black text-blue-600 dark:text-blue-400 font-mono">{order.order_code}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs uppercase font-black text-gray-500 dark:text-zinc-500 tracking-wider mb-1">Berat</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">{order.weight} KG</p>
                          </div>
                          <div>
                            <p className="text-xs uppercase font-black text-gray-500 dark:text-zinc-500 tracking-wider mb-1">Harga</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">Rp{order.price.toLocaleString()}</p>
                          </div>
                        </div>

                        {order.items && (
                          <div>
                            <p className="text-xs uppercase font-black text-gray-500 dark:text-zinc-500 tracking-wider mb-1">Item Detail</p>
                            <p className="text-sm text-gray-700 dark:text-zinc-400">{order.items}</p>
                          </div>
                        )}
                      </div>

                      {/* Right Column */}
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs uppercase font-black text-gray-500 dark:text-zinc-500 tracking-wider mb-1">Tipe Layanan</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">{order.service_type}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs uppercase font-black text-gray-500 dark:text-zinc-500 tracking-wider mb-2">Status</p>
                            <span
                              className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(
                                order.status
                              )}`}
                            >
                              {order.status}
                            </span>
                          </div>
                          <div>
                            <p className="text-xs uppercase font-black text-gray-500 dark:text-zinc-500 tracking-wider mb-2">Pembayaran</p>
                            <span
                              className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getPaymentStatusColor(
                                order.payment_status
                              )}`}
                            >
                              {order.payment_status}
                            </span>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs uppercase font-black text-gray-500 dark:text-zinc-500 tracking-wider mb-1">Tanggal Pesanan</p>
                          <p className="text-sm font-bold text-gray-900 dark:text-white">{getRelativeTime(order.created_at)}</p>
                          <p className="text-xs text-gray-500 dark:text-zinc-500 mt-1">{formatDate(order.created_at)}</p>
                        </div>

                        <button
                          onClick={() => handleDeleteOrder(order.id)}
                          disabled={deletingOrderId === order.id}
                          className="w-full mt-4 px-4 py-2 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg font-semibold hover:bg-red-200 dark:hover:bg-red-900/40 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          {deletingOrderId === order.id ? (
                            <>
                              <div className="w-4 h-4 border-2 border-red-600 dark:border-red-400 border-t-transparent rounded-full animate-spin"></div>
                              Menghapus...
                            </>
                          ) : (
                            <>
                              🗑️ Hapus Pesanan
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
