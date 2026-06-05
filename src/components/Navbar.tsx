'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Navbar() {
  const pathname = usePathname()

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Booking', href: '/customer' },
    { name: 'Lacak', href: '/tracking' },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 dark:bg-black/80 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="text-2xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              LAUNDRYKU
            </Link>
          </div>
          <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`inline-flex items-center px-1 pt-1 text-sm font-bold border-b-2 transition-colors ${
                    isActive
                      ? 'border-blue-600 text-gray-900 dark:text-white'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {link.name}
                </Link>
              )
            })}
          </div>
          <div className="sm:hidden flex items-center">
             {/* Mobile menu button could go here if needed */}
             <Link href="/customer" className="bg-blue-600 text-white px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider">
                Cek Pesanan
             </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}
