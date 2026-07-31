import React, { useState, useEffect, useRef } from 'react';
import { Facebook, Instagram, Youtube, Dribbble } from 'lucide-react';
import person1 from '../assets/person1.jpg';
import person2 from '../assets/person2.jpg';
import person3 from '../assets/person3.jpg';

const testimonials = [
  {
    id: 1,
    name: "Diana Johnston",
    role: "Project Manager ABCD",
    image: `${person1}`,
    text: "The platform made it so easy to organize our corporate retreat. The interface is intuitive, and the property exceeded our expectations in every way. Highly recommended for business travel!"
  },
  {
    id: 2,
    name: "Edward Alexander",
    role: "CEO AI School",
    image: `${person2}`,
    text: "From start to finish, the entire experience was incredibly smooth. The booking process was simple, fast, and very user friendly. When I arrived at the hotel, everything matched perfectly with the description and photos provided. The room was clean, comfortable, and well maintained. I truly felt confident using this platform and will definitely recommend it to others."
  },
  {
    id: 3,
    name: "Lauren Contreras",
    role: "COO Stack Agent",
    image: `${person3}`,
    text: "I travel frequently for work, and this is by far the most seamless booking experience I've had. The attention to detail and customer support are unmatched. It is my go-to for all future trips."
  }
];

export default function Footer() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const sectionRef = useRef(null);

  // Automatically change the active testimonial based on scroll position
  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;
      
      const rect = sectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      
      // Calculate how much of the section is visible in the viewport (0.0 to 1.0)
      const scrollProgress = (windowHeight - rect.top) / (windowHeight + rect.height);

      // Divide the scroll progress into 3 segments to trigger the avatar changes
      if (scrollProgress > 0.1 && scrollProgress < 0.30) {
        setActiveTestimonial(0);
      } else if (scrollProgress >= 0.30 && scrollProgress < 0.45) {
        setActiveTestimonial(1);
      } else if (scrollProgress >= 0.45) {
        setActiveTestimonial(2);
      }
    };

    window.addEventListener('scroll', handleScroll);
    // Call it once on mount just in case they load halfway down the page
    handleScroll(); 
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <footer className="w-full flex flex-col font-sans">
      
      {/* --- 1. TESTIMONIALS SECTION --- */}
      <section ref={sectionRef} className="w-full bg-[#09b2fa] py-24 px-6 md:px-12 lg:px-24 overflow-hidden relative">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white text-center md:text-left mb-16 tracking-tight">
            Testimonials
          </h2>

          <div className="flex flex-col md:flex-row items-center md:items-start gap-12 lg:gap-24 relative min-h-[350px]">
            
            {/* Left Column: Curved Avatar Arc */}
            <div className="relative flex flex-col items-start justify-between h-[300px] w-full md:w-1/3 shrink-0 pl-4 md:pl-16">
              
              {/* Custom SVG Curved Line (The Arc) */}
              <svg 
                className="absolute left-6 md:left-8 top-6 bottom-6 h-[250px] w-[80px] hidden md:block" 
                preserveAspectRatio="none" 
                viewBox="0 0 100 100"
              >
                <path 
                  d="M 100,0 Q -20,50 100,100" 
                  fill="none" 
                  stroke="rgba(255,255,255,0.3)" 
                  strokeWidth="1.5" 
                />
              </svg>

              {testimonials.map((testimonial, index) => {
                const isActive = activeTestimonial === index;
                
                // Position logic: Top (0) and Bottom (2) are pushed right, Middle (1) is pulled left
                let translateClass = "";
                if (index === 0) translateClass = "md:translate-x-12 translate-y-2";
                if (index === 1) translateClass = "md:-translate-x-4";
                if (index === 2) translateClass = "md:translate-x-12 -translate-y-2";

                return (
                  <button
                    key={testimonial.id}
                    onClick={() => setActiveTestimonial(index)} // Fallback for manual clicking
                    className={`flex items-center gap-4 transition-all duration-700 ease-out z-10 ${translateClass} ${isActive ? 'opacity-100 scale-110' : 'opacity-40 hover:opacity-75 scale-95'}`}
                  >
                    <div className={`rounded-full overflow-hidden border-2 transition-colors duration-500 shrink-0 ${isActive ? 'border-orange-400 shadow-[0_0_15px_rgba(251,146,60,0.4)] w-14 h-14' : 'border-transparent w-12 h-12'}`}>
                      <img src={testimonial.image} alt={testimonial.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="text-left hidden sm:block">
                      <h4 className={`font-semibold text-sm transition-colors ${isActive ? 'text-white' : 'text-slate-300'}`}>
                        {testimonial.name}
                      </h4>
                      <p className={`text-xs ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                        {testimonial.role}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Column: Testimonial Text */}
            <div className="w-full md:w-2/3 flex items-center h-[300px]">
              <div 
                key={activeTestimonial} // The key forces React to re-trigger the animation when it changes
                className="animate-fade-in-up"
              >
                <p className="text-white/90 text-lg md:text-xl lg:text-2xl leading-relaxed font-light">
                  "{testimonials[activeTestimonial].text}"
                </p>
              </div>
            </div>
            
          </div>
        </div>
      </section>

      <section className="w-full bg-white border-t border-slate-100 py-12 px-6 md:px-12">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          
          {/* Logo & Copyright */}
          <div className="flex flex-col items-center md:items-start gap-2">
            <span className="text-2xl font-bold text-[#113d30] tracking-tight">Roam*</span>
            <p className="text-slate-500 text-sm">© {new Date().getFullYear()} Roam Inc. All rights reserved.</p>
          </div>

          {/* Nav Links */}
          <nav className="flex flex-wrap justify-center gap-6 text-sm font-medium text-slate-600">
            <a href="/" className="hover:text-[#113d30] transition-colors">Home</a>
            <a href="#" className="hover:text-[#113d30] transition-colors">Properties</a>
            <a href="#" className="hover:text-[#113d30] transition-colors">About Us</a>
            <a href="#" className="hover:text-[#113d30] transition-colors">Contact</a>
            <a href="#" className="hover:text-[#113d30] transition-colors">Privacy Policy</a>
          </nav>

          {/* Social Icons */}
          <div className="flex items-center gap-4">
            <a href="#" className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-500 hover:bg-[#113d30] hover:text-white transition-all">
              <Facebook className="w-4 h-4" />
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-500 hover:bg-[#113d30] hover:text-white transition-all">
              <Instagram className="w-4 h-4" />
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-500 hover:bg-[#113d30] hover:text-white transition-all">
              <Youtube className="w-4 h-4" />
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-500 hover:bg-[#113d30] hover:text-white transition-all">
              <Dribbble className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>
      
    </footer>
  );
}