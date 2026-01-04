
import React from 'react';

interface PixelGridProps {
  pixels: string[];
  size?: number;
  className?: string;
  onPixelClick?: (index: number) => void;
  lastChangedIndex?: number | null;
}

const PixelGrid: React.FC<PixelGridProps> = ({ 
  pixels, 
  size = 320, 
  className = "", 
  onPixelClick,
  lastChangedIndex = null
}) => {
  if (pixels.length !== 100) return <div className="text-red-500 font-bold p-4">Invalid Grid Data (Expected 100 pixels)</div>;

  return (
    <div 
      className={`grid grid-cols-10 border-4 border-slate-700 bg-slate-900 shadow-2xl relative overflow-hidden ${className}`}
      style={{ width: size, height: size }}
    >
      {pixels.map((color, index) => (
        <div
          key={index}
          onClick={() => onPixelClick?.(index)}
          className={`
            w-full h-full border-[0.5px] border-slate-800/20 
            pixel-transition
            ${onPixelClick ? 'cursor-crosshair hover:z-10 hover:border-white/30' : ''}
            ${lastChangedIndex === index ? 'animate-pixel-pop' : ''}
          `}
          style={{ 
            backgroundColor: color,
            // Small staggering for grid-wide updates if we wanted, but standard transition is cleaner
          }}
          title={`Piksel ${index}: ${color}`}
        />
      ))}
    </div>
  );
};

export default PixelGrid;
