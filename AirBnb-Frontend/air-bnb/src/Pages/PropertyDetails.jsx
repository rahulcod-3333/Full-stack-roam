import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Share, Star, Map, Users, Calendar, ChevronRight , Check} from 'lucide-react';
import GuestModal from '../components/GuestModel/GuestModal';
import API from '../api';
import GrandHotel from '../assets/gran hotel.jpg';
import oceanView from '../assets/OCean view.jpg';
import img1 from '../assets/villa exterior.jpg';
import img2 from '../assets/modern architecture.jpg';
import img3 from '../assets/poolSide.jpg';
import hotel2 from '../assets/hotel2.jpg';
import hotel3 from '../assets/hotel.jpg';

const PropertyDetails = () => {
    const { id } = useParams();
    const user = useSelector((state) => state.auth.user);

    // Data States
    const [hotel, setHotel] = useState(null);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [loading, setLoading] = useState(true);

    // Booking States
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [guests, setGuests] = useState(1);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [showGuestModal, setShowGuestModal] = useState(false);
    const [currentBookingId, setCurrentBookingId] = useState(null);

    useEffect(() => {
        const fetchHotelData = async () => {
            try {
                // Fetch hotel and its rooms[cite: 12]
                const res = await API.get(`/hotels/${id}/info`);
                const flattenedHotelData = {
                    ...(res.data?.hotel || res.data),
                    rooms: res.data?.rooms || []     
                };

                setHotel(flattenedHotelData);
                if (flattenedHotelData.rooms && flattenedHotelData.rooms.length > 0) {
                    setSelectedRoom(flattenedHotelData.rooms[0]);
                }
            } catch (err) {
                console.error("Failed to load property details:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchHotelData();
        }, [id]);

        // Booking Logic[cite: 13]
        const handleBooking = async () => {
            if (!user) {
                alert("Please log in to reserve a room!");
                return;
            }
            if (!selectedRoom) {
                alert("No room selected.");
                return;
            }
            if (!checkIn || !checkOut) {
                alert("Please select your check-in and check-out dates.");
                return;
            }
            setBookingLoading(true);

            try {
                const initPayload = {
                    hotelId: Number(id),
                    roomId: Number(selectedRoom.id),
                    checkInDate: checkIn,
                    checkOutDate: checkOut,
                    roomsCount: 1
                };
                const initRes = await API.post('/booking/init', initPayload);
                setCurrentBookingId(initRes.data.id);
                setShowGuestModal(true);
            } catch (err) {
                console.error("Booking init failed", err);
                alert(err?.response?.data?.message || "Booking failed");
            } finally {
                setBookingLoading(false);
            }
        };

        const processPaymentAndGuest = async (guestDataArray) => {
            setBookingLoading(true);
            try {
                await API.post(`/booking/addGuests/${currentBookingId}`, guestDataArray);
                const paymentRes = await API.post(`/booking/${currentBookingId}/payment`);
                window.location.href = paymentRes.data.SessionURl;
            } catch (err) {
                console.error("Payment setup failed", err);
                alert(err.response?.data?.message || "Failed to process guests or payment.");
            } finally {
                setBookingLoading(false);
            }
        };

        if (loading || !hotel) {
            return (
                <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-slate-500 font-medium">Loading details...</p>
                </div>
            );
        }
        const mainCardImage = hotel.images?.[0] || hotel.photos?.[0] || GrandHotel;


        // Smart Image Fallbacks for the complex grid[cite: 12]
        const fallbackImages = [
            mainCardImage,
            img1, oceanView, img2, img3, hotel2, hotel3 , img1 , GrandHotel

        ];
        const hotelImages = hotel.photos && hotel.photos.length > 0 ? hotel.photos : fallbackImages;
        const displayImages = Array.from({ length: 7 }).map((_, i) => {
            if (i === 0) return mainCardImage;

            if (hotel.photos && hotel.photos.length > 1) {
                return hotel.photos[i % hotel.photos.length];
            }
            return fallbackImages[i];
        });
        console.log(hotel);

        return (
            <div className="min-h-screen bg-[#F8FAFC] pb-20 pt-24 font-sans">
                <div className="max-w-[1400px] mx-auto px-6 lg:px-8">

                    {/* --- BREADCRUMBS --- */}
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-500 mb-6">
                        <Link to="/" className="hover:text-slate-900 transition-colors">Home</Link>
                        <ChevronRight className="w-4 h-4" />
                        <span className="hover:text-slate-900 cursor-pointer transition-colors">Search Result</span>
                        <ChevronRight className="w-4 h-4" />
                        <span className="text-blue-600 font-semibold">Details</span>
                    </div>

                    {/* --- HEADER TITLE & ACTIONS --- */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                        <div>
                            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-3">
                                {hotel.name}
                            </h1>
                            <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-600">
                                <div className="flex items-center gap-1">
                                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                    <span>{hotel.rating || '5.0'} - 100+ Review</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <MapPin className="w-4 h-4 text-slate-400" />
                                    <span>{hotel.city}</span>
                                </div>
                                {selectedRoom && (
                                    <div className="flex items-center gap-1">
                                        <Users className="w-4 h-4 text-slate-400" />
                                        <span>{selectedRoom.type}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>

                    {/* --- MAIN CONTENT GRID --- */}
                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">

                        {/* LEFT COLUMN: Image Gallery & About Section */}
                        <div className="space-y-12">

                            {/* Image Gallery */}
                            <div className="bg-white p-4 rounded-[32px] shadow-sm border border-slate-100">
                                <div className="flex flex-col gap-4">
                                    {/* Top Half: 1 Large, 2 Stacked */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[300px] md:h-[450px]">
                                        <div className="md:col-span-2 rounded-2xl overflow-hidden">
                                            <img src={displayImages[0]} className="w-full h-full object-cover" alt="Main view" />
                                        </div>
                                        <div className="grid grid-rows-2 gap-4 hidden md:grid">
                                            <div className="rounded-2xl overflow-hidden">
                                                <img src={displayImages[1]} className="w-full h-full object-cover" alt="Interior" />
                                            </div>
                                            <div className="rounded-2xl overflow-hidden">
                                                <img src={displayImages[2]} className="w-full h-full object-cover" alt="Lobby" />
                                            </div>
                                        </div>
                                    </div>
                                    {/* Bottom Half: 4 Small Images */}
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 h-[120px] md:h-[160px]">
                                        {displayImages.slice(3, 7).map((img, idx) => (
                                            <div key={idx} className="rounded-2xl overflow-hidden h-full">
                                                <img src={img} className="w-full h-full object-cover" alt={`Gallery view ${idx}`} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* About Section */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
                                <div>
                                    <div className="flex items-center gap-2 text-blue-600 font-bold mb-4">
                                        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                        About This Hotel
                                    </div>
                                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight mb-4">
                                        Experience Luxury, Comfort & Unforgettable Hospitality
                                    </h2>
                                    <p className="text-slate-500 leading-relaxed">
                                        Nestled in a stunning natural setting, this premium resort offers the perfect escape for relaxation and adventure. Enjoy elegantly designed rooms, world-class amenities, exceptional dining, and breathtaking views, all thoughtfully crafted to make every stay comfortable, memorable, and truly unforgettable.
                                    </p>
                                </div>
                                <div className="h-[300px] rounded-[40px] overflow-hidden shadow-lg">
                                    <img src={mainCardImage} className="w-full h-full object-cover" alt="About Resort" />
                                </div>
                            </div>
                            {/* --- ADD THIS NEW AMENITIES SECTION --- */}
                        {hotel.amenities && hotel.amenities.length > 0 && (
                            <div className="pt-10 border-t border-slate-100">
                                <div className="flex items-center gap-2 text-blue-600 font-bold mb-6">
                                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                    Hotel Amenities
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4">
                                    {hotel.amenities.map((amenity, index) => (
                                        <div key={index} className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                                                <Check className="w-4 h-4 text-blue-600 stroke-[3]" />
                                            </div>
                                            <span className="text-slate-700 font-semibold">{amenity}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        </div>
                        

                        {/* RIGHT COLUMN: Reservation Widget */}
                        <div>
                            <div className="sticky top-28 bg-white rounded-[32px] p-8 shadow-xl border border-slate-100">

                                {/* Room Selector (Added so users can choose which room they want) */}
                                {hotel.rooms && hotel.rooms.length > 1 && (
                                    <div className="mb-6">
                                        <label className="block text-sm font-bold text-slate-900 mb-2">Select Room Type</label>
                                        <select
                                            value={selectedRoom?.id || ''}
                                            onChange={(e) => {
                                                const room = hotel.rooms.find(r => String(r.id) === String(e.target.value));
                                                setSelectedRoom(room);
                                            }}
                                            className="w-full bg-[#F1F5F9] rounded-xl px-4 py-3 outline-none text-slate-700 font-medium cursor-pointer"
                                        >
                                            {hotel.rooms.map(room => (
                                                <option key={room.id} value={room.id}>{room.type}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                <div className="space-y-5">
                                    {/* Location */}
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">Location</label>
                                        <div className="w-full bg-[#F1F5F9] rounded-xl px-4 py-3 flex items-center gap-3">
                                            <MapPin className="w-4 h-4 text-slate-400" />
                                            <span className="text-slate-900 font-medium">{hotel.city}</span>
                                        </div>
                                    </div>

                                    {/* People */}
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">People</label>
                                        <div className="w-full bg-[#F1F5F9] rounded-xl px-4 py-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-blue-200 transition-shadow">
                                            <Users className="w-4 h-4 text-slate-400" />
                                            <input
                                                type="number"
                                                min="1"
                                                max={selectedRoom?.capacity || 10}
                                                value={guests}
                                                onChange={(e) => setGuests(e.target.value)}
                                                className="bg-transparent w-full outline-none text-slate-700 font-medium placeholder:text-slate-400"
                                                placeholder="Number of guests"
                                            />
                                        </div>
                                    </div>

                                    {/* Check In */}
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">Check In</label>
                                        <div className="w-full bg-[#F1F5F9] rounded-xl px-4 py-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-blue-200 transition-shadow">
                                            <Calendar className="w-4 h-4 text-slate-400" />
                                            <input
                                                type="date"
                                                value={checkIn}
                                                onChange={(e) => setCheckIn(e.target.value)}
                                                className="bg-transparent w-full outline-none text-slate-700 font-medium"
                                            />
                                        </div>
                                    </div>

                                    {/* Check Out */}
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">Check Out</label>
                                        <div className="w-full bg-[#F1F5F9] rounded-xl px-4 py-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-blue-200 transition-shadow">
                                            <Calendar className="w-4 h-4 text-slate-400" />
                                            <input
                                                type="date"
                                                value={checkOut}
                                                onChange={(e) => setCheckOut(e.target.value)}
                                                className="bg-transparent w-full outline-none text-slate-700 font-medium"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Pricing Summary */}
                                <div className="mt-8 flex items-end justify-between border-t border-slate-100 pt-6 mb-6">
                                    <span className="text-sm font-bold text-slate-900">Pricing Per Night</span>
                                    <div className="text-right">
                                        <p className="text-xs text-slate-400 mb-1">Starting From</p>
                                        <p className="text-2xl font-black text-slate-900">
                                            ${selectedRoom?.basePrice || '0'} <span className="text-sm font-semibold text-slate-500">/ night</span>
                                        </p>
                                    </div>
                                </div>

                                {/* Reserve Button */}
                                <button
                                    onClick={handleBooking}
                                    disabled={bookingLoading}
                                    className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-light rounded-xl shadow-lg shadow-blue-500/30 transition-all active:scale-95 disabled:opacity-70 flex justify-center items-center"
                                >
                                    {bookingLoading ? (
                                        <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                    ) : (
                                        "Reserve"
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Guest Details Modal for Booking[cite: 13] */}
                <GuestModal
                    isOpen={showGuestModal}
                    isClose={() => setShowGuestModal(false)}
                    guestCount={Number(guests)}
                    onSubmit={processPaymentAndGuest}
                    loading={bookingLoading}
                />
            </div>
        );
    }

export default PropertyDetails;