import { notFound } from 'next/navigation'
import Navbar from '@/components/Navbar'
import ImageCarousel from '@/components/ImageCarousel'
import { prisma } from '@/lib/prisma'

export default async function ListingPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const listing = await prisma.listing.findUnique({
    where: { id },
    include: { user: true },
  })

  if (!listing) notFound()

  await prisma.listing.update({
    where: { id },
    data: { views: { increment: 1 } },
  })

  const views = listing.views + 1
  const createdAt = new Date(listing.createdAt).toLocaleDateString('mn-MN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="min-h-screen bg-[#F6F6F7]">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Left: Images */}
          <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
            <ImageCarousel images={listing.images} title={listing.title} />
          </div>

          {/* Right: Details */}
          <div className="space-y-4">
            {/* Price & title */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              {listing.isBoosted && (
                <span className="inline-block mb-3 bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1 rounded-lg">
                  ⭐ Онцлох зар
                </span>
              )}
              <p className="text-3xl font-bold text-[#212B36]">
                {listing.price.toLocaleString()}₮
              </p>
              <h1 className="text-lg font-semibold text-[#212B36] mt-2 leading-snug">
                {listing.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 mt-4 text-sm text-[#637381]">
                <span className="flex items-center gap-1">
                  📍 {listing.city}
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  🏷 {listing.category}
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  👁 {views} үзсэн
                </span>
              </div>

              <p className="text-xs text-[#8C9196] mt-2">{createdAt}</p>

              {listing.description && (
                <div className="mt-4 pt-4 border-t border-[#E1E3E5]">
                  <p className="text-sm font-medium text-[#212B36] mb-2">Тайлбар</p>
                  <p className="text-sm text-[#637381] leading-relaxed whitespace-pre-wrap">
                    {listing.description}
                  </p>
                </div>
              )}
            </div>

            {/* Seller card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <p className="text-sm font-semibold text-[#212B36] mb-4">Худалдагч</p>

              <div className="flex items-center gap-3 mb-5">
                {listing.user.avatarUrl ? (
                  <img
                    src={listing.user.avatarUrl}
                    alt={listing.user.name}
                    className="w-12 h-12 rounded-full object-cover border border-[#E1E3E5]"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[#5C6AC4]/15 flex items-center justify-center text-[#5C6AC4] font-bold text-lg">
                    {listing.user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="font-semibold text-[#212B36]">{listing.user.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {listing.user.isVerified && (
                      <span className="text-xs text-[#008060] font-medium">✓ Баталгаажсан</span>
                    )}
                    {listing.user.ratingCount > 0 && (
                      <span className="text-xs text-[#637381]">
                        ⭐ {listing.user.rating.toFixed(1)} ({listing.user.ratingCount})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Contact buttons */}
              <div className="space-y-3">
                {listing.user.facebookUrl ? (
                  <a
                    href={listing.user.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2.5 w-full py-3 bg-[#1877F2] text-white rounded-xl font-semibold hover:bg-[#1565C0] transition-colors"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                    Facebook-ээр холбогдох
                  </a>
                ) : (
                  <div className="flex items-center justify-center w-full py-3 bg-[#F6F6F7] text-[#8C9196] rounded-xl text-sm">
                    Facebook холбоогүй
                  </div>
                )}

                {listing.user.instagramUrl ? (
                  <a
                    href={listing.user.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2.5 w-full py-3 text-white rounded-xl font-semibold transition-opacity hover:opacity-90"
                    style={{
                      background:
                        'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)',
                    }}
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                    </svg>
                    Instagram-аар холбогдох
                  </a>
                ) : (
                  <div className="flex items-center justify-center w-full py-3 bg-[#F6F6F7] text-[#8C9196] rounded-xl text-sm">
                    Instagram холбоогүй
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
