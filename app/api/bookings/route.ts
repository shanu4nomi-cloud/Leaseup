import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'

let bookings: Array<{
  id: string
  listingId: string
  guestId: string
  checkIn: string
  checkOut: string
  guests: number
  totalPrice: number
  status: string
  createdAt: string
}> = []

export async function GET(request: Request) {
  try {
    const session = await getServerSession()
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const userBookings = bookings.filter((b) => b.guestId === session.user.id)
    return NextResponse.json(userBookings)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession()
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { listingId, checkIn, checkOut, guests, totalPrice } = body

    if (!listingId || !checkIn || !checkOut || !guests || totalPrice === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const booking = {
      id: Math.random().toString(36).substr(2, 9),
      listingId,
      guestId: session.user.id,
      checkIn,
      checkOut,
      guests,
      totalPrice,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }

    bookings.push(booking)

    return NextResponse.json(booking, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create booking' },
      { status: 500 }
    )
  }
}
