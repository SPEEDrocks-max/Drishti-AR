import React, { useState, useEffect } from 'react';

const DataControls = () => {
  const [dataSaverMode, setDataSaverMode] = useState(false);
  const [showControls, setShowControls] = useState(false);

  useEffect(() => {
    // Check if device is on slow connection or has data saver enabled
    const connection = navigator.connection;
    if (connection && (connection.saveData || ['slow-2g', '2g'].includes(connection.effectiveType))) {
      setDataSaverMode(true);
      setShowControls(true);
    }

    // Load saved preference
    const savedPreference = localStorage.getItem('dataSaverMode');
    if (savedPreference) {
      setDataSaverMode(JSON.parse(savedPreference));
    }
  }, []);

  useEffect(() => {
    // Save preference and apply to document
    localStorage.setItem('dataSaverMode', JSON.stringify(dataSaverMode));
    
    if (dataSaverMode) {
      document.body.classList.add('data-saver-mode');
    } else {
      document.body.classList.remove('data-saver-mode');
    }
  }, [dataSaverMode]);

  if (!showControls && !dataSaverMode) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {dataSaverMode && (
        <div className="mb-2 bg-amber-900/90 backdrop-blur-sm text-amber-100 px-3 py-2 rounded-lg text-xs">
          📱 Data Saver Mode Active
        </div>
      )}
      
      <button
        onClick={() => setShowControls(!showControls)}
        className="bg-black/80 backdrop-blur-sm text-white p-2 rounded-full hover:bg-black transition-colors"
        title="Data Usage Controls"
      >
        ⚙️
      </button>
      
      {showControls && (
        <div className="absolute bottom-full right-0 mb-2 bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-lg p-4 min-w-[200px]">
          <h3 className="text-white font-medium mb-3">Data Usage</h3>
          
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={dataSaverMode}
              onChange={(e) => setDataSaverMode(e.target.checked)}
              className="rounded"
            />
            <span className="text-gray-300 text-sm">Data Saver Mode</span>
          </label>
          
          <div className="mt-2 text-xs text-gray-400">
            {dataSaverMode 
              ? "• Videos load on tap\n• 3D models cached\n• Reduced animations" 
              : "• Auto-play videos\n• Full animations\n• Immediate loading"
            }
          </div>
        </div>
      )}
    </div>
  );
};

export default DataControls;