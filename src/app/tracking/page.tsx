import { Suspense } from 'react'
import TrackPageClient from './TrackPageClient'

export default function TrackPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <Suspense fallback={<div className="text-center py-16">Loading...</div>}>
        <TrackPageClient />
      </Suspense>
    </div>
  )
}
