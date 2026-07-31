import React, { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Building2, CalendarRange, LogOut, Plus, Search, MapPin, 
  LayoutDashboard, FileText, Box, Users, Settings, HelpCircle,
  Filter, Bell, Trash2, Edit2, X
} from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import API from "../api";
import { getAdminHotels, getHotelBookings, getHotelReport, getRoomInventory, deleteAdminHotel, updateAdminHotel } from "./adminApi";

const formatMoney = (value) => value ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(Number(value)) : "$0";
const formatDate = (value) => value ? new Intl.DateTimeFormat("en-US", { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value)) : "NA";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [selectedHotelId, setSelectedHotelId] = useState(null);
  const [selectedRoomId, setSelectedRoomId] = useState(null);

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', city: '' });
  const [isSaving, setIsSaving] = useState(false);

  // 1. QUERY: Fetch Admin Hotels
  const { data: hotels = [], isLoading: isHotelsLoading } = useQuery({
    queryKey: ['adminHotels'],
    queryFn: async () => {
      const hotelList = await getAdminHotels();
      return hotelList.reverse();
    }
  });

  // 2. QUERY: Fetch Total Platform Rooms (Parallel)
  const { data: totalPlatformRooms = 0 } = useQuery({
    queryKey: ['adminTotalRooms'],
    queryFn: async () => {
      const roomsResponse = await API.get('/allRooms');
      return roomsResponse.data.reduce((acc, room) => acc + (room.totalCount || 0), 0);
    }
  });

  // Auto-select first hotel once loaded
  useEffect(() => {
    if (hotels.length > 0 && !selectedHotelId) {
      setSelectedHotelId(hotels[0].id);
    }
  }, [hotels, selectedHotelId]);

  const selectedHotel = useMemo(() => hotels.find((h) => h.id === selectedHotelId) ?? null, [hotels, selectedHotelId]);
  const rooms = useMemo(() => selectedHotel?.rooms || [], [selectedHotel]);
  
  // Auto-select first room when hotel changes
  useEffect(() => {
    if (rooms.length > 0) {
      setSelectedRoomId(rooms[0].id);
    } else {
      setSelectedRoomId(null);
    }
  }, [rooms]);

  // 3. QUERY: Fetch Bookings (Only runs if a hotel is selected)
  const { data: bookings = [] } = useQuery({
    queryKey: ['adminBookings', selectedHotelId],
    queryFn: () => getHotelBookings(selectedHotelId),
    enabled: !!selectedHotelId, // Prevents running if ID is null
  });

  // 4. QUERY: Fetch Hotel Report (Parallel to Bookings)
  const { data: report = null } = useQuery({
    queryKey: ['adminReport', selectedHotelId],
    queryFn: () => getHotelReport(selectedHotelId, {}),
    enabled: !!selectedHotelId,
  });

  // 5. QUERY: Fetch Room Inventory (Only runs if a room is selected)
  const { data: inventories = [], isLoading: inventoryLoading } = useQuery({
    queryKey: ['adminInventory', selectedRoomId],
    queryFn: () => getRoomInventory(selectedRoomId),
    enabled: !!selectedRoomId,
  });

  // --- MUTATIONS (Optimized Updates) ---
  const deleteMutation = useMutation({
    mutationFn: (hotelId) => deleteAdminHotel(hotelId),
    onSuccess: () => {
      toast.success("Property deleted successfully.");
      setSelectedHotelId(null);
      queryClient.invalidateQueries(['adminHotels']); // Triggers auto-refresh
    },
    onError: () => toast.error("Failed to delete property.")
  });

  const handleDeleteProperty = (e, hotelId) => {
    e.stopPropagation(); 
    if (window.confirm("Are you sure you want to completely delete this property and all its rooms?")) {
      deleteMutation.mutate(hotelId);
    }
  };

  const updateMutation = useMutation({
    mutationFn: (payload) => updateAdminHotel(selectedHotelId, payload),
    onSuccess: () => {
      toast.success("Property updated successfully!");
      setIsEditModalOpen(false);
      setIsSaving(false);
      queryClient.invalidateQueries(['adminHotels']); 
    },
    onError: () => {
      toast.error("Failed to update property.");
      setIsSaving(false);
    }
  });

  const openEditModal = (e, hotel) => {
    e.stopPropagation();
    setEditForm({ name: hotel.name, city: hotel.city });
    setIsEditModalOpen(true);
  };

  const handleUpdateProperty = (e) => {
    e.preventDefault();
    setIsSaving(true);
    updateMutation.mutate(editForm);
  };

  const getStatusBadge = (status) => {
    const s = status?.toUpperCase() || 'NEW';
    if (['CONFIRMED', 'PAID', 'COMPLETED', 'CHECKED_IN'].includes(s)) return <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-semibold">Confirmed</span>;
    if (['CANCELLED'].includes(s)) return <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-xs font-semibold">Cancelled</span>;
    return <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-500 text-xs font-semibold">Pending</span>;
  };

  if (isHotelsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB]">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#F9FAFB] font-sans overflow-hidden text-slate-800">
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />

      {/* --- LEFT SIDEBAR (No changes needed here) --- */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between hidden md:flex shrink-0">
        <div>
          <div className="h-16 flex items-center px-6 border-b border-slate-100">
            <div className="flex items-center gap-2 font-bold text-xl text-blue-600 tracking-tight">
              <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center italic">R</span>
              Roam
            </div>
          </div>

          <div className="px-4 py-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" placeholder="Search..." className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
            </div>
          </div>

          <nav className="px-3 space-y-1">
            <a href="#" className="flex items-center gap-3 px-3 py-2.5 bg-blue-50 text-blue-600 rounded-lg font-medium text-sm">
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </a>
            <p className="px-3 pt-4 pb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Work</p>
            <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium text-sm transition-colors">
              <FileText className="w-4 h-4 text-slate-400" /> Bookings
            </a>
            <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium text-sm transition-colors">
              <Box className="w-4 h-4 text-slate-400" /> Properties
            </a>
            <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium text-sm transition-colors">
              <MapPin className="w-4 h-4 text-slate-400" /> Locations
            </a>
            <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium text-sm transition-colors">
              <Users className="w-4 h-4 text-slate-400" /> Customers
            </a>
            
            <p className="px-3 pt-4 pb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Others</p>
            <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium text-sm transition-colors">
              <Settings className="w-4 h-4 text-slate-400" /> Settings
            </a>
            <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium text-sm transition-colors">
              <HelpCircle className="w-4 h-4 text-slate-400" /> Support
            </a>
          </nav>
        </div>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-xl p-3 flex items-center justify-between mb-4">
             <div>
                <p className="text-xs font-bold text-slate-800">Get Started</p>
                <p className="text-[10px] text-slate-500 leading-tight mt-0.5">Complete your profile for a better experience.</p>
             </div>
          </div>
          <div className="flex items-center gap-3 cursor-pointer">
            <div className="w-9 h-9 rounded-full bg-slate-200 border border-slate-300 overflow-hidden">
               <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=2070" alt="Admin" className="w-full h-full object-cover"/>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">System Admin</p>
              <p className="text-xs text-slate-500 truncate">admin@roam.com</p>
            </div>
          </div>
        </div>
      </aside>

      {/* --- MAIN CONTENT AREA --- */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto relative">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-40">
          <span className="font-semibold text-slate-800">Dashboard</span>
          <div className="flex items-center gap-4">
             <button className="relative p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
             </button>
             <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors">
                <LogOut className="w-5 h-5" />
             </button>
          </div>
        </header>

        <div className="p-8 max-w-[1200px] w-full mx-auto space-y-8 pb-20">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-3xl font-medium text-slate-900 tracking-tight">Welcome back, Admin!</h1>
            <button className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 shadow-sm transition-colors">
              <CalendarRange className="w-4 h-4 text-slate-400" />
              This Month
            </button>
          </div>

          {/* Properties Selector Grid (Horizontal Scroll with Edit/Delete Actions) */}
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x pt-2">
            {hotels.length === 0 ? (
              <p className="text-slate-400 text-sm">No properties found. Please create one.</p>
            ) : (
              hotels.map(hotel => {
                const isSelected = selectedHotelId === hotel.id;
                return (
                  <div 
                    key={hotel.id} 
                    onClick={() => setSelectedHotelId(hotel.id)} 
                    className={`group relative shrink-0 snap-start px-5 py-3 rounded-xl border text-left transition-all min-w-[200px] cursor-pointer ${isSelected ? 'border-blue-600 bg-blue-50 shadow-sm ring-1 ring-blue-600' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                  >
                    <h3 className={`font-semibold text-sm truncate pr-12 ${isSelected ? 'text-blue-700' : 'text-slate-700'}`}>{hotel.name}</h3>
                    <div className="flex items-center gap-1 mt-1">
                      <MapPin className={`w-3 h-3 ${isSelected ? 'text-blue-500' : 'text-slate-400'}`} />
                      <span className={`text-xs ${isSelected ? 'text-blue-600' : 'text-slate-500'}`}>{hotel.city}</span>
                    </div>

                    {/* Action Buttons */}
                    {(isSelected || true) && (
                      <div className={`absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ${isSelected ? 'opacity-100' : ''}`}>
                         <button 
                            onClick={(e) => openEditModal(e, hotel)}
                            className={`p-1.5 rounded-md transition-colors ${isSelected ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                            title="Edit Property"
                         >
                            <Edit2 className="w-3.5 h-3.5" />
                         </button>
                         <button 
                            onClick={(e) => handleDeleteProperty(e, hotel.id)}
                            className={`p-1.5 rounded-md transition-colors ${isSelected ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-slate-100 text-slate-500 hover:bg-red-50 hover:text-red-600'}`}
                            title="Delete Property"
                         >
                            <Trash2 className="w-3.5 h-3.5" />
                         </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-center relative overflow-hidden">
               <div className="flex gap-4 mb-8">
                  <span className="px-3 py-1 bg-slate-100 rounded-md text-xs font-semibold text-slate-800">Total Revenue</span>
                  <span className="px-3 py-1 text-slate-400 text-xs font-medium cursor-pointer hover:text-slate-600">Avg. Value</span>
               </div>
               <div className="flex flex-col items-center justify-center py-6">
                  <p className="text-sm font-medium text-slate-500 mb-2">Total Volume</p>
                  <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">{formatMoney(report?.totalRevenue)} <span className="text-xl text-slate-400 font-medium">USD</span></h2>
               </div>
               <div className="absolute bottom-0 left-0 right-0 h-24 flex items-end gap-2 px-6 opacity-10 pointer-events-none">
                  {[40, 70, 45, 90, 60, 100, 50, 20].map((h, i) => (
                    <div key={i} className="flex-1 bg-slate-800 rounded-t-sm" style={{ height: `${h}%` }}></div>
                  ))}
               </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm grid grid-cols-2 grid-rows-2">
               <div className="p-6 border-b border-r border-slate-100 flex flex-col justify-center">
                  <p className="text-sm font-medium text-slate-500 mb-2 flex items-center gap-2"><Building2 className="w-4 h-4"/> Total Properties</p>
                  <h3 className="text-2xl font-bold text-slate-900">{hotels.length}</h3>
               </div>
               <div className="p-6 border-b border-slate-100 flex flex-col justify-center">
                  <p className="text-sm font-medium text-slate-500 mb-2 flex items-center gap-2"><Box className="w-4 h-4"/> Platform Rooms</p>
                  <h3 className="text-2xl font-bold text-slate-900">{totalPlatformRooms}</h3>
               </div>
               <div className="p-6 border-r border-slate-100 flex flex-col justify-center">
                  <p className="text-sm font-medium text-slate-500 mb-2 flex items-center gap-2"><FileText className="w-4 h-4"/> Total Bookings</p>
                  <h3 className="text-2xl font-bold text-slate-900">{report?.bookingCounts || bookings.length}</h3>
               </div>
               <div className="p-6 flex flex-col justify-center">
                  <p className="text-sm font-medium text-slate-500 mb-2 flex items-center gap-2"><Users className="w-4 h-4"/> Avg. Booking Value</p>
                  <h3 className="text-2xl font-bold text-slate-900">{formatMoney(report?.avgRevenuePerBooking)}</h3>
               </div>
            </div>
          </div>

          {/* Bookings Table */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
               <h2 className="text-xl font-bold text-slate-900">Bookings</h2>
               <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                     <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                     <input type="text" placeholder="Search..." className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm" />
                  </div>
                  <button onClick={() => navigate('/admin/create')} className="flex items-center gap-2 bg-[#0070F3] hover:bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm whitespace-nowrap">
                     <Plus className="w-4 h-4" /> Create New Property
                  </button>
               </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/50 text-xs font-semibold text-slate-500">
                      <th className="py-4 px-6 whitespace-nowrap">ID ↕</th>
                      <th className="py-4 px-6 whitespace-nowrap">Guest Name ↕</th>
                      <th className="py-4 px-6 whitespace-nowrap">Property ↕</th>
                      <th className="py-4 px-6 whitespace-nowrap">Amount ↕</th>
                      <th className="py-4 px-6 whitespace-nowrap">Dates ↕</th>
                      <th className="py-4 px-6 whitespace-nowrap">Status ↕</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {bookings.map((booking) => (
                      <tr key={booking.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors last:border-0">
                        <td className="py-4 px-6 font-medium text-slate-900"><span className="bg-slate-100 px-2 py-1 rounded text-xs text-slate-600">{booking.id}</span></td>
                        <td className="py-4 px-6 font-medium text-slate-900">{booking.user?.name || "Guest User"}</td>
                        <td className="py-4 px-6 text-slate-500">{selectedHotel?.name}</td>
                        <td className="py-4 px-6 text-slate-600 font-medium">{formatMoney(booking.amount)}</td>
                        <td className="py-4 px-6 text-slate-600">{formatDate(booking.checkInDate)}</td>
                        <td className="py-4 px-6">{getStatusBadge(booking.bookingStatus)}</td>
                      </tr>
                    ))}
                    {bookings.length === 0 && (
                      <tr><td colSpan="6" className="py-12 text-center text-slate-400 font-medium bg-slate-50/30">No bookings found for this property.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Room Inventory Table */}
          <div className="pt-8">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Inventory Management</h2>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
               <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                  {rooms.length > 0 ? (
                    <select
                      value={selectedRoomId ?? ""}
                      onChange={(e) => setSelectedRoomId(Number(e.target.value))}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                      {rooms.map((room) => (
                        <option key={room.id} value={room.id}>{room.type} - ${room.basePrice}/night</option>
                      ))}
                    </select>
                  ) : (
                     <span className="text-sm text-slate-500">No rooms available</span>
                  )}
               </div>
               
               {inventoryLoading ? (
                  <div className="flex justify-center py-12"><div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div></div>
                ) : inventories.length === 0 ? (
                  <div className="py-12 text-center text-sm text-slate-400 bg-slate-50/30">Select a room to view inventory data.</div>
                ) : (
                  <div className="max-h-[300px] overflow-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead className="sticky top-0 bg-white border-b border-slate-200 text-xs font-semibold text-slate-500 z-10 shadow-sm">
                        <tr>
                          <th className="px-6 py-3">Date</th>
                          <th className="px-6 py-3">Total</th>
                          <th className="px-6 py-3">Booked</th>
                          <th className="px-6 py-3">Available</th>
                          <th className="px-6 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inventories.map((inv) => {
                          const available = Math.max(0, (inv.totalCount ?? 0) - (inv.bookedCount ?? 0) - (inv.reservedCount ?? 0));
                          return (
                            <tr key={inv.id ?? inv.date} className="border-b border-slate-100 hover:bg-slate-50/50">
                              <td className="px-6 py-3 font-medium text-slate-800">{formatDate(inv.date)}</td>
                              <td className="px-6 py-3 text-slate-500">{inv.totalCount}</td>
                              <td className="px-6 py-3 text-slate-500">{inv.bookedCount}</td>
                              <td className="px-6 py-3 font-semibold text-slate-900">{available}</td>
                              <td className="px-6 py-3">
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${inv.closed ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                                  {inv.closed ? "Closed" : "Active"}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
            </div>
          </div>
        </div>
      </main>

      {/* --- EDIT PROPERTY MODAL --- */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in-up">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Edit Property</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleUpdateProperty} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Property Name</label>
                <input 
                  type="text" 
                  required
                  value={editForm.name} 
                  onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 font-medium" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">City / Location</label>
                <input 
                  type="text" 
                  required
                  value={editForm.city} 
                  onChange={(e) => setEditForm({...editForm, city: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 font-medium" 
                />
              </div>
              
              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsEditModalOpen(false)} 
                  className="flex-1 px-4 py-3 bg-white border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSaving}
                  className="flex-1 px-4 py-3 bg-[#0070F3] text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-70 flex justify-center items-center"
                >
                  {isSaving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}