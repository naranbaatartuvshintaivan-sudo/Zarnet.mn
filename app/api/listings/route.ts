import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const user = await currentUser()
  if (!user) {
    return NextResponse.json({ error: 'Нэвтрэх шаардлагатай' }, { status: 401 })
  }

  const body = await req.json()
  const { category, title, price, description, city, facebookUrl, instagramUrl, images } = body

  if (!category || !title || !price || !city) {
    return NextResponse.json({ error: 'Шаардлагатай талбарууд дутуу байна' }, { status: 400 })
  }

  if (typeof price !== 'number' || price <= 0) {
    return NextResponse.json({ error: 'Үнэ буруу байна' }, { status: 400 })
  }

  const clerkBase =
    user.username ||
    user.emailAddresses[0]?.emailAddress?.split('@')[0] ||
    'user'
  const cleanBase = clerkBase.replace(/[^a-zA-Z0-9_]/g, '') || 'user'
  const uniqueUsername = `${cleanBase}_${user.id.slice(-8)}`

  const displayName =
    `${user.firstName || ''} ${user.lastName || ''}`.trim() || cleanBase

  let dbUser = await prisma.user.findUnique({ where: { clerkId: user.id } })

  if (!dbUser) {
    dbUser = await prisma.user.create({
      data: {
        clerkId: user.id,
        name: displayName,
        username: uniqueUsername,
        avatarUrl: user.imageUrl || null,
        facebookUrl: facebookUrl || null,
        instagramUrl: instagramUrl || null,
      },
    })
  } else {
    dbUser = await prisma.user.update({
      where: { id: dbUser.id },
      data: {
        ...(facebookUrl && { facebookUrl }),
        ...(instagramUrl && { instagramUrl }),
        avatarUrl: user.imageUrl || dbUser.avatarUrl,
      },
    })
  }

  const listing = await prisma.listing.create({
    data: {
      title: title.trim(),
      description: description?.trim() || null,
      price: Math.round(price),
      category,
      city,
      images: Array.isArray(images) ? images.slice(0, 5) : [],
      userId: dbUser.id,
    },
  })

  return NextResponse.json({ id: listing.id }, { status: 201 })
}
