import React, { useEffect, useState } from 'react';
import { Calendar, MapPin, XCircle, Building2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import API from '../api';
import tripBagImg from '../assets/trip-bag-svgrepo-com.png'; // Adjust the path if your assets folder is elsewhere

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  return new Intl.DateTimeFormat("en-US", { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(dateString));
};

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user]);

  const fetchBookings = async () => {
    try {
      const response = await API.get('/users/myBookings');
      setBookings(response.data);
    } catch (err) {
      console.error("Error fetching bookings", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    try {
      await API.delete(`/booking/${bookingId}/cancel`);
      alert("Booking canceled successfully");
      fetchBookings();
    } catch (err) {
      console.error("Error cancelling booking", err);
      alert(err.response?.data?.message || "Could not cancel the booking");
    }
  };

  // Modern soft badges matching the Admin Dashboard style
  const getStatusBadge = (status) => {
    const s = status?.toUpperCase();
    switch (s) {
      case 'CONFIRMED':
        return <span className='px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-semibold tracking-wide'>Confirmed</span>;
      case 'CANCELLED':
        return <span className='px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-xs font-semibold tracking-wide'>Cancelled</span>;
      case 'PENDING PAYMENT':
      case 'PENDING':
        return <span className='px-3 py-1 bg-orange-50 text-orange-500 rounded-full text-xs font-semibold tracking-wide'>Pending</span>;
      default:
        return <span className='px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-semibold tracking-wide'>{status || 'Unknown'}</span>;
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Authentication Required</h2>
        <p className="text-slate-500 font-medium">Please log in to view your bookings.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-sans pb-24 pt-32">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">My Trips</h1>
          <p className="text-slate-500 mt-2 font-medium">Manage your upcoming and past reservations.</p>
        </div>

        {bookings.length === 0 ? (
          /* --- EMPTY STATE --- */
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-16 flex flex-col items-center justify-center text-center mt-8 transition-all hover:shadow-md">
            <img 
              src={tripBagImg} 
              alt="No trips yet" 
              className="w-32 h-32 mb-6 opacity-90 drop-shadow-sm" 
            />
            <h3 className="text-2xl font-bold text-slate-900 mb-3">No trips booked... yet!</h3>
            <p className="text-slate-500 max-w-md mx-auto leading-relaxed">
              Time to dust off your bags and start planning your next adventure. Your future reservations will appear here.
            </p>
          </div>
        ) : (
          /* --- STRUCTURED LIST STATE --- */
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden mt-8">
            
            {/* Table Header (Hidden on Mobile) */}
            <div className="hidden md:grid grid-cols-12 gap-4 px-8 py-4 border-b border-slate-200 bg-slate-50/50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <div className="col-span-5">Property Details</div>
              <div className="col-span-3">Reservation Dates</div>
              <div className="col-span-2">Total Amount</div>
              <div className="col-span-2 text-right">Status & Actions</div>
            </div>

            {/* Booking Rows */}
            <div className="divide-y divide-slate-100">
              {[...bookings].reverse().map((booking) => (
                <div 
                  key={booking.id} 
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 px-6 md:px-8 py-6 items-center hover:bg-slate-50/50 transition-colors"
                >
                  
                  {/* Column 1: Property Info */}
                  <div className="col-span-1 md:col-span-5 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0 border border-blue-100">
                      <Building2 className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 leading-tight">
                        {booking.hotel?.name || "Hotel Name"}
                      </h2>
                      <div className="flex items-center gap-1 text-sm text-slate-500 mt-1 font-medium">
                        <MapPin className="w-3.5 h-3.5" />
                        {booking.hotel?.city || "Location unavailable"}
                      </div>
                    </div>
                  </div>

                  {/* Column 2: Dates */}
                  <div className="col-span-1 md:col-span-3 flex md:block items-center gap-2 mt-2 md:mt-0">
                    <div className="md:hidden w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                      <Calendar className="w-4 h-4 text-slate-500" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-slate-800">
                        {formatDate(booking.checkInDate)}
                      </span>
                      <span className="text-xs text-slate-500 font-medium mt-0.5">
                        to {formatDate(booking.checkOutDate)}
                      </span>
                    </div>
                  </div>

                  {/* Column 3: Amount */}
                  <div className="col-span-1 md:col-span-2 mt-2 md:mt-0">
                    <span className="text-sm text-slate-500 md:hidden mr-2">Total:</span>
                    <span className="text-lg md:text-base font-bold text-slate-900">
                      ${booking.amount || "0"} <span className="text-xs text-slate-400 font-normal">USD</span>
                    </span>
                  </div>

                  {/* Column 4: Status & Actions */}
                  <div className="col-span-1 md:col-span-2 flex items-center justify-between md:justify-end mt-4 md:mt-0 gap-4">
                    <div>
                      {getStatusBadge(booking.bookingStatus)}
                    </div>
                    
                    {booking.bookingStatus === 'CONFIRMED' && (
                      <button
                        onClick={() => handleCancelBooking(booking.id)}
                        title="Cancel Reservation"
                        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <XCircle className="w-6 h-6" />
                      </button>
                    )}
                  </div>
                  
                </div>
              ))}
            </div>
            
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;