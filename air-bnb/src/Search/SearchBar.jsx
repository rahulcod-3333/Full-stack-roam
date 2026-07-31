import React, { useState } from 'react';
import { Search, MapPin, User, Calendar } from 'lucide-react';

export default function SearchBar({ onSearch }) {
  const [location, setLocation] = useState('');
  const [guests, setGuests] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(location, guests);
    }
  };

  return (
    <div className="w-full px-4 top-24 z-40">
      <form 
        onSubmit={handleSearch} 
        className="mx-auto max-w-5xl w-full bg-white rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-100 p-2 md:p-3 flex flex-col md:flex-row items-center justify-between"
      >
        
        {/* Location */}
        <div className="flex-1 w-full flex items-center px-4 py-2 hover:bg-slate-50 rounded-full cursor-pointer transition-colors group">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-hover:text-blue-500 transition-colors mr-3">
            <MapPin className="w-4 h-4" />
          </div>
          <div className="flex flex-col flex-1">
            <span className="text-sm font-bold text-slate-900">Location</span>
            <input 
              type="text" 
              placeholder="Where are you going?" 
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-transparent outline-none text-slate-500 text-sm placeholder:text-slate-400 font-medium"
            />
          </div>
        </div>

        <div className="hidden md:block w-px h-10 bg-slate-200"></div>

        {/* Travelers */}
        <div className="flex-1 w-full flex items-center px-4 py-2 hover:bg-slate-50 rounded-full cursor-pointer transition-colors group">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-hover:text-blue-500 transition-colors mr-3">
            <User className="w-4 h-4" />
          </div>
          <div className="flex flex-col flex-1">
            <span className="text-sm font-bold text-slate-900">Travelers</span>
            <input 
              type="number" 
              min="1"
              placeholder="Add guests" 
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="w-full bg-transparent outline-none text-slate-500 text-sm placeholder:text-slate-400 font-medium"
            />
          </div>
        </div>

        <div className="hidden md:block w-px h-10 bg-slate-200"></div>

        {/* Check in */}
        <div className="flex-1 w-full flex items-center px-4 py-2 hover:bg-slate-50 rounded-full cursor-pointer transition-colors group">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-hover:text-blue-500 transition-colors mr-3">
            <Calendar className="w-4 h-4" />
          </div>
          <div className="flex flex-col flex-1">
            <span className="text-sm font-bold text-slate-900">Check in</span>
            <input 
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full bg-transparent outline-none text-slate-500 text-sm font-medium"
            />
          </div>
        </div>

        <div className="hidden md:block w-px h-10 bg-slate-200"></div>

        {/* Check out */}
        <div className="flex-1 w-full flex items-center px-4 py-2 hover:bg-slate-50 rounded-full cursor-pointer transition-colors group">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-hover:text-blue-500 transition-colors mr-3">
            <Calendar className="w-4 h-4" />
          </div>
          <div className="flex flex-col flex-1">
            <span className="text-sm font-bold text-slate-900">Check out</span>
            <input 
              type="date" 
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full bg-transparent outline-none text-slate-500 text-sm font-medium"
            />
          </div>
        </div>

        {/* Orange Search Button */}
        <button 
          type="submit"
          className="w-full md:w-16 h-14 md:h-16 bg-blue-300 hover:bg-blue-500 text-white rounded-full flex items-center justify-center transition-all active:scale-95 shadow-lg shadow-orange-500/30 md:ml-2 mt-4 md:mt-0"
        >
          <Search className="w-6 h-6 stroke-[2.5]" />
        </button>
      </form>
    </div>
  );
}