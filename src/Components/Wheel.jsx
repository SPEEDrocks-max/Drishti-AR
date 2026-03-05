import React, { useState, useEffect, useRef } from 'react'
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { Suspense } from 'react';
import { getCachedModelUrl, cacheModelFile, cacheModelMetadata } from '../utils/modelCache';

function KonarkModel({ modelUrl }) {
  const { scene } = useGLTF(modelUrl); 
  return <primitive object={scene} scale={0.5} dispose={null} />;
}

// Model metadata for offline caching
const KONARK_MODEL_METADATA = {
  id: 'konark-wheel',
  slug: 'konark-wheel',
  title: 'Konark Sun Temple Wheel',
  description: 'Intricate stone wheel from the Konark Sun Temple',
  filePath: 'models/konarkwheel (1).glb',
  fileSize: 2.5, // MB (estimate)
  thumbnail: '/images/konark-wheel-thumb.jpg'
};

const Wheel = React.memo(() => {
  const [isVisible, setIsVisible] = useState(false);
  const [modelUrl, setModelUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPlaceholder, setShowPlaceholder] = useState(true);
  const containerRef = useRef(null);

  // Cache model metadata on component mount
  useEffect(() => {
    cacheModelMetadata(KONARK_MODEL_METADATA).catch(console.warn);
  }, []);

  // Intersection observer for visibility
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            loadModel();
          }
        });
      },
      { threshold: 0.2 } // Only load when significantly visible
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      if (containerRef.current) {
        observer.unobserve(containerRef.current);
      }
    };
  }, []);

  // Load model with caching strategy
  const loadModel = async () => {
    if (isLoading || modelUrl) return;
    
    setIsLoading(true);
    
    try {
      // First, try to get cached model
      const cachedModel = await getCachedModelUrl('konark-wheel');
      
      if (cachedModel && cachedModel.url) {
        // Use cached model
        setModelUrl(cachedModel.url);
        setShowPlaceholder(false);
      } else {
        // Load from network and cache
        const response = await fetch('models/konarkwheel (1).glb');
        const blob = await response.blob();
        
        // Cache the model for offline use
        await cacheModelFile('konark-wheel', blob);
        
        // Create URL for immediate use
        const url = URL.createObjectURL(blob);
        setModelUrl(url);
        setShowPlaceholder(false);
      }
    } catch (error) {
      console.warn('Failed to load model:', error);
      // Show placeholder on error
      setShowPlaceholder(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      ref={containerRef}
      className="w-full h-[655px] bg-black rounded-md flex items-center justify-center relative"
    >
            {/* Integration placeholder for AR model viewing */}
            <div 
              id="integrations-monument-model" 
              data-model-slug="konark-sun-temple"
              data-integrations-model-placeholder="true"
              style={{ height: '655px' }}
              className="w-full"
            >
              {/* Model Display */}
              {showPlaceholder ? (
                <div className="w-full h-full flex flex-col items-center justify-center text-white space-y-4">
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400"></div>
                      <p className="text-sm text-gray-300">Loading 3D Model...</p>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 bg-amber-900/30 rounded-lg flex items-center justify-center">
                        <svg className="w-8 h-8 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"/>
                        </svg>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium text-amber-200">Konark Sun Temple Wheel</p>
                        <button 
                          onClick={loadModel}
                          className="text-xs text-amber-400 hover:text-amber-300 transition-colors mt-2 px-3 py-1 border border-amber-400/50 rounded-full"
                        >
                          Load 3D Model
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : modelUrl ? (
                <Canvas 
                  camera={{ position: [0, 1, 5], fov: 45 }}
                  performance={{ min: 0.1 }} // Lower threshold for low-end devices
                  dpr={[1, 1.5]} // Conservative pixel ratio
                >
                  <ambientLight intensity={0.5} />
                  <directionalLight position={[3, 3, 3]} intensity={0.8} />
                  <Suspense fallback={
                    <mesh>
                      <boxGeometry args={[1, 1, 1]} />
                      <meshStandardMaterial color="#8B4513" wireframe />
                    </mesh>
                  }>
                    <KonarkModel modelUrl={modelUrl} />
                  </Suspense>
                  <OrbitControls 
                    enablePan={false}
                    enableZoom={true}
                    enableRotate={true}
                    maxPolarAngle={Math.PI / 2}
                    minDistance={3}
                    maxDistance={10}
                    enableDamping={false} // Disable damping for better performance
                  />
                </Canvas>
              ) : null}
            </div>
          </div>
   
  )
});

export default Wheel
