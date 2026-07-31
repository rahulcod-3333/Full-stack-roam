import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, ArrowRight } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query'; // <-- Added for prefetching
import API from '../api';

export default function PropertyCard({
  property,
  hotelId,
  price,
  isFavorite = false,
  onFavoriteChange,
  compact = false,
  cardType = "hotel"
}) {
  const [favorite, setFavorite] = useState(isFavorite);
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient(); // <-- Initialize QueryClient

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const isRoomCard = cardType === "room";
  const targetHotelId = isRoomCard
    ? (hotelId ?? property.hotelId ?? null)
    : (hotelId ?? property.hotelId ?? property.id);
    
  const cardLink = isRoomCard
    ? (targetHotelId ? `/property/${targetHotelId}/room/${property.id}` : '#')
    : `/property/${targetHotelId}`;

  // --- PREFETCH LOGIC ---
  // Fires when the user hovers over the card, loading the details page data in the background
  const handlePrefetch = () => {
    if (targetHotelId && !isRoomCard) {
      queryClient.prefetchQuery({
        queryKey: ['hotelDetails', String(targetHotelId)],
        queryFn: async () => {
          const res = await API.get(`/hotels/${targetHotelId}/info`);
          return {
            ...(res.data?.hotel || res.data),
            rooms: res.data?.rooms || []     
          };
        },
        staleTime: 1000 * 60 * 5, // Caches the prefetch for 5 minutes
      });
    }
  };

  const handleFavoriteClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!targetHotelId) {
      alert('Hotel information is missing for this room.');
      return;
    }

    if (!user) {
      alert('Please login to add favorites');
      return;
    }

    setLoading(true);
    try {
      if (favorite) {
        await API.delete(`/favourites/${user.id}/${targetHotelId}`);
        setFavorite(false);
      } else {
        await API.post(`/favourites`, {
          userId: user.id,
          hotelId: targetHotelId
        });
        setFavorite(true);
      }
      if (onFavoriteChange) onFavoriteChange();
    } catch (err) {
      console.error('Error updating favorite:', err);
    } finally {
      setLoading(false);
    }
  };

  let displayPrice = "unavailable";

  if (property.rooms && property.rooms.length > 0) {
    const prices = property.rooms
      .map((room) => room.basePrice)
      .filter((item) => item !== undefined && item !== null);

    if (prices.length > 0) {
      const minPrice = Math.min(...prices);
      displayPrice = minPrice;
    }
  }
  else if (price && price !== "unavailable") {
    displayPrice = price;
  }

  return (
    <Link 
      to={cardLink} 
      onMouseEnter={handlePrefetch} // <-- Trigger prefetch on hover
      className="block group"
    >
      <article className={`relative overflow-hidden bg-white transition-shadow duration-300 hover:shadow-xl ${compact ? "rounded-2xl shadow-md" : "rounded-3xl shadow-lg border border-slate-100"}`}>

        {/* --- Image Section (no scale/zoom on hover) --- */}
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          <img
            src={property.images?.[0] || property.photos?.[0] || "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2070"}
            alt={property.title || property.type || property.name || "Property"}
            className="h-full w-full object-cover"
          />

          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 to-transparent"></div>

          {property.rating && (
            <div className="absolute left-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-white/90 backdrop-blur-sm px-2.5 py-1 text-xs font-bold text-slate-800 shadow-sm">
              <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
              <span>{property.rating}</span>
            </div>
          )}

          <button
            onClick={handleFavoriteClick}
            disabled={loading}
            className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm transition-colors hover:bg-white"
          >
            <Heart className={`h-4 w-4 ${favorite ? 'fill-red-500 text-red-500' : 'text-slate-400'}`} />
          </button>
        </div>

        {/* --- Text & Content Section --- */}
        <div className={compact ? "p-4 bg-white" : "p-5 bg-white"}>

          <h3 className="text-lg font-bold text-slate-900 truncate mb-1">
            {property.title || property.type || property.name}
          </h3>

          <div className="text-slate-500 text-sm font-medium">
            Start From <span className="text-slate-900 font-bold text-base ml-1">{displayPrice} USD</span>
          </div>
          <div className="text-slate-500 text-sm font-medium">
            location: <span className="text-slate-900 font-bold text-base ml-1">{property.location}</span>
          </div>

          {/* Only this section reacts to hover — slides open, no card/image movement */}
          <div className="grid grid-rows-[0fr] opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-hover:mt-4 transition-all duration-300">
            <div className="overflow-hidden">
              <div className="w-full bg-orange-500 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-md">
                Book Now
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </div>

        </div>
      </article>
    </Link>
  );
}