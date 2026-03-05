import React, { useRef, useState, useEffect } from 'react'
import { motion } from "framer-motion"

const Hero = React.memo(() => {
  const [videoLoaded, setVideoLoaded] = useState(false);

  return (
    <div className='relative h-dvh w-full max-w-[100vw] overflow-x-hidden' id='home'>
        <div id='video-frame' className='relative z-10 h-dvh w-full max-w-[100vw] overflow-hidden rounded-lg bg-blue-100'>
          
                
                    <video 
                        src="/videos/hero-1.mp4"
                        loop
                        muted
                        autoPlay
                        preload='metadata'
                        id='current-video'
                        playsInline
                        className="absolute left-0 top-0 size-full object-cover object-center"
                        onLoadedData={() => setVideoLoaded(true)}
                        onError={() => console.warn('Hero video failed to load')}
                        style={{ willChange: 'auto' }}
                    />
                
            </div>
           
            <motion.h2  
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className='special-font hero-heading absolute bottom-5 !text-blue-100 right-5 z-40 tracking-wide'
            >
                ODISHA
            </motion.h2>
            <div className='absolute size-full left-0 top-0 z-40'>
                <div className='px-4 mt-20 sm:px-10'>
                    <motion.h5  
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.2, ease: "easeOut" }}
                        className='special-font hero-heading tracking-wide !text-blue-100 text'
                    >
                        IMMERSIVE
                    </motion.h5>
                    <motion.p  
                        className="mb-5 font-general max-w-25 text-blue-100 text-2xl mt-8"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                    >
                        Experience Odisha's heritage in AR — anytime, anywhere.
                    </motion.p>
                </div>
            </div>
        </div>
    
  )
});

export default Hero
