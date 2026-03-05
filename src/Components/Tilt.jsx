
import React, { useState, useRef, useCallback, useMemo } from 'react'

const Tilt = React.memo(({children, className = ''}) => {
  const [transformStyle, setTransformStyle] = useState('');
  const itemRef = useRef();
  const rafRef = useRef();

  const handleMouseMove = useCallback((e) => {
    if (!itemRef.current) return;
    
    // Cancel any pending animation frame
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
    
    // Use requestAnimationFrame for smoother performance
    rafRef.current = requestAnimationFrame(() => {
      const {height, width, left, top} = itemRef.current.getBoundingClientRect();
      const relativeX = (e.clientX - left) / width;
      const relativeY = (e.clientY - top) / height;

      const tiltX = (relativeX - 0.5) * 8; // Reduced intensity
      const tiltY = (relativeY - 0.5) * -8; // Reduced intensity
      const newTransform = `perspective(1000px) rotateX(${tiltY}deg) rotateY(${tiltX}deg) translateZ(0)`;
      setTransformStyle(newTransform);
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
    setTransformStyle('');
  }, []);
  
  const divStyle = useMemo(() => ({
    transform: transformStyle,
    willChange: transformStyle ? 'transform' : 'auto',
    backfaceVisibility: 'hidden',
  }), [transformStyle]);

  return (
    <div 
      className={className} 
      ref={itemRef} 
      onMouseMove={handleMouseMove} 
      onMouseLeave={handleMouseLeave} 
      style={divStyle}
    >
      {children}      
    </div>
  );
});

export default Tilt
