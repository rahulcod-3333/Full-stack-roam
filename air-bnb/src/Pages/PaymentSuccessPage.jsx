import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import money from '../assets/money.mp4';

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    // 1. Update the countdown every second
    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    // 2. Redirect to the home page after exactly 5 seconds
    const timeout = setTimeout(() => {
      navigate('/');
    }, 5000);

    // Cleanup timers when the component unmounts
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [navigate]);

  return (
    // We use h-screen and w-screen to ensure it covers the entire visible area
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-white px-4">
      
      {/* Render the Video */}
      <video 
        src={money} 
        autoPlay 
        loop 
        muted 
        playsInline 
        className="w-48 h-48 md:w-64 md:h-64 object-cover mb-6 rounded-full shadow-sm"
      />

      {/* Success Text */}
      <h1 className="text-3xl md:text-4xl font-extrabold text-green-600 mb-2">
        Congratulations!
      </h1>
      <p className="text-xl md:text-2xl font-bold text-slate-800 mb-8">
        Payment Done
      </p>

      {/* Redirect countdown */}
      <div className="flex items-center space-x-2 text-slate-500 font-medium">
        <svg className="w-5 h-5 animate-spin text-slate-400" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
        </svg>
        <p>Redirecting to home in <span className="font-bold text-slate-900">{countdown}</span> seconds...</p>
      </div>

    </div>
  );
}