import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import API from '../api';
import Hero from '../components/HeroComponent/Hero';
import AboutSection from '../components/AboutSection';
import PropertySection from '../components/PropertySection';
import SearchBar from '../Search/SearchBar';
import Footer from '../components/Footer';

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const [searchLocation, setSearchLocation] = useState('');
  const [favorites, setFavorites] = useState(new Set());
  const [sectionTitle, setSectionTitle] = useState("Handpicked Stays Just For You");
  const [sectionSubtitle, setSectionSubtitle] = useState("Signature Collection");

  // Format the data coming from your backend
  const mapHotelData = (hotel) => ({
    id: hotel.id,
    title: hotel.name,
    location: hotel.city,
    images: hotel.photos && hotel.photos.length > 0
      ? [hotel.photos[0]]
      : ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2070"],
    price_per_night: hotel.rooms && hotel.rooms.length > 0
      ? hotel.rooms[0].basePrice
      : "unavailable",
    rooms: hotel.rooms,
  });

  // TANSTACK QUERY: Fetches and caches properties automatically
  const { data: properties = [], isLoading } = useQuery({
    queryKey: ['properties', searchLocation],
    queryFn: async () => {
      if (!searchLocation || searchLocation.trim() === '') {
        const response = await API.get('/hotels/all');
        return response.data.map(mapHotelData);
      } else {
        const response = await API.get(`/hotels/searchbar?city=${searchLocation}`);
        return response.data.map(mapHotelData);
      }
    },
    // Prevent refetching on window focus to avoid unnecessary layout shifts during search
    refetchOnWindowFocus: false, 
  });

  // Run a search when the user clicks the orange Search button
  const executeSearch = (location, guests) => {
    setSearchLocation(location);

    if (location && location.trim() !== '') {
      setSectionTitle(`Search Results for "${location}"`);
      setSectionSubtitle("Explore Your Options");
      
      // Smoothly scroll down after state updates
      setTimeout(() => {
        document.getElementById('properties-view')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } else {
      setSectionTitle("Handpicked Stays Just For You");
      setSectionSubtitle("Signature Collection");
    }
  };

  return (
    <div>
      <Hero/>
      <AboutSection/>
      <div className="relative -mt-8 md:-mt-10 mb-12">
        <SearchBar onSearch={executeSearch} />
      </div>
      
      <div id="properties-view">
        <PropertySection 
          title={sectionTitle}
          subtitle={sectionSubtitle}
          properties={properties} 
          loading={isLoading} 
          favorites={favorites} 
        />
      </div>
      
      <Footer/>
    </div>
  );
}