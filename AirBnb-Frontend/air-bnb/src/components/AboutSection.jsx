import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import villaExterior from '../assets/villa exterior.jpg';
import oceanView from '../assets/OCean view.jpg';
import modernArchitecture from '../assets/modern architecture.jpg';
import poolside from '../assets/poolSide.jpg';
import mountainResort from '../assets/Mountain resort.jpg';
import luxuriousRoom from '../assets/gran hotel.jpg';

gsap.registerPlugin(ScrollTrigger);

export default function AboutSection() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
  let ctx = gsap.context(() => {
    // 1. Set the Initial Hidden/Clustered States
    gsap.set(".about-text", { opacity: 0, y: 50 });
    gsap.set(".grid-image", { opacity: 0 });
    
    const xOffset = 120;
    const yOffset = 120;
    
    gsap.set(".img-1", { x: xOffset, y: yOffset });
    gsap.set(".img-2", { x: 0, y: yOffset });
    gsap.set(".img-3", { x: -xOffset, y: yOffset });
    gsap.set(".img-4", { x: xOffset, y: -yOffset });
    gsap.set(".img-5", { x: 0, y: -yOffset });
    gsap.set(".img-6", { x: -xOffset, y: -yOffset });

    // 2. Combined Trigger: Animate everything once on entry
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ".image-grid",
        start: "top 80%", // Triggers when grid top comes into view
        // "play none none none" means: Play on enter, do nothing on leave, do nothing on enter back, do nothing on leave back
        toggleActions: "play none none none" 
      }
    });

    // Fade the whole grid in
    tl.to(".grid-image", { opacity: 1, duration: 0.6, ease: "power2.out" }, 0);

    // Animate text up and in
    tl.to(".about-text", { opacity: 1, y: 0, ease: "power2.out", duration: 0.8 }, 0.2);
    
    // Smoothly expand images outward to their natural positions permanently
    tl.to([".img-1", ".img-2", ".img-3", ".img-4", ".img-5", ".img-6"], { 
      x: 0, 
      y: 0, 
      ease: "power3.out", 
      duration: 1.2,
      stagger: 0.05 // Adds a fluid wave effect to the expansion
    }, 0.2);

  }, sectionRef);

  return () => ctx.revert(); // Safely cleans up on component destruction
}, []);

  return (
    <section ref={sectionRef} className="py-24 md:py-32 bg-white overflow-hidden">
      <div className="max-w-5xl mx-auto px-6">
        
        {/* Header Text */}
        <div className="about-text text-center mb-16 flex flex-col items-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 mb-4">
            About Us
          </p>
          <h2 className="text-4xl md:text-5xl font-medium text-slate-900 mb-6 tracking-tight">
            Welcome to Roam*
          </h2>
          <p className="text-slate-500 text-sm md:text-base leading-relaxed max-w-2xl">
            From luxurious suites to personalized experiences, Roam* hotel is designed to make 
            every guest feel at home. Discover the perfect blend of nature, elegance, and warmth.
          </p>
        </div>

        {/* Animated Grid */}
        <div className="image-grid grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 relative z-10">
          <div className="grid-image img-1 aspect-[4/3] rounded-2xl overflow-hidden">
            <img src={villaExterior} alt="Villa exterior" className="w-full h-full object-cover" />
          </div>
          
          <div className="grid-image img-2 aspect-[4/3] rounded-2xl overflow-hidden">
            <img src={oceanView} alt="Ocean view" className="w-full h-full object-cover" />
          </div>
          
          <div className="grid-image img-3 aspect-[4/3] rounded-2xl overflow-hidden">
            <img src={modernArchitecture} alt="Modern architecture" className="w-full h-full object-cover" />
          </div>
          
          <div className="grid-image img-4 aspect-[4/3] rounded-2xl overflow-hidden">
            <img src={poolside} alt="Poolside" className="w-full h-full object-cover" />
          </div>
          
          <div className="grid-image img-5 aspect-[4/3] rounded-2xl overflow-hidden">
            <img src={mountainResort} alt="Mountain resort" className="w-full h-full object-cover" />
          </div>
          
          <div className="grid-image img-6 aspect-[4/3] rounded-2xl overflow-hidden">
            <img src={luxuriousRoom} alt="Luxurious room" className="w-full h-full object-cover" />
          </div>
        </div>

      </div>
    </section>
  );
}