import { useState } from 'react';
import { Compass } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  eager?: boolean;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  containerClassName = '',
  eager = false,
  fallbackTitle,
}: ResilientImageProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  return (
    <div className={`relative overflow-hidden bg-[#131F18] ${containerClassName}`}>
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#16241C] via-[#0F1913] to-[#1D2D23] animate-pulse"
        />
      )}

      {status === 'error' ? (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#15241B] via-[#0E1712] to-[#1E2E24] p-6 text-center text-[#D8D2C5]"
        >
          <Compass className="h-7 w-7 text-[#C8A664]/80" aria-hidden="true" />
          <p className="font-serif text-lg text-[#F6F2EA]">
            {fallbackTitle || 'Ranthambore National Park'}
          </p>
          <p className="max-w-xs text-xs leading-relaxed text-[#C8C3B8]">
            {alt}
          </p>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={eager ? 'eager' : 'lazy'}
          decoding={eager ? 'sync' : 'async'}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={`${className} transition-opacity duration-500 ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
