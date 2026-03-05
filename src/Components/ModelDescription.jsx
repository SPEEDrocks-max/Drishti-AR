import React from 'react';

export function ModelDescription({ model, selectedHotspot, className = "" }) {
  const description = model?.description || model?.long_description || 
    "Explore this heritage model and discover its historical significance through interactive hotspots.";
  
  const hotspotInfo = selectedHotspot ? {
    title: selectedHotspot.title,
    description: selectedHotspot.description
  } : null;

  return (
    <div className={`bg-stone-100/95 backdrop-blur-xl border border-amber-200/60 rounded-xl shadow-2xl ${className}`}>
      <div className="p-6">
        {/* Model Information */}
        <div className="mb-4">
          <h3 className="text-lg font-bold text-amber-900 mb-2">
            {model?.title || 'Heritage Model'}
          </h3>
          <p className="text-stone-700 text-sm leading-relaxed">
            {description}
          </p>
        </div>

        {/* Hotspot Information */}
        {hotspotInfo && (
          <div className="border-t border-amber-200/40 pt-4">
            <h4 className="text-md font-semibold text-amber-800 mb-2 flex items-center">
              <span className="w-2 h-2 bg-amber-600 rounded-full mr-2"></span>
              {hotspotInfo.title}
            </h4>
            <p className="text-stone-600 text-sm leading-relaxed">
              {hotspotInfo.description}
            </p>
          </div>
        )}

        {/* Instructions */}
        <div className="border-t border-amber-200/40 pt-4 mt-4">
          <p className="text-xs text-stone-500 italic">
            Click on the glowing amber markers to explore specific features of this heritage site.
          </p>
        </div>
      </div>
    </div>
  );
}

export default ModelDescription;