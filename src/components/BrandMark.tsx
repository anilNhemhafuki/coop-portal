import React, { useState } from 'react';
import { Sprout } from 'lucide-react';

export function BrandCrest({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="8" className="fill-[#245B38] dark:fill-[#A7D2AE]" />
      <path
        d="M8 28C13 21 19 19 26 22C29 23.3 31.5 25.4 33 28H8Z"
        className="fill-[#D5A52B] dark:fill-[#17251C]"
      />
      <path
        d="M20 9C16.8 12.2 15.6 16.5 17 21C19.5 19.2 21.8 18.2 24.5 18.2C24.8 14.3 23.2 11 20 9Z"
        className="fill-[#F6F8F3] dark:fill-[#17251C]"
      />
      <circle cx="28.5" cy="12.5" r="2.5" className="fill-[#D5A52B] dark:fill-[#17251C]" />
    </svg>
  );
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#E4ECE1] to-[#D1E0CC] dark:from-[#22352A] dark:to-[#17251C] text-[#245B38] dark:text-[#A7D2AE] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sprout className="w-8 h-8 mb-2 opacity-75" />
        <span className="text-xs font-medium opacity-80">{fallbackTitle || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
