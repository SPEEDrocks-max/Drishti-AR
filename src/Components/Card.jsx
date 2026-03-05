import React, { useRef, useEffect, useState, useCallback } from 'react'
import Button from './Button';

const Card = React.memo(({src , title , description , isComingSoon , href, priority = false}) => {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [needsUserInteraction, setNeedsUserInteraction] = useState(false);
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  
  // Immediately load priority videos
  useEffect(() => {
    if (priority) {
      setShouldLoadVideo(true);
      setIsVisible(true);
    }
  }, [priority]);
  
  // Conservative intersection observer for low bandwidth
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            // Load video after a short delay to respect low bandwidth
            const delay = priority ? 100 : 300; // Reduced delay for all videos
            setTimeout(() => {
              setShouldLoadVideo(true);
            }, delay);
          }
        });
      },
      { threshold: 0.2 } // Load when 20% visible
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      if (containerRef.current) {
        observer.unobserve(containerRef.current);
      }
    };
  }, [priority]);

  // Fallback: ensure video loads after a reasonable time even if intersection observer doesn't trigger
  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      if (!shouldLoadVideo && src) {
        console.log('Fallback: Loading video after timeout:', src);
        setShouldLoadVideo(true);
        setIsVisible(true);
      }
    }, 2000); // 2 second fallback

    return () => clearTimeout(fallbackTimer);
  }, [shouldLoadVideo, src]);

  // Optimized video play function
  const playVideo = useCallback(async (video) => {
    if (!video) return;
    
    try {
      // Reset video to start
      video.currentTime = 0;
      
      // Attempt to play
      const playPromise = video.play();
      if (playPromise !== undefined) {
        await playPromise;
      }
    } catch (error) {
      // Handle autoplay prevention gracefully
      if (error.name === 'NotAllowedError') {
        console.log('Autoplay prevented - user interaction required');
        setNeedsUserInteraction(true);
      } else {
        console.warn('Video play error:', error);
        setVideoError(true);
      }
    }
  }, []);

  // Handle user click to play video
  const handleVideoClick = useCallback(async () => {
    if (videoRef.current && (needsUserInteraction || videoError)) {
      setNeedsUserInteraction(false);
      setVideoError(false);
      await playVideo(videoRef.current);
    }
  }, [needsUserInteraction, videoError, playVideo]);

  // Video event handling
  useEffect(() => {
    if (videoRef.current && shouldLoadVideo && src) {
      const video = videoRef.current;
      
      const handleLoadedData = () => {
        if (isVisible) {
          playVideo(video);
        }
      };
      
      const handleCanPlay = () => {
        if (isVisible) {
          playVideo(video);
        }
      };
      
      // Add event listeners
      video.addEventListener('loadeddata', handleLoadedData);
      video.addEventListener('canplay', handleCanPlay);
      
      // If video is already ready, try to play immediately
      if (video.readyState >= 2 && isVisible) {
        playVideo(video);
      }
      
      return () => {
        video.removeEventListener('loadeddata', handleLoadedData);
        video.removeEventListener('canplay', handleCanPlay);
      };
    }
  }, [shouldLoadVideo, src, isVisible, playVideo]);
  
  return (
    <div 
      ref={containerRef}
      className='relative w-full h-full min-h-[400px] overflow-hidden bg-gray-900' 
      id='experience'
    >
      {shouldLoadVideo && src ? (
        <div className='absolute left-0 top-0 w-full h-full' style={{ zIndex: 1 }}>
          <video
            ref={videoRef}
            src={src}
            loop
            muted
            playsInline
          preload='metadata'
            controls={false}
            disablePictureInPicture
            webkit-playsinline
            className='w-full h-full object-cover object-center'
            style={{ 
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
            onError={(e) => {
              console.warn('Video failed to load:', src, e);
              setVideoError(true);
            }}
            onLoadStart={() => {
              console.log('Video loading started:', src);
              setVideoError(false);
              setIsVideoLoading(true);
            }}
            onLoadedMetadata={() => {
              console.log('Video metadata loaded:', src);
            }}
            onCanPlay={() => {
              console.log('Video can play:', src);
              setIsVideoLoading(false);
            }}
          />
          
          {/* Loading indicator */}
          {isVideoLoading && (
            <div className='absolute inset-0 bg-black/10 flex items-center justify-center z-10'>
              <div className='bg-black/70 text-white px-4 py-2 rounded-lg flex items-center gap-2'>
                <div className='animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent'></div>
                <span className='text-sm'>Loading video...</span>
              </div>
            </div>
          )}
          
          {/* Click overlay for user interaction */}
          {(needsUserInteraction || videoError) && (
            <div 
              className='absolute inset-0 bg-black/20 flex items-center justify-center cursor-pointer z-10'
              onClick={handleVideoClick}
            >
              <div className='bg-black/70 text-white px-4 py-2 rounded-lg flex items-center gap-2'>
                <svg className='w-6 h-6' fill='currentColor' viewBox='0 0 20 20'>
                  <path d='M8 5v10l8-5z'/>
                </svg>
                <span className='text-sm'>
                  {videoError ? 'Retry Video' : 'Click to Play'}
                </span>
              </div>
            </div>
          )}
        </div>
      ) : isVisible && (
        <div className='absolute left-0 top-0 w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 animate-pulse' 
             style={{ zIndex: 1 }} />
      )}
      <div className='relative z-50 size-full flex flex-col justify-between p-5 text-blue-75'>
        <div>
          <h1 className='bento-title special-font'>{title}</h1>
          {description && <div className='mt-3 max-w-sm text-xs md:text-base '>{description}</div>}
        </div>
        {href && (
          <Button 
          href={href}
          title="View Model"
          containerClass="bg-white text-black font-special mt-5 self-start"
          />
        )}
        {isComingSoon && !href && (
          <div className='group z-10 relative w-fit cursor-not-allowed overflow-hidden px-7 rounded-full py-3 flex items-center justify-center gap-2 bg-gray-500 text-white font-special mt-5 self-start'> Coming Soon </div>
        )}
      </div>
    </div>
  )
});
export default Card
