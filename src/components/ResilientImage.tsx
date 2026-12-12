import React, { useState } from 'react';
import { Compass } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = 'w-full h-48 object-cover',
  fallbackLabel,
}) => {
  const { liteMode } = useApp();
  const [errored, setErrored] = useState(false);

  if (!src || errored || liteMode) {
    return (
      <div
        className={`${className} flex flex-col items-center justify-center bg-gradient-to-br from-[#1B4332] via-[#264E3B] to-[#1C1D1A] text-[#FAF8F3] p-4 text-center`}
        role="img"
        aria-label={alt}
      >
        <Compass className="w-7 h-7 text-[#D4A33A] mb-2" />
        <span className="text-xs font-medium tracking-wide opacity-90">
          {liteMode ? `Lite Mode · ${fallbackLabel || alt}` : fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
};
