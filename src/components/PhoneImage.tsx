import { useState } from 'react';
import { Smartphone as SmartphoneIcon } from 'lucide-react';

interface PhoneImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}

export function PhoneImage({ src, alt, title, className = '' }: PhoneImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFEFF2] via-[#E5E7EB] to-[#D8DCE3] text-[#4B5563] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <SmartphoneIcon className="w-10 h-10 mb-3 text-[#1D4ED8]/70" strokeWidth={1.5} />
        {title && (
          <span className="font-display text-sm font-semibold text-[#111318] tracking-tight">
            {title}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
