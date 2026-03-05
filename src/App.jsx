import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Hero from './Components/Hero'
import Navbar from './Components/Navbar'
import AR from './Components/AR';

import Marquee from './Components/Marquee'
import About from './Components/About'
import Experience_It from './Components/Experience_It'
import Contact from './Components/Contact'
import DataControls from './Components/DataControls'
import CachePreloader from './components/CachePreloader'
import { preloadCriticalVideos } from './utils/videoPreloader'
import { initModelCache } from './utils/modelCache'
const Home = () => {
  // Initialize offline systems on component mount
  useEffect(() => {
    const initOfflineSystems = async () => {
      try {
        // Initialize model cache for offline support
        await initModelCache();
        
        // Skip video preloading for now to ensure videos load when needed
        console.log('Model cache initialized successfully');
      } catch (error) {
        console.warn('Failed to initialize offline systems:', error);
      }
    };
    
    initOfflineSystems();
  }, []);

  return (
    <div className='w-full max-w-[100vw] overflow-x-hidden'>
         <Navbar />
      <Hero />
      <Marquee />
      <About />
     <Experience_It />
     <Contact />
     <DataControls />
    </div>
  )
};

const App = () => {
  return (
    <CachePreloader>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/AR" element={<AR />} />
        </Routes>
      </Router>
    </CachePreloader>
  );
};

export default App
