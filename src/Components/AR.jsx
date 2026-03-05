import React, { useState, useRef } from 'react'
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF, Html } from "@react-three/drei";
import { Suspense } from 'react';
import { createXRStore, XR } from '@react-three/xr'
import { useHeritageModels } from '../hooks/useHeritageModels';
import { useMainARModel, usePriorityModelCache } from '../hooks/useCachedModel';
import { Link } from 'react-router-dom'
import CachedModelWithHotspots from './CachedModelWithHotspots';
import ModelDescription from './ModelDescription';

const store = createXRStore()


const getHotspotsForModel = (modelTitle) => {
  
  const defaultHotspots = [
    {
      id: 'architectural-detail-1',
      position: [0.5, 2, -6.5],
      title: 'The Sun Wheel',
      description: 'These 24 intricately carved wheels are not just art; they are precise ancient sundials. They represent the wheels of the Sun Gods chariot, eternally turning through time.'
    },
    {
      id: 'historical-significance',
      position: [-3.5, 18, -19],
      title: 'The Temple Top',
      description: 'A magnificent 200-foot tower once stood here, crowned by a legendary magnet. Though now lost, its legend speaks of the temple’s incredible architectural ambition.'
    },
    {
      id: 'cultural-symbol',
      position: [-3.5, 4.5, -14],
      title: 'The Main Gate',
      description: 'Guarding the entrance, the Gajasimha shows a lion crushing an elephant. This powerful sculpture symbolizes the victory of spiritual righteousness over worldly pride and power.'
    }
  ];
  
  
  if (modelTitle?.toLowerCase().includes('temple')) {
    return [
      ...defaultHotspots,
      {
        id: 'temple-entrance',
        position: [0, -0.2, 1.2],
        title: 'Sacred Entrance',
        description: 'The temple entrance is adorned with guardian figures and sacred geometries that protect the sanctity of the inner shrine.'
      }
    ];
  }
  
  return defaultHotspots;
};


const AR = () => {
  const { models, loading, error } = useHeritageModels();
  const cacheStatus = usePriorityModelCache(); // Preload priority models
  const [selectedModelIndex, setSelectedModelIndex] = useState(0);
  const [showModelsPanel, setShowModelsPanel] = useState(false);
  const [selectedHotspot, setSelectedHotspot] = useState(null);
  const controlsRef = useRef();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  const hasValidModels = models && models.length > 0;
  const currentModel = hasValidModels ? models[selectedModelIndex] : null;
  
  const getModelUrl = (model) => {
    if (!model) return null;
    if (model.file_path?.startsWith('http')) return model.file_path;
    return `${API_BASE_URL}${model.file_path || `/models/${model.file_name}`}`;
  };

  const handleHotspotSelect = (hotspot) => {
    setSelectedHotspot(hotspot);
  };

  return (
    <div className="w-full h-screen relative overflow-hidden max-w-[100vw]">
      {/* Heritage Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-amber-50 via-stone-100 to-amber-100"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-amber-900/20 via-transparent to-stone-800/30"></div>
      <div className="absolute inset-0 bg-gradient-to-tl from-yellow-800/10 via-transparent to-amber-700/15"></div>
      
      {/* Subtle texture overlay - resembling aged stone */}
      <div className="absolute inset-0 opacity-20" style={{
        backgroundImage: `
          radial-gradient(circle at 20% 30%, rgba(139, 69, 19, 0.1) 1px, transparent 1px),
          radial-gradient(circle at 60% 70%, rgba(160, 82, 45, 0.1) 1px, transparent 1px),
          radial-gradient(circle at 40% 90%, rgba(101, 67, 33, 0.1) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px, 60px 60px, 80px 80px'
      }}></div>
      
      {/* Ancient architectural pattern overlay */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: `
          linear-gradient(45deg, rgba(139, 69, 19, 0.3) 1px, transparent 1px),
          linear-gradient(-45deg, rgba(139, 69, 19, 0.3) 1px, transparent 1px)
        `,
        backgroundSize: '20px 20px'
      }}></div>
      
      {/* Subtle light rays effect */}
      <div className="absolute top-0 left-1/4 w-1 h-full bg-gradient-to-b from-amber-200/30 via-transparent to-transparent transform -skew-x-12"></div>
      <div className="absolute top-0 right-1/3 w-1 h-full bg-gradient-to-b from-yellow-200/20 via-transparent to-transparent transform skew-x-12"></div>
      {/* Header */}
      <div className="absolute top-4 left-4 z-10">
        <Link to="/" className="text-amber-900 bg-amber-100/80 backdrop-blur-md border border-amber-200/50 px-4 py-2 rounded-lg hover:bg-amber-200/90 transition-all duration-300 shadow-lg font-medium">
          ← Back to Home
        </Link>
      </div>

      {/* AR Controls */}
      <div className="absolute top-4 right-4 z-10 space-y-3">
        <button 
          onClick={() => store.enterAR()}
          className="bg-gradient-to-r from-emerald-700/90 to-green-800/90 backdrop-blur-md border border-emerald-600/40 text-amber-50 px-6 py-3 rounded-lg font-semibold hover:from-emerald-600/95 hover:to-green-700/95 transition-all duration-300 block w-full shadow-lg"
        >
          🥽 Enter AR
        </button>
        <button 
          onClick={() => setShowModelsPanel(!showModelsPanel)}
          className="bg-gradient-to-r from-amber-700/90 to-yellow-800/90 backdrop-blur-md border border-amber-600/40 text-amber-50 px-6 py-3 rounded-lg font-semibold hover:from-amber-600/95 hover:to-yellow-700/95 transition-all duration-300 block w-full shadow-lg"
        >
          📚 Models ({models.length})
          {cacheStatus.cached > 0 && (
            <div className="text-xs text-green-200 mt-1">
              💾 {cacheStatus.cached}/{cacheStatus.total} cached
            </div>
          )}
        </button>
      </div>

      {/* Models Panel */}
      {showModelsPanel && (
        <div className="absolute top-20 right-4 z-10 bg-stone-100/95 backdrop-blur-xl border border-amber-200/50 text-stone-800 p-6 rounded-xl max-w-xs max-h-96 overflow-y-auto shadow-2xl">
          <h3 className="font-bold mb-3 text-amber-900">Heritage Models</h3>
          {loading && <p className="text-stone-600">Loading models...</p>}
          {error && <p className="text-red-700">Error: {error}</p>}
          {hasValidModels ? (
            <div className="space-y-2">
              {models.map((model, index) => (
                <button
                  key={model.slug || index}
                  onClick={() => {
                    setSelectedModelIndex(index);
                    setShowModelsPanel(false);
                  }}
                  className={`block w-full text-left p-3 rounded-lg ${selectedModelIndex === index ? 'bg-gradient-to-r from-amber-200/80 to-yellow-200/80 border border-amber-300/50 text-amber-900' : 'bg-stone-50/50 hover:bg-stone-100/70 border border-stone-200/50 text-stone-700'} transition-all duration-300 backdrop-blur-sm`}
                >
                  <div className="font-medium text-sm">{model.title || `Model ${index + 1}`}</div>
                  {model.description && (
                    <div className="text-xs text-stone-500 mt-1 line-clamp-2">
                      {model.description}
                    </div>
                  )}
                </button>
              ))}
            </div>
          ) : (
            !loading && (
              <div className="text-stone-600">
                <p className="mb-2">No models available from backend.</p>
                <p className="text-xs">Using default model...</p>
              </div>
            )
          )}
        </div>
      )}

      {/* Status Info */}
      <div className="absolute bottom-4 left-4 z-10 bg-stone-100/95 backdrop-blur-xl border border-amber-200/50 text-stone-800 p-4 rounded-xl shadow-2xl">
        <div className="text-sm">
          <div>Current: {currentModel ? currentModel.title : 'Default Model'}</div>
          <div className="text-xs text-stone-600 mt-1">
            {hasValidModels ? `${selectedModelIndex + 1} of ${models.length}` : 'Fallback mode'}
          </div>
        </div>
      </div>

      {/* 3D Canvas */}
      <Canvas camera={{ position: [-1, 3, 20], fov: 45 }}>
        <XR store={store}>
          <ambientLight intensity={1} />
          <directionalLight position={[0, 0, 10]} intensity={1} castShadow />
          <pointLight position={[-5, 5, 5]} intensity={0.5} />
          
          <Suspense fallback={
            <Html center>
              <div className="text-stone-800 bg-stone-100/90 p-4 rounded-lg shadow-xl border border-amber-200/60">
                Loading 3D Model...
              </div>
            </Html>
          }>
            <CachedModelWithHotspots
              modelSlug={currentModel?.slug} // Use the current model's slug for caching
              title={currentModel?.title || "Heritage Model"}
              position={[0, -1, 0]}
              scale={0.8}
              rotation={[0, -Math.PI / 2, 0]}
              hotspots={getHotspotsForModel(currentModel?.title || 'default')}
              controlsRef={controlsRef}
              onHotspotSelect={handleHotspotSelect}
              fallbackModelUrl="models/testing.glb"
            />
          </Suspense>
          
          <OrbitControls 
            ref={controlsRef}
            target={[0, 0, 0]} 
            enablePan={true} 
            enableZoom={true} 
            enableRotate={true}
            minDistance={-100}
            maxDistance={100}
          />
        </XR>
      </Canvas>
      
      {/* Model Description Panel */}
      <ModelDescription 
        model={currentModel}
        selectedHotspot={selectedHotspot}
        className="absolute bottom-4 right-4 max-w-md z-10"
      />
    </div>
  )
}
export default AR
