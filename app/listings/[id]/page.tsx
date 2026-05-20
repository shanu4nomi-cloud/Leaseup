'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/Button'

interface Listing {
  id: string
  title: string
  description: string
  location: string
  city: string
  country: string
  price: number
  bedrooms: number
  bathrooms: number
  guests: number
  amenities: string[]
  images: string[]
  host: {
    name: string
    avatar?: string
  }
}

export default function ListingDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const { data: session } = useSession()
  const [listing, setListing] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)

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

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (!listing) {
    return <div className="text-center py-12">Property not found</div>
  }

  const handleBookClick = () => {
    if (!session) {
      router.push(`/auth/signin?callback=/listings/${params.id}/book`)
    } else {
      router.push(`/listings/${params.id}/book`)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Image Gallery */}
        <div className="mb-8">
          <div className="relative w-full h-96 bg-gray-300 rounded-lg overflow-hidden mb-4">
            {listing.images.length > 0 ? (
              <img
                src={listing.images[selectedImageIndex]}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gray-400 flex items-center justify-center">
                <span className="text-white">No image available</span>
              </div>
            )}
          </div>
          {listing.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {listing.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className="relative w-20 h-20 flex-shrink-0 rounded border-2 border-gray-300 overflow-hidden"
                >
                  <img
                    src={img}
                    alt={`Gallery ${idx}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2">
            <h1 className="text-4xl font-bold mb-2">{listing.title}</h1>
            <p className="text-gray-600 text-lg mb-4">
              {listing.city}, {listing.country}
            </p>

            {/* Property Details */}
            <div className="bg-white p-6 rounded-lg mb-6">
              <h2 className="text-2xl font-semibold mb-4">Property Details</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-600">Bedrooms</p>
                  <p className="text-2xl font-bold">{listing.bedrooms}</p>
                </div>
                <div>
                  <p className="text-gray-600">Bathrooms</p>
                  <p className="text-2xl font-bold">{listing.bathrooms}</p>
                </div>
                <div>
                  <p className="text-gray-600">Guests</p>
                  <p className="text-2xl font-bold">{listing.guests}</p>
                </div>
                <div>
                  <p className="text-gray-600">Price per Night</p>
                  <p className="text-2xl font-bold">${(listing.price / 100).toFixed(2)}</p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white p-6 rounded-lg mb-6">
              <h2 className="text-2xl font-semibold mb-4">About this property</h2>
              <p className="text-gray-700 leading-relaxed">{listing.description}</p>
            </div>

            {/* Amenities */}
            {listing.amenities.length > 0 && (
              <div className="bg-white p-6 rounded-lg">
                <h2 className="text-2xl font-semibold mb-4">Amenities</h2>
                <div className="grid grid-cols-2 gap-4">
                  {listing.amenities.map((amenity, idx) => (
                    <div key={idx} className="flex items-center">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div>
            {/* Booking Card */}
            <div className="bg-white p-6 rounded-lg shadow-lg sticky top-4">
              <div className="mb-6">
                <p className="text-gray-600">Price per night</p>
                <p className="text-4xl font-bold text-primary">${(listing.price / 100).toFixed(2)}</p>
              </div>
              <Button
                onClick={handleBookClick}
                className="w-full bg-primary text-white hover:bg-red-600 mb-4"
              >
                Book Now
              </Button>
              <Button className="w-full bg-gray-200 text-gray-800 hover:bg-gray-300">
                Contact Host
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
