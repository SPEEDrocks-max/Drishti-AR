import React, { useState, useRef } from "react";
import { useGLTF, Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from 'three';
import Hotspot from "./hotspots/Hotspot";
import { useCachedModel } from "../hooks/useCachedModel";

export function CachedModelWithHotspots({ 
  modelSlug,
  title, 
  position = [0, 0, 0], 
  scale = 1, 
  rotation = [0, 0, 0],
  hotspots = [], 
  controlsRef,
  onHotspotSelect,
  fallbackModelUrl = "models/testing.glb"
}) {
  const { modelUrl, loading: modelLoading, cached, error, model } = useCachedModel(modelSlug);
  const groupRef = useRef();
  const [activeHotspot, setActiveHotspot] = useState(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  // Use fallback if cached model fails
  const finalModelUrl = modelUrl || fallbackModelUrl;
  const finalTitle = model?.title || title || "Heritage Model";
  
  // Load the 3D model
  const { scene } = useGLTF(finalModelUrl);
  
  // Camera transition state
  const transitionRef = useRef({
    active: false,
    startTarget: new THREE.Vector3(),
    endTarget: new THREE.Vector3(),
    startPosition: new THREE.Vector3(),
    endPosition: new THREE.Vector3(),
    progress: 0,
    duration: 1.5
  });

  // Handle hotspot selection and camera focus
  const handleHotspotSelect = (hotspot) => {
    if (!controlsRef?.current) return;
    
    setActiveHotspot(hotspot);
    onHotspotSelect?.(hotspot);
    
    // Calculate camera position for focused view
    const hotspotWorldPos = new THREE.Vector3(...hotspot.position).add(new THREE.Vector3(...position));
    const offset = new THREE.Vector3(2, 1, 4); // Distance from hotspot
    const newCameraPos = hotspotWorldPos.clone().add(offset);
    
    // Set up transition
    const transition = transitionRef.current;
    transition.startTarget.copy(controlsRef.current.target);
    transition.endTarget.copy(hotspotWorldPos);
    transition.startPosition.copy(controlsRef.current.object.position);
    transition.endPosition.copy(newCameraPos);
    transition.progress = 0;
    transition.active = true;
    
    setIsTransitioning(true);
  };

  // Reset view to show full model
  const resetView = () => {
    if (!controlsRef?.current) return;

    const controls = controlsRef.current;
    const camera = controls.object;

    // Ensure world matrices are up-to-date for accurate bounds
    if (groupRef.current) {
      groupRef.current.updateWorldMatrix(true, true);
    } else {
      scene.updateWorldMatrix(true, true);
    }

    // Compute bounding box from the top-level group (safer with extra transforms)
    const targetObject = groupRef.current || scene;
    const box = new THREE.Box3().setFromObject(targetObject);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    // Guard: if bounds are invalid, fall back to model position-based reset
    if (!isFinite(size.x) || !isFinite(size.y) || !isFinite(size.z) || size.length() < 0.1) {
      const fallbackPos = new THREE.Vector3(position[0] - 8, position[1] + 6, position[2] + 12);
      const transition = transitionRef.current;
      transition.startTarget.copy(controls.target);
      transition.endTarget.set(...position);
      transition.startPosition.copy(camera.position);
      transition.endPosition.copy(fallbackPos);
      transition.progress = 0;
      transition.active = true;
      setActiveHotspot(null);
      setIsTransitioning(true);
      return;
    }

    // Fit distance considering camera FOV and aspect (fit both width and height)
    const fov = THREE.MathUtils.degToRad(camera.fov);
    const fitHeightDistance = size.y / (2 * Math.tan(fov / 2));
    const fitWidthDistance = (size.x / 2) / (Math.tan(fov / 2) * camera.aspect);
    const distance = Math.max(fitHeightDistance, fitWidthDistance, size.z); // include depth as a lower bound

    // Add some padding so it doesn't feel tight
    const padding = 1.5;
    const targetDistance = Math.max(distance * padding, 10); // minimum distance of 10

    // Position camera at a good viewing angle (slightly elevated and to the side)
    const idealDirection = new THREE.Vector3(-0.6, 0.3, 1).normalize();
    const newCameraPos = new THREE.Vector3().copy(center).add(idealDirection.multiplyScalar(targetDistance));

    const transition = transitionRef.current;
    transition.startTarget.copy(controls.target);
    transition.endTarget.copy(center);
    transition.startPosition.copy(camera.position);
    transition.endPosition.copy(newCameraPos);
    transition.progress = 0;
    transition.active = true;

    setActiveHotspot(null);
    setIsTransitioning(true);
  };

  // Animate camera transition
  useFrame((state, delta) => {
    if (!transitionRef.current.active || !controlsRef?.current) return;
    
    const transition = transitionRef.current;
    transition.progress += delta / transition.duration;
    
    if (transition.progress >= 1) {
      // Transition complete
      transition.active = false;
      transition.progress = 1;
      setIsTransitioning(false);
    }
    
    // Smooth interpolation
    const t = Math.min(transition.progress, 1);
    const easeT = 1 - Math.pow(1 - t, 3); // Ease out cubic
    
    // Update camera and controls
    controlsRef.current.target.lerpVectors(transition.startTarget, transition.endTarget, easeT);
    controlsRef.current.object.position.lerpVectors(transition.startPosition, transition.endPosition, easeT);
    controlsRef.current.update();
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Model */}
      <primitive object={scene} scale={scale} rotation={rotation} />
      
      {/* Model title with cache status */}
      <Html position={[0, 2, 0]} center>
        <div className="bg-stone-100/95 border border-amber-200/60 text-amber-900 px-4 py-2 rounded-lg text-sm font-semibold shadow-xl">
          <div className="flex items-center gap-2">
            {finalTitle}
            {cached ? (
              <span className="text-green-600 text-xs">💾 Cached</span>
            ) : modelLoading ? (
              <span className="text-blue-600 text-xs">⏳ Loading</span>
            ) : (
              <span className="text-orange-600 text-xs">🌐 Network</span>
            )}
          </div>
          {error && (
            <div className="text-red-600 text-xs mt-1">⚠ Using fallback</div>
          )}
        </div>
      </Html>

      {/* Hotspots */}
      {hotspots.map((hotspot, index) => (
        <Hotspot
          key={hotspot.id || index}
          id={hotspot.id || index}
          position={hotspot.position}
          title={hotspot.title}
          description={hotspot.description}
          isActive={activeHotspot?.id === (hotspot.id || index)}
          onSelect={handleHotspotSelect}
        />
      ))}

      {/* Reset view button when a hotspot is active */}
      {activeHotspot && (
        <Html position={[-3, 10, 0]} center>
          <button
            onClick={resetView}
            disabled={isTransitioning}
            className="bg-amber-700/90 hover:bg-amber-600/95 text-amber-50 px-3 py-1 rounded-md text-xs font-medium transition-all duration-200 shadow-lg disabled:opacity-50"
          >
            View Full Model
          </button>
        </Html>
      )}
    </group>
  );
}

export default CachedModelWithHotspots;