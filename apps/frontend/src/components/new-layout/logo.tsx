'use client';

// SailTok mark — teal rounded square with a white sail.
export const Logo = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="60"
      height="60"
      viewBox="0 0 60 60"
      fill="none"
      className="mt-[8px] min-w-[60px] min-h-[60px]"
    >
      <defs>
        <linearGradient id="sailtok-logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0e7490" />
          <stop offset="1" stopColor="#0ea5a4" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="48" height="48" rx="14" fill="url(#sailtok-logo-g)" />
      <path d="M22 44V19l20 12.5L22 44z" fill="#ffffff" />
    </svg>
  );
};
