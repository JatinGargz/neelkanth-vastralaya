import React from 'react';

/**
 * Bespoke luxury crest logo for Neelkanth Vastralaya.
 * Features a stylized peacock plume ("Neelkanth") framed inside a royal arch & antique gold ring.
 */
export function NeelkanthLogo({ size = 46, variant = 'header', className = '' }) {
  const isLight = variant === 'light' || variant === 'preloader';
  const strokeMain = isLight ? '#E6D5A8' : '#134E5E';
  const strokeGold = isLight ? '#F3DFAA' : '#C49A45';
  const bgFill = variant === 'header' ? '#134E5E' : variant === 'footer' ? 'rgba(230,213,168,0.08)' : 'transparent';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`nv-logo-svg ${className}`}
      aria-label="Neelkanth Vastralaya Logo"
    >
      {/* Outer royal circle */}
      <circle
        cx="40"
        cy="40"
        r="36"
        fill={bgFill}
        stroke={strokeGold}
        strokeWidth="1.6"
        className="nv-logo-ring"
      />
      {/* Inner dashed heritage ring */}
      <circle
        cx="40"
        cy="40"
        r="30.5"
        stroke={strokeGold}
        strokeWidth="0.9"
        strokeDasharray="2.5 3.5"
        opacity="0.72"
        className="nv-logo-inner-ring"
      />

      {/* Crown / Arch top lotus spark */}
      <path
        d="M40 13 L42 18 L40 20.5 L38 18 Z"
        fill={strokeGold}
        className="nv-logo-spark"
      />

      {/* Stylized Peacock Feather (Neelkanth motif) */}
      <g className="nv-logo-feather">
        <path
          d="M40 60 C27 52, 23 36, 40 22 C57 36, 53 52, 40 60 Z"
          stroke={isLight ? '#E6D5A8' : '#E6D5A8'}
          strokeWidth="1.4"
          fill={isLight ? 'rgba(196, 154, 69, 0.14)' : 'rgba(196, 154, 69, 0.16)'}
        />
        {/* Inner plume tear */}
        <path
          d="M40 53 C32 47, 30 37, 40 28 C50 37, 48 47, 40 53 Z"
          stroke={strokeGold}
          strokeWidth="1.1"
          fill={variant === 'header' ? '#0D3844' : isLight ? 'rgba(13,56,68,0.65)' : '#134E5E'}
        />
        {/* Glowing peacock eye */}
        <circle cx="40" cy="40.5" r="4.6" fill={strokeGold} />
        <circle cx="40" cy="40.5" r="2.2" fill={variant === 'header' ? '#134E5E' : strokeMain} />
        {/* Delicate spine */}
        <path
          d="M40 46 V65"
          stroke={strokeGold}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        {/* Side barbs */}
        <path
          d="M34.5 48 C31 50, 29 52, 27 53M45.5 48 C49 50, 51 52, 53 53"
          stroke={strokeGold}
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.75"
        />
      </g>

      {/* Bottom diamond jewel */}
      <path d="M40 66.5 L42.2 69 L40 71.5 L37.8 69 Z" fill={strokeGold} />
    </svg>
  );
}

/**
 * Ornamental antique-gold section divider with center lotus diamond.
 */
export function OrnamentDivider({ light = false }) {
  return (
    <div className={`ornament-divider ${light ? 'light' : ''}`} aria-hidden="true">
      <span className="ornament-line" />
      <svg width="26" height="16" viewBox="0 0 26 16" fill="none">
        <path d="M13 1 L17 8 L13 15 L9 8 Z" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="13" cy="8" r="2.2" fill="currentColor" />
        <circle cx="4" cy="8" r="1.4" fill="currentColor" opacity="0.65" />
        <circle cx="22" cy="8" r="1.4" fill="currentColor" opacity="0.65" />
      </svg>
      <span className="ornament-line" />
    </div>
  );
}
