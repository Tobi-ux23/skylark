import React, { useState } from 'react';
import { ShoppingBag, Sparkles } from 'lucide-react';

interface SkylarkLogoProps {
  className?: string;
  size?: number;
}

export const SkylarkLogo: React.FC<SkylarkLogoProps> = ({ className = 'w-10 h-10', size }) => {
  const [imgError, setImgError] = useState(false);
  const style = size ? { width: `${size}px`, height: `${size}px` } : undefined;

  return (
    <div
      className={`relative rounded-2xl flex items-center justify-center overflow-hidden shrink-0 shadow-xs border border-stone-200/80 bg-white ${className}`}
      style={style}
    >
      {!imgError ? (
        <img
          src="/logo_xyz.png"
          alt="SKYLARK STORE Logo"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="flex flex-col items-center justify-center w-full h-full p-1 bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 text-white select-none">
          <div className="relative">
            <ShoppingBag className="w-5 h-5 text-white stroke-[2.2]" />
            <Sparkles className="w-3 h-3 text-amber-300 absolute -top-1 -right-1.5 animate-pulse" />
          </div>
          <span className="text-[7px] font-black tracking-tighter uppercase text-indigo-100 font-mono mt-0.5">
            SKYLARK
          </span>
        </div>
      )}
    </div>
  );
};

export default SkylarkLogo;



