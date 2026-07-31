import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Navbar from './Navbar/Navbar';
import PageSkeleton from './components/PageSkeleton'; // <-- Using Skeleton instead of LoadingPage

// 1. LAZY LOADING COMPONENTS (Code-Splitting)
const Home = lazy(() => import('./Pages/Home'));
const PropertyDetails = lazy(() => import('./Pages/PropertyDetails'));
const PaymentSuccess = lazy(() => import('./Pages/PaymentSuccessPage'));
const MyBookings = lazy(() => import('./Pages/MyBookings'));
const SearchResults = lazy(() => import('./Pages/SearchResults'));
const Favourites = lazy(() => import('./Pages/Favourites'));
const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));
const AdminCreatePage = lazy(() => import('./admin/AdminCreatePage'));

// 2. TANSTACK QUERY CLIENT SETUP
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // Cache data fresh for 5 minutes
      gcTime: 1000 * 60 * 15,   // Keep unused data in cache memory for 15 minutes
      refetchOnWindowFocus: false, 
      retry: 1,                  
    },
  },
});

const AppContent = () => {
  const location = useLocation();
  const hideNavbar = location.pathname === '/payment/success';

  return (
    <>
      {!hideNavbar && <Navbar />}

      {/* Suspense now uses the PageSkeleton to prevent white screen flashes */}
      <Suspense fallback={<div className="pt-24"><PageSkeleton /></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/property/:id" element={<PropertyDetails />} />
          <Route path="/payment/success" element={<PaymentSuccess />} />
          <Route path="/profile" element={<MyBookings />} />
          <Route path="/searchbar" element={<SearchResults />} />
          <Route path="/favourites" element={<Favourites />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/create" element={<AdminCreatePage />} />
        </Routes>
      </Suspense>
    </>
  );
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </QueryClientProvider>
  );
}