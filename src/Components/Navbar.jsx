import React, { useState, useRef } from 'react';


const Navbar = () => {
  const navContainerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  const navMap = {
    Home: '#home',
    About: '#about',
    Experience: '#projects',
    Contact: '#contact',
  };

  return (
    <div ref={navContainerRef} className="fixed inset-x-0 top-4 z-50">
      <header className="mx-4 sm:mx-6">
        <nav className="flex items-center justify-between h-14 bg-black/50 backdrop-blur-md rounded-2xl px-4 border-none transition-all duration-500">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <span className="text-white font-zentry text-lg tracking-wide">Drishti-AR</span>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center ml-auto gap-6">
            {Object.entries(navMap).map(([label, href]) => (
              <a key={label} href={href} className="nav-hover-btn">
                {label}
              </a>
            ))}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-white p-2"
            aria-label="Toggle menu"
            onClick={() => setIsOpen((o) => !o)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
              <path fillRule="evenodd" d="M3.75 5.25a.75.75 0 01.75-.75h15a.75.75 0 010 1.5h-15a.75.75 0 01-.75-.75zm0 6.75a.75.75 0 01.75-.75h15a.75.75 0 010 1.5h-15a.75.75 0 01-.75-.75zm0 6.75a.75.75 0 01.75-.75h15a.75.75 0 010 1.5h-15a.75.75 0 01-.75-.75z" clipRule="evenodd" />
            </svg>
          </button>
        </nav>

        {/* Mobile dropdown */}
        {isOpen && (
          <div className="md:hidden mt-2 bg-black/70 backdrop-blur-md rounded-2xl p-2 overflow-hidden">
            {Object.entries(navMap).map(([label, href]) => (
              <a
                key={label}
                href={href}
                onClick={() => setIsOpen(false)}
                className="block px-4 py-3 text-white text-sm border-b border-white/10 last:border-b-0"
              >
                {label}
              </a>
            ))}
          </div>
        )}
      </header>
    </div>
  );
};

export default Navbar
