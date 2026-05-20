'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/Button'

interface Listing {
  id: string
  title: string
  price: number
  bedrooms: number
  bathrooms: number
  guests: number
}

interface BookingData {
  listingId: string
  checkIn: string
  checkOut: string
  guests: number
  totalPrice: number
}

export default function BookPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [listing, setListing] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1,
  })
  const [error, setError] = useState('')
  const [booking, setBooking] = useState<BookingData | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push(`/auth/signin?callback=/listings/${params.id}/book`)
    }
  }, [status, router, params.id])

  useEffect(() => {
    fetchListing()
  }, [params.id])

  const fetchListing = async () => {
    try {
      const response = await fetch(`/api/listings/${params.id}`)
      const data = await response.json()
      setListing(data)
    } catch (error) {
      console.error('Failed to fetch listing:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateNights = () => {
    if (!formData.checkIn || !formData.checkOut) return 0
    const checkIn = new Date(formData.checkIn)
    const checkOut = new Date(formData.checkOut)
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24))
    return nights > 0 ? nights : 0
  }

  const calculateTotal = () => {
    if (!listing) return 0
    const nights = calculateNights()
    return (listing.price / 100) * nights
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'guests' ? parseInt(value) : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!formData.checkIn || !formData.checkOut) {
      setError('Please select check-in and check-out dates')
      return
    }

    if (new Date(formData.checkIn) >= new Date(formData.checkOut)) {
      setError('Check-out date must be after check-in date')
      return
    }

    if (formData.guests < 1 || formData.guests > (listing?.guests || 0)) {
      setError(`Number of guests must be between 1 and ${listing?.guests}`)
      return
    }

    const bookingData: BookingData = {
      listingId: params.id,
      checkIn: formData.checkIn,
      checkOut: formData.checkOut,
      guests: formData.guests,
      totalPrice: Math.round(calculateTotal() * 100),
    }

    setBooking(bookingData)
  }

  if (status === 'loading' || loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (!listing) {
    return <div className="text-center py-12">Property not found</div>
  }

  if (booking) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="text-5xl mb-4">✅</div>
            <h1 className="text-3xl font-bold mb-4">Booking Summary</h1>
            
            <div className="bg-gray-50 p-6 rounded-lg mb-6 text-left">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-gray-600">Property</p>
                  <p className="font-semibold">{listing.title}</p>
                </div>
                <div>
                  <p className="text-gray-600">Guests</p>
                  <p className="font-semibold">{booking.guests}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-gray-600">Check-in</p>
                  <p className="font-semibold">{new Date(booking.checkIn).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-gray-600">Check-out</p>
                  <p className="font-semibold">{new Date(booking.checkOut).toLocaleDateString()}</p>
                </div>
              </div>
              
              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total Price:</span>
                  <span className="text-primary">${(booking.totalPrice / 100).toFixed(2)}</span>
                </div>
              </div>
            </div>

            <p className="text-gray-600 mb-8">Review your booking details above. Proceed to payment to confirm.</p>

            <div className="flex gap-4">
              <Button
                onClick={() => router.push(`/listings/${params.id}`)}
                className="flex-1 bg-gray-200 text-gray-800 hover:bg-gray-300"
              >
                Back
              </Button>
              <Button
                onClick={() => router.push(`/checkout?bookingId=${booking.listingId}`)}
                className="flex-1 bg-primary text-white hover:bg-red-600"
              >
                Proceed to Payment
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const nights = calculateNights()
  const total = calculateTotal()

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Book {listing.title}</h1>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <h2 className="text-2xl font-semibold mb-6">Booking Details</h2>

              {error && (
                <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Check-in Date
                  </label>
                  <input
                    type="date"
                    name="checkIn"
                    value={formData.checkIn}
                    onChange={handleChange}
                    min={new Date().toISOString().split('T')[0]}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Check-out Date
                  </label>
                  <input
                    type="date"
                    name="checkOut"
                    value={formData.checkOut}
                    onChange={handleChange}
                    min={formData.checkIn || new Date().toISOString().split('T')[0]}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Guests (Max: {listing.guests})
                  </label>
                  <select
                    name="guests"
                    value={formData.guests}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {Array.from({ length: listing.guests }, (_, i) => i + 1).map((num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary text-white hover:bg-red-600"
                >
                  Continue to Summary
                </Button>
              </form>
            </div>
          </div>

          {/* Price Summary */}
          <div>
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-4">
              <h3 className="text-xl font-semibold mb-4">Price Breakdown</h3>
              
              <div className="space-y-3 mb-6 pb-6 border-b">
                <div className="flex justify-between">
                  <span className="text-gray-600">Price per night</span>
                  <span className="font-semibold">${(listing.price / 100).toFixed(2)}</span>
                </div>
                {nights > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Number of nights</span>
                    <span className="font-semibold">{nights}</span>
                  </div>
                )}
              </div>

              {nights > 0 && (
                <div className="flex justify-between items-center text-lg font-bold mb-6">
                  <span>Total</span>
                  <span className="text-primary">${total.toFixed(2)}</span>
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-gray-700">
                  💡 Select dates to see the total price
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
