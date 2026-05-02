import Link from 'next/link'
import { UserButton, SignInButton } from '@clerk/nextjs'
import { currentUser } from '@clerk/nextjs/server'

export default async function Navbar() {
  const user = await currentUser()

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-[#E1E3E5] shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
        <Link href="/" className="flex-shrink-0">
          <span className="text-xl font-bold text-[#5C6AC4]">Marketplace.mn</span>
        </Link>

        <div className="flex-1 max-w-sm hidden sm:block">
          <input
            type="search"
            placeholder="Хайх..."
            className="w-full px-4 py-2 rounded-xl border border-[#E1E3E5] text-sm focus:outline-none focus:border-[#5C6AC4] bg-[#F6F6F7] text-[#212B36] placeholder-[#8C9196]"
          />
        </div>

        <div className="flex items-center gap-3 ml-auto">
          {user ? (
            <UserButton />
          ) : (
            <SignInButton mode="modal">
              <button className="text-sm text-[#5C6AC4] font-medium hover:underline hidden sm:block">
                Нэвтрэх
              </button>
            </SignInButton>
          )}
          <Link
            href="/listings/new"
            className="bg-[#5C6AC4] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-[#4959BD] transition-colors whitespace-nowrap"
          >
            + Зар оруулах
          </Link>
        </div>
      </div>
    </header>
  )
}
