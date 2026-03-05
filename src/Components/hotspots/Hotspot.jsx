import React, { useState } from "react";
import { Html } from "@react-three/drei";

export function Hotspot({ id, position = [0, 0, 0], title = "", description = "", onSelect, isActive = false }) {
  const [hovered, setHovered] = useState(false);

  const showLabel = isActive || hovered;

  return (
    <group position={position}>
      {/* Marker */}
      <mesh
        position={[0, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect?.({ id, position, title, description });
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color={isActive ? "#b45309" : "#d97706"} emissive="#b45309" emissiveIntensity={isActive ? 0.6 : 0.3} />
      </mesh>

      {/* Ring accent */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}
            scale={isActive ? 1.3 : 1.1}
      >
        <ringGeometry args={[0.18, 0.25, 32]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.7} />
      </mesh>

      {/* Label */}
      {showLabel && (
        <Html position={[0.3, 0.3, 0]} distanceFactor={6} className="select-none">
          <div className="bg-stone-100/95 border border-amber-200/60 text-stone-800 px-4 py-2 rounded-lg shadow-xl">
            <div className="text-sm font-semibold text-amber-900">{title}</div>
          </div>
        </Html>
      )}

      {/* Detailed panel when active */}
      {isActive && description && (
        <Html position={[0.4, 0.4, 0]} distanceFactor={6} className="select-text">
          <div className="mt-2 max-w-sm bg-stone-100/95 border border-amber-200/60 text-stone-800 px-4 py-3 rounded-lg shadow-xl">
            <div className="text-sm leading-relaxed">{description}</div>
          </div>
        </Html>
      )}
    </group>
  );
}

export default Hotspot;
