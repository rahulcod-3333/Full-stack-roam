import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import PropertyCard from '../PropertyCard/PropertyCard';

gsap.registerPlugin(ScrollTrigger);

export default function PropertySection({ title, subtitle, properties, loading, favorites }) {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    if (loading || !properties || properties.length === 0) return;

    let ctx = gsap.context(() => {
      
      // 1. Animate the Header Text (slides in smoothly from the left)
      gsap.fromTo(
        ".properties-header",
        { opacity: 0, x: -30 },
        {
          opacity: 1,
          x: 0,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 85%", 
          }
        }
      );

      // 2. Animate the Cards (Staggered fade & slide up)
      gsap.fromTo(
        ".property-card-wrapper",
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.15, // This is the magic number! It delays each card by 0.15s
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".properties-grid",
            start: "top 85%", 
            toggleActions: "play none none none",
            once:true
          }
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [loading, properties]); // Re-run the effect if the properties data changes

  return (
    <section ref={sectionRef} className="py-24 bg-slate-50 border-t border-slate-100 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        
        {/* Section Header */}
        <div className="properties-header mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 mb-3">
            {subtitle || "Special Offers"}
          </p>
          <h2 className="text-3xl md:text-4xl font-medium text-slate-900 tracking-tight">
            {title || "Limited-Time Offers You Can't Miss!"}
          </h2>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-slate-300 border-t-slate-800 rounded-full animate-spin"></div>
          </div>
        ) : properties.length === 0 ? (
          /* Empty State */
          <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
            <p className="text-slate-500 font-medium">
              No properties available right now. Try adjusting your search.
            </p>
          </div>
        ) : (
          /* Animated Grid */
          <div className="properties-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {properties.map((property) => (
              <div key={property.id} className="property-card-wrapper">
                <PropertyCard
                  price={property.price_per_night} 
                  property={property}
                  isFavorite={favorites?.has(property.id)}
                  compact={true}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}