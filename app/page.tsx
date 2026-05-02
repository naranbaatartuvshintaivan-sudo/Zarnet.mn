import Link from 'next/link'
import Navbar from '@/components/Navbar'
import { prisma } from '@/lib/prisma'

const CATEGORIES = [
  { value: 'all', label: 'Бүгд' },
  { value: 'Gaming', label: '🎮 Gaming' },
  { value: 'Утас', label: '📱 Утас' },
  { value: 'Хувцас', label: '👕 Хувцас' },
  { value: 'Дугуй', label: '🚗 Дугуй' },
  { value: 'Электроник', label: '💻 Электроник' },
  { value: 'Гэр ахуй', label: '🏠 Гэр ахуй' },
  { value: 'Спорт', label: '⚽ Спорт' },
  { value: 'Бусад', label: '📦 Бусад' },
]

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category } = await searchParams
  const activeCategory = category || 'all'

  const listings = await prisma.listing.findMany({
    where: {
      status: 'ACTIVE',
      ...(activeCategory !== 'all' && { category: activeCategory }),
    },
    include: { user: true },
    orderBy: [{ isBoosted: 'desc' }, { score: 'desc' }, { createdAt: 'desc' }],
    take: 40,
  })

  return (
    <main className="min-h-screen bg-[#F6F6F7]">
      <Navbar />

      {/* Category filter */}
      <div className="bg-white border-b border-[#E1E3E5]">
        <div className="max-w-6xl mx-auto px-4 flex gap-0 overflow-x-auto scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.value}
              href={cat.value === 'all' ? '/' : `/?category=${cat.value}`}
              className={`flex-shrink-0 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                cat.value === activeCategory
                  ? 'border-[#5C6AC4] text-[#5C6AC4]'
                  : 'border-transparent text-[#637381] hover:text-[#212B36]'
              }`}
            >
              {cat.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {listings.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-7xl mb-4">📦</div>
            <h2 className="text-xl font-semibold text-[#212B36] mb-2">
              Одоохондоо зар байхгүй байна
            </h2>
            <p className="text-[#637381] mb-6">
              {activeCategory !== 'all'
                ? `"${activeCategory}" ангилалд зар оруулаагүй байна`
                : 'Та эхлээд зар оруулаарай'}
            </p>
            <Link
              href="/listings/new"
              className="inline-flex items-center gap-2 bg-[#5C6AC4] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#4959BD] transition-colors"
            >
              + Зар оруулах
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {listings.map((listing) => (
              <Link
                key={listing.id}
                href={`/listings/${listing.id}`}
                className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition-shadow group block"
              >
                <div className="relative aspect-square bg-[#F6F6F7]">
                  {listing.images[0] ? (
                    <img
                      src={listing.images[0]}
                      alt={listing.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl text-[#C9CCCF]">
                      📷
                    </div>
                  )}
                  {listing.isBoosted && (
                    <span className="absolute top-2 left-2 bg-amber-400 text-amber-900 text-xs font-bold px-2 py-1 rounded-lg shadow-sm">
                      ⭐ Онцлох
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <p className="font-bold text-[#212B36] text-base leading-tight">
                    {listing.price.toLocaleString()}₮
                  </p>
                  <p className="text-sm text-[#637381] truncate mt-0.5">{listing.title}</p>
                  <span className="inline-block mt-2 text-xs bg-[#F6F6F7] text-[#637381] px-2 py-1 rounded-lg">
                    📍 {listing.city}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
