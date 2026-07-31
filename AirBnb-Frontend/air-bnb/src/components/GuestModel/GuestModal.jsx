import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { X, User, Calendar, CreditCard } from 'lucide-react';

const GuestModal = ({ isOpen, isClose, guestCount, onSubmit, loading }) => {
  const user = useSelector((state) => state.auth.user);
  const [guestData, setGuestData] = useState([]);

  useEffect(() => {
    if (isOpen) { 
      const initialGuests = Array.from({ length: guestCount }, (_, index) => {
        if (index === 0 && user) {
          return { name: user.name, age: '', gender: 'NOT_SPECIFIED' };
        }
        return { name: '', age: '', gender: 'NOT_SPECIFIED' };
      });
      setGuestData(initialGuests);
    }
  }, [isOpen, guestCount, user]);

  if (!isOpen) return null;

  const handleInputChange = (index, field, value) => {
    const updateGuests = [...guestData];
    updateGuests[index][field] = value;
    setGuestData(updateGuests);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(guestData);
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      
      {/* Modal Container */}
      <div className="relative w-full max-w-3xl bg-white rounded-[2rem] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-fade-in-up border border-slate-100">

        {/* Sticky Header */}
        <div className="px-8 py-6 border-b border-slate-100 bg-white z-10 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Guest Details</h2>
            <p className="text-slate-500 text-sm mt-1 font-medium">Please provide details for the {guestCount} guest(s) staying.</p>
          </div>
          <button 
            onClick={isClose} 
            className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors text-slate-500 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-8 overflow-y-auto space-y-6 bg-[#F9FAFB]">
          <form id="guest-form" onSubmit={handleSubmit} className="space-y-6">
            
            {guestData.map((guest, index) => (
              <div key={index} className="bg-white border border-slate-200 rounded-2xl p-6 relative overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                
                {/* Guest Header */}
                <div className="flex items-center gap-4 mb-6 pb-4 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      Guest {index + 1}
                      {index === 0 && (
                        <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                          Primary (You)
                        </span>
                      )}
                    </h3>
                  </div>
                </div>

                {/* Input Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  
                  {/* Name */}
                  <div className="md:col-span-6">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                    <input
                      type="text"
                      required
                      value={guest.name}
                      onChange={(e) => handleInputChange(index, 'name', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 font-medium"
                      placeholder="e.g. John Doe"
                    />
                  </div>

                  {/* DOB */}
                  <div className="md:col-span-3">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Date of Birth</label>
                    <div className="relative">
                      <input
                        type="date"
                        required
                        value={guest.age}
                        onChange={(e) => handleInputChange(index, 'age', e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 font-medium appearance-none"
                      />
                    </div>
                  </div>

                  {/* Gender */}
                  <div className="md:col-span-3">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Gender</label>
                    <select
                      value={guest.gender}
                      onChange={(e) => handleInputChange(index, 'gender', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 font-medium cursor-pointer"
                    >
                      <option value="NOT_SPECIFIED">Unspecified</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                    </select>
                  </div>
                  
                </div>
              </div>
            ))}
          </form>
        </div>

        {/* Sticky Footer */}
        <div className="px-8 py-5 border-t border-slate-100 bg-white flex justify-end gap-3 z-10">
          <button 
            type="button" 
            onClick={isClose} 
            className="px-6 py-3 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-colors text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="guest-form" // Connects this button to the form above
            disabled={loading}
            className="px-8 py-3 bg-[#0070F3] text-white font-semibold rounded-xl hover:bg-blue-600 disabled:opacity-70 transition-all shadow-md shadow-blue-500/20 flex items-center gap-2 text-sm"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              <>
                Continue to Payment
                <CreditCard className="w-4 h-4 ml-1" />
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}

export default GuestModal;