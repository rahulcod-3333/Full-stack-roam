import React from "react"
import gsap from "gsap";
import { Search, Plus } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { SplitText } from "gsap/all";
import heropic from "../../assets/heropic.jpg";

export default function Hero() {
  const containerRef = useRef(null);
  const titleRef = useRef(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(SplitText);
    let ctx = gsap.context(() => {
      const split = SplitText.create(titleRef.current, {
        type: "words,lines",
        mask: "words" 
      });  
      
      // Lock individual words below the mask line initially
      gsap.set(split.words, { yPercent: 100 });

      const tl = gsap.timeline();

      // 1. Image scales up and fades in
      tl.fromTo(
        '.hero-bg-container',
        { scale: 0.85, opacity: 0},
        { scale: 1, opacity: 1, duration: 1, ease: 'power3.inOut' }
      )
      // 2. Top Navigation fades in
      .fromTo(
        '.hero-nav',
        { y: -20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' },
        "-=0.6"
      )
      // 3. Subtext and Pills fade in
      .fromTo(
        '.hero-subtext',
        { y: -20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' },
        "-=0.6"
      )
      // 4. Main Bottom Title word-by-word reveal
      .to(
        split.words, 
        { 
          yPercent: 0, 
          duration: 0.8, // Reduced from 2s to make text pop responsively
          ease: 'power2.out',
          stagger: 0.12 // Reduced from 0.9s for a smoother reading sequence
        },
        "-=0.4"
      );

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="relative w-full h-screen bg-white overflow-hidden font-sans">
      
      {/* Background Image Container */}
      <div className="hero-bg-container relative w-full h-full overflow-hidden">
        <img 
          src={heropic}
          alt="Modern Home Interior" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60"></div>

        {/* Content Overlay */}
        <div className="absolute inset-0 flex flex-col justify-between p-6 md:p-12 text-white z-10">
          
          {/* Top Wrapper Layer */}
          <div className="w-full flex flex-col gap-4 mt-8 ">

            {/* FIX 2: Subtext Layout Row without conflicting margins */}
            <div className="hero-subtext w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pt-2 md:pt-6">
              <p className="text-sm md:text-base leading-snug max-w-[200px] text-white/90">
                let's make your stay <br /> unforgettable!
              </p>
              
              <div className="flex flex-wrap gap-3">
                {['Wellness', 'Offers', 'Dining'].map((pill) => (
                  <button 
                    key={pill}
                    className="px-5 py-2 rounded-full border border-white/50 text-sm hover:bg-white/10 backdrop-blur-sm transition-colors"
                  >
                    {pill}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Bottom Section */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 w-full">
            
            {/* FIX 3: Added ref={titleRef} to connect SplitText array directly */}
            <h2 ref={titleRef} className="text-2xl md:text-3xl lg:text-4xl font-light leading-[1.1] max-w-3xl tracking-wide">
              Not just a hotel, but a <br className="hidden md:block" /> place that feels like home
            </h2>
    
          </div>
        </div>
      </div>
    </div>
  );
}
