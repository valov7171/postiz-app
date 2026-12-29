import React from 'react';

// SailTok wordmark (teal sail mark + "SailTok"). Shown on a dark background.
export const LogoTextComponent = () => {
  return (
    <svg
      width="150"
      height="40"
      viewBox="0 0 150 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="sailtok-text-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0e7490" />
          <stop offset="1" stopColor="#0ea5a4" />
        </linearGradient>
      </defs>
      <rect x="2" y="6" width="30" height="30" rx="9" fill="url(#sailtok-text-g)" />
      <path d="M11 31V13l14 9L11 31z" fill="#ffffff" />
      <text
        x="40"
        y="29"
        fontFamily="Segoe UI, system-ui, Arial, sans-serif"
        fontSize="24"
        fontWeight="800"
        letterSpacing="-1"
      >
        <tspan fill="#ffffff">Sail</tspan>
        <tspan fill="#2dd4bf">Tok</tspan>
      </text>
    </svg>
  );
};
