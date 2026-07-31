import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { User, Heart, X, LogOut, ShieldCheck, Plus } from "lucide-react";
import AuthModal from "../AuthModal/AuthModal";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/AuthSlice";
import ProfileSidebar from "../components/Sidebar";
import { useQueryClient } from "@tanstack/react-query"; // <-- Added for prefetching
import API from "../api"; // <-- Added to make the API call

export default function Navbar() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSidebarIsOpen, setSideBarOpen] = useState(false);
  
  const dispatch = useDispatch();
  const location = useLocation();
  const queryClient = useQueryClient(); // <-- Initialize QueryClient
  
  const user = useSelector((state) => state.auth.user);
  const token = useSelector((state) => state.auth.token);
  
  const isHomePage = location.pathname === "/";
  const isAnimatedNavbar = isHomePage;
  const showScrolledStyle = !isAnimatedNavbar || isScrolled;

  const hasHotelManagerAccess = (() => {
    if (!token) return false;
    try {
      const payload = token.split(".")[1];
      const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
      const parsed = JSON.parse(window.atob(normalized));
      return String(parsed?.roles ?? "").includes("HOTEL_MANAGER");
    } catch (error) {
      console.error("Unable to decode token roles", error);
      return false;
    }
  })();

  useEffect(() => {
    if (!isAnimatedNavbar) {
      setIsScrolled(true);
      return undefined;
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isAnimatedNavbar]);

  const handleLogout = () => {
    dispatch(logout());
    setMobileMenuOpen(false);
    setSideBarOpen(false);
  };

  const openAuth = (mode) => {
    setAuthMode(mode);
    setShowAuthModal(true);
    setMobileMenuOpen(false);
  };

  // --- PREFETCH LOGIC ---
  const prefetchFavorites = () => {
    if (user) {
      queryClient.prefetchQuery({
        queryKey: ['favorites'],
        queryFn: async () => {
          const res = await API.get('/favourites');
          return res.data;
        },
        staleTime: 1000 * 60 * 2, // Keeps the prefetched data fresh for 2 mins
      });
    }
  };

  const headerClasses = showScrolledStyle
    ? "bg-white border-b border-slate-200 shadow-sm py-4 text-slate-900"
    : "bg-transparent border-b border-white/20 py-6 text-white";

  const headerAnimationClasses = isAnimatedNavbar
    ? "transition-all duration-300 ease-in-out"
    : "";

  const navItemClasses = showScrolledStyle
    ? "relative text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors flex items-center gap-2 after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-full after:h-[2px] after:bg-slate-900 after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 after:origin-left"
    : "relative text-sm font-medium text-white/90 hover:text-white transition-colors flex items-center gap-2 after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-full after:h-[2px] after:bg-white after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 after:origin-left";

  const mobileButtonClasses = showScrolledStyle
    ? "text-slate-800 hover:bg-slate-100"
    : "text-white hover:bg-white/20";

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 ${headerAnimationClasses} ${headerClasses}`}
      >
        <div className="w-full px-6 md:px-12">
          <div className="flex items-center justify-between">
            
            {/* BRANDING */}
            <Link to="/" className="flex items-center group">
              <span className="text-2xl md:text-3xl font-medium tracking-tight">
                Roam*
              </span>
            </Link>

            {/* DESKTOP NAVIGATION */}
            <nav className="hidden md:flex items-center space-x-6 lg:space-x-8">
              {user ? (
                <>
                  {hasHotelManagerAccess && (
                    <Link to="/admin" className={navItemClasses}>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Admin</span>
                    </Link>
                  )}

                  <Link 
                    to="/favourites" 
                    className={navItemClasses}
                    onMouseEnter={prefetchFavorites} // <-- Trigger prefetch on hover
                  >
                    <Heart className="w-4 h-4" />
                    <span>Favorites</span>
                  </Link>

                  <button onClick={() => setSideBarOpen(true)} className={navItemClasses}>
                    <User className="w-4 h-4" />
                    <span>{user.name}</span>
                  </button>

                  <button onClick={handleLogout} className={navItemClasses}>
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => openAuth("register")} className={navItemClasses}>
                    Sign up
                  </button>

                  <button onClick={() => openAuth("login")} className={navItemClasses}>
                    Log In
                  </button>
                </>
              )}
            </nav>

            {/* MOBILE MENU BUTTON (+ changes to X) */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden p-2 rounded-xl transition-all duration-300 transform ${mobileMenuOpen ? 'rotate-90' : 'hover:scale-110'} ${mobileButtonClasses}`}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 stroke-[1.5]" />
              ) : (
                <Plus className="w-7 h-7 stroke-[1.5]" />
              )}
            </button>
          </div>

          {/* MOBILE DROPDOWN */}
          {mobileMenuOpen && (
            <div className={`md:hidden mt-4 space-y-3 bg-white rounded-2xl shadow-xl p-4 border border-slate-100 ${isAnimatedNavbar ? "animate-fade-in" : ""}`}>
              {user ? (
                <>
                  {hasHotelManagerAccess && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-blue-300 text-slate-700 transition"
                    >
                      <ShieldCheck className="w-5 h-5" />
                      <span>Admin</span>
                    </Link>
                  )}

                  <Link
                    to="/favourites"
                    onClick={() => setMobileMenuOpen(false)}
                    onMouseEnter={prefetchFavorites} // <-- Trigger prefetch on hover (mobile)
                    className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-blue-300 text-slate-700 transition"
                  >
                    <Heart className="w-5 h-5" />
                    <span>Favorites</span>
                  </Link>

                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setSideBarOpen(true);
                    }}
                    className="w-full text-left flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-blue-300 text-slate-700 transition"
                  >
                    <User className="w-5 h-5" />
                    <span>Profile</span>
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full text-left flex items-center space-x-3 px-4 py-3 rounded-xl bg-slate-50 hover:bg-blue-300 text-slate-700 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => openAuth("login")}
                    className="w-full text-left px-4 py-3 rounded-xl hover:bg-slate-50 text-slate-700 transition font-medium"
                  >
                    Log In
                  </button>

                  <button
                    onClick={() => openAuth("register")}
                    className="w-full text-left px-4 py-3 rounded-xl bg-slate-900 text-white transition hover:bg-slate-800 font-medium"
                  >
                    Sign up
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {showAuthModal && (
        <AuthModal
          mode={authMode}
          onClose={() => setShowAuthModal(false)}
          onSwitchMode={(mode) => setAuthMode(mode)}
        />
      )}

      <ProfileSidebar
        isOpen={isSidebarIsOpen}
        onClose={() => setSideBarOpen(false)}
      />
    </>
  );
}