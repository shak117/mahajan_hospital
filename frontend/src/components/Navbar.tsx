import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, PhoneCall, ChevronRight, MessageCircle, Instagram, Calendar } from 'lucide-react';
import { HOSPITAL_INFO } from '../config/hospitalData';

interface NavbarProps {
  forceDarkText?: boolean;
}

export const Navbar: React.FC<NavbarProps> = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Close mobile menu on page navigation
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'About Us', path: '/about' },
    { label: 'Departments', path: '/departments' },
    { label: 'Facilities', path: '/facilities' },
    { label: 'Our Directors', path: '/directors' },
    { label: 'Contact', path: '/contact' },
  ];

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-50 border-t-[3.5px] border-t-[#6E2694] border-b border-b-[#008EDB]/30 shadow-[0_2px_16px_rgba(0,142,219,0.10)] backdrop-blur-md transition-all duration-300 overflow-hidden"
        style={{
          background:
            'linear-gradient(95deg, rgba(235,245,254,0.98) 0%, rgba(255,255,255,0.98) 24%, rgba(255,255,255,0.98) 74%, rgba(232,245,254,0.98) 100%)',
        }}
      >
        {/* Subtle medical-tech SVG waves, fine line textures & right-side hexagonal outlines */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          viewBox="0 0 1440 96"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="navWaveLeftGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8CCDF5" stopOpacity="0.45" />
              <stop offset="32%" stopColor="#C9EAF7" stopOpacity="0.14" />
              <stop offset="68%" stopColor="#C9EAF7" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#75349A" stopOpacity="0.14" />
            </linearGradient>
            <linearGradient id="navWaveEdge" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#008EDB" stopOpacity="0.35" />
              <stop offset="30%" stopColor="#008EDB" stopOpacity="0.12" />
              <stop offset="70%" stopColor="#008EDB" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#008EDB" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          {/* Subtle flowing blue wave patterns framing left & right */}
          <path
            d="M0,36 C120,76 260,82 460,54 C690,22 960,88 1240,56 C1330,46 1395,28 1440,18 L1440,96 L0,96 Z"
            fill="url(#navWaveLeftGrad)"
          />
          <path
            d="M0,48 C150,82 320,84 540,58 C780,30 1040,86 1280,48 C1355,36 1405,22 1440,14"
            stroke="url(#navWaveEdge)"
            strokeWidth="1.25"
          />
          <path
            d="M0,74 C240,52 540,92 890,62 C1150,40 1320,68 1440,44"
            stroke="#008EDB"
            strokeOpacity="0.16"
            strokeWidth="0.9"
          />
          {/* Fine medical technology line textures */}
          <line x1="0" y1="20" x2="1440" y2="20" stroke="#008EDB" strokeOpacity="0.06" strokeWidth="0.6" />
          <line x1="720" y1="10" x2="1420" y2="10" stroke="#008EDB" strokeOpacity="0.1" strokeWidth="0.6" strokeDasharray="3 6" />
          {/* Subtle hexagonal outlines on the right side */}
          <g stroke="#008EDB" strokeOpacity="0.24" strokeWidth="1">
            <polygon points="1296,8 1312,17 1312,35 1296,44 1280,35 1280,17" />
            <polygon points="1328,26 1344,35 1344,53 1328,62 1312,53 1312,35" />
            <polygon points="1360,8 1376,17 1376,35 1360,44 1344,35 1344,17" />
            <polygon points="1392,26 1408,35 1408,53 1392,62 1376,53 1376,35" />
            <polygon points="1424,8 1440,17 1440,35 1424,44 1408,35 1408,17" />
            <polygon points="1360,44 1376,53 1376,71 1360,80 1344,71 1344,53" />
            <polygon points="1424,44 1440,53 1440,71 1424,80 1408,71 1408,53" />
          </g>
        </svg>

        {/* Navbar Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 sm:h-22 md:h-24">
            {/* Logo: Consistent canonical hospital logo asset */}
            <Link
              to="/"
              className="flex items-center shrink-0 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#75349A] rounded-xl"
            >
              <img
                src={HOSPITAL_INFO.branding.logoUrl}
                alt={HOSPITAL_INFO.branding.logoAlt}
                className="h-14 sm:h-16 md:h-20 w-auto object-contain transition-transform duration-300 hover:scale-[1.01]"
              />
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path || (link.path === '/departments' && location.pathname.startsWith('/departments/'));
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`relative whitespace-nowrap px-3 py-2 text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? 'text-[#75349A] font-bold'
                        : 'text-[#061F38] hover:text-[#75349A]'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-7 h-0.5 bg-[#75349A] rounded-full" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Buttons */}
            <div className="hidden sm:flex items-center gap-2.5 shrink-0">
              {HOSPITAL_INFO.contact.instagramUrl && (
                <a
                  href={HOSPITAL_INFO.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Mahajan Multispecialist Hospital on Instagram"
                  title="Mahajan Hospital on Instagram"
                  className="hidden xl:inline-flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 bg-white text-[#061F38] hover:text-[#75349A] hover:border-[#75349A]/40 transition-colors shrink-0"
                >
                  <Instagram className="w-4 h-4" aria-hidden="true" />
                </a>
              )}

              <span className="hidden xl:block h-5 w-px bg-slate-200" aria-hidden="true" />

              {/* 24/7 Emergency Indicator Pill */}
              <a
                href={`tel:${HOSPITAL_INFO.contact.emergencyPhoneClean}`}
                className="hidden xl:flex items-center gap-2 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#061F38] bg-white hover:border-[#75349A]/40 border border-slate-200 transition-colors"
                title="24/7 Emergency Casualty"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#542078] shrink-0" aria-hidden="true" />
                <span className="tracking-wide">24/7: 02162 232299</span>
              </a>

              {/* Book Appointment Button */}
              <Link
                to="/contact#appointment-enquiry"
                className="inline-flex items-center gap-2 whitespace-nowrap px-5 py-2.5 rounded-full bg-[#542078] hover:bg-[#75349A] text-white text-xs sm:text-sm font-semibold shadow-sm hover:shadow transition-all duration-200 active:scale-95"
              >
                <Calendar className="w-4 h-4 text-white/90 shrink-0" aria-hidden="true" />
                <span>Book an Appointment</span>
              </Link>
            </div>

            {/* Mobile Hamburger & Call Button */}
            <div className="flex lg:hidden items-center gap-2">
              <Link
                to="/contact#appointment-enquiry"
                className="p-2 rounded-full text-white bg-[#4C2A75] hover:bg-[#3D1F5F] shadow-sm"
                aria-label="Book an Appointment"
              >
                <MessageCircle className="w-4 h-4" />
              </Link>

              <a
                href={`tel:${HOSPITAL_INFO.contact.emergencyPhoneClean}`}
                className="p-2 rounded-full text-red-600 bg-red-50 border border-red-200"
                aria-label="Call Emergency"
              >
                <PhoneCall className="w-4 h-4" />
              </a>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle navigation menu"
                className="p-2 rounded-lg text-hospital-navy hover:bg-slate-100/80 transition-colors"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden bg-hospital-navy/60 backdrop-blur-md transition-opacity">
          <div className="fixed inset-y-0 right-0 w-full max-w-xs bg-white shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <img
                  src={HOSPITAL_INFO.branding.logoUrl}
                  alt={HOSPITAL_INFO.branding.logoAlt}
                  className="h-12 w-auto object-contain"
                />
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-gray-500 hover:text-gray-900 rounded-lg"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 flex flex-col space-y-1">
                {navLinks.map((link) => {
                  const isActive = location.pathname === link.path;
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#4C2A75] text-white'
                          : 'text-hospital-charcoal hover:bg-slate-50'
                      }`}
                    >
                      <span>{link.label}</span>
                      <ChevronRight className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100 space-y-3">
              <Link
                to="/contact#appointment-enquiry"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 px-4 rounded-xl text-center bg-[#4C2A75] text-white font-semibold text-sm hover:bg-[#3D1F5F] shadow-sm flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Book an Appointment</span>
              </Link>

              <a
                href={`tel:${HOSPITAL_INFO.contact.emergencyPhoneClean}`}
                className="block w-full py-2.5 px-4 rounded-xl text-center bg-red-50 text-red-700 border border-red-200 font-semibold text-xs flex items-center justify-center gap-2"
              >
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                Emergency Hotline: 02162 232299
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
