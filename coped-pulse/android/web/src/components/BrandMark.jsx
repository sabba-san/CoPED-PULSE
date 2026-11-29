import React from 'react';

export function BrandMark({ size = 'md' }) {
  const boxClass =
    size === 'lg'
      ? 'w-16 h-16 rounded-2xl'
      : size === 'sm'
      ? 'w-9 h-9 rounded-xl'
      : 'w-11 h-11 rounded-xl';
  const iconSize = size === 'lg' ? 32 : size === 'sm' ? 18 : 22;

  return (
    <div
      className={`${boxClass} bg-[#1D4ED8] flex items-center justify-center shrink-0 ring-1 ring-inset ring-white/20`}
      aria-hidden="true"
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M3 12.5H7.2L9.8 6L13.6 18L16.4 10.2L18.4 12.5H21"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18.8" cy="6.5" r="2.1" fill="#34D399" />
      </svg>
    </div>
  );
}
