import React, { useState } from 'react';

/**
 * OptimizedImage component with lazy loading, proper sizing, and CLS prevention
 * 
 * @param {string} src - Image source URL
 * @param {string} alt - Alt text (required for accessibility)
 * @param {string} className - Additional CSS classes
 * @param {number} width - Explicit width (required for CLS prevention)
 * @param {number} height - Explicit height (required for CLS prevention)
 * @param {boolean} priority - Load image immediately (above fold)
 * @param {string} sizes - Responsive sizes attribute
 * @param {Function} onLoad - Callback when image loads
 */
export default function OptimizedImage({ 
  src, 
  alt, 
  className = '', 
  width,
  height,
  priority = false,
  sizes,
  onLoad,
  ...props 
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Calculate aspect ratio for maintaining dimensions
  const aspectRatio = width && height ? (height / width) * 100 : undefined;

  const handleLoad = (e) => {
    setIsLoaded(true);
    if (onLoad) onLoad(e);
  };

  const handleError = () => {
    setHasError(true);
  };

  // Fallback placeholder
  if (hasError) {
    return (
      <div 
        className={`bg-gradient-to-br from-gray-200 to-gray-300 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center ${className}`}
        style={{ 
          width: width ? `${width}px` : '100%',
          height: height ? `${height}px` : '100%',
          aspectRatio: aspectRatio ? `${width}/${height}` : undefined
        }}
        role="img"
        aria-label={alt}
      >
        <svg className="w-12 h-12 text-gray-400 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
    );
  }

  return (
    <div 
      className={`relative overflow-hidden ${className}`}
      style={{
        aspectRatio: aspectRatio ? `${width}/${height}` : undefined
      }}
    >
      {/* Placeholder/skeleton while loading */}
      {!isLoaded && (
        <div 
          className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-slate-700 dark:to-slate-600 animate-pulse"
          style={{
            aspectRatio: aspectRatio ? `${width}/${height}` : undefined
          }}
        />
      )}
      
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={handleLoad}
        onError={handleError}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        {...props}
      />
    </div>
  );
}

/**
 * EventImage - Specialized component for event card images
 */
export function EventImage({ src, alt, className = '' }) {
  return (
    <OptimizedImage
      src={src || 'https://placehold.co/600x400/3b82f6/FFFFFF?text=Event'}
      alt={alt}
      width={600}
      height={400}
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      className={className}
    />
  );
}
