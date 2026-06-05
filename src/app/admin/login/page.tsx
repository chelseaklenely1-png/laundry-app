'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLoginPage() {
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (localStorage.getItem('admin_auth') === 'true') {
      router.push('/admin')
    }
  }, [router])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    // PIN Statis: admin123 (tambahkan trim agar spasi tidak sengaja terikut)
    if (pin.trim() === 'admin123') {
      localStorage.setItem('admin_auth', 'true')
      router.push('/admin')
    } else {
      setError(true)
      setTimeout(() => setError(false), 2000)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-sm bg-white dark:bg-zinc-900 p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-zinc-800 text-center">
        <div className="text-5xl mb-6">🔑</div>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Portal Admin</h1>
        <p className="text-gray-500 text-sm font-medium mb-8">Masukkan PIN akses untuk masuk.</p>

        <form onSubmit={handleLogin} className="space-y-4">
          <input 
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Masukkan PIN"
            className={`w-full h-14 px-6 text-center text-2xl font-black tracking-[0.5em] bg-gray-50 dark:bg-zinc-800 rounded-2xl outline-none border-2 transition-all ${
              error ? 'border-red-500 animate-shake' : 'border-transparent focus:border-blue-500'
            }`}
          />
          {error && <p className="text-red-500 text-xs font-bold">PIN SALAH! ❌</p>}
          
          <button 
            type="submit"
            className="w-full h-14 bg-gray-900 dark:bg-blue-600 text-white rounded-2xl font-black hover:bg-black dark:hover:bg-blue-700 transition-all shadow-lg"
          >
            MASUK SEKARANG
          </button>
        </form>
        
        <p className="mt-8 text-[10px] text-gray-400 font-bold uppercase tracking-widest italic">
          Restricted Access Area
        </p>
      </div>
    </div>
  )
}
