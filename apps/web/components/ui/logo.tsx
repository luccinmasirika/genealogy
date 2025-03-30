import React from 'react';

interface LogoProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
  variant?: 'default' | 'small';
}

export function Logo({ className = '', variant = 'default', ...props }: LogoProps) {
  const size = variant === 'small' ? 40 : 80;

  
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C084FC" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>
      </defs>

      {/* Fond circulaire */}
      <circle cx="50" cy="50" r="40" fill="url(#logoGradient)" opacity="0.8" />

      {/* Symbole arbre généalogique */}
      <path
        d="M50 20 L50 30 M30 40 L70 40 M30 40 L30 60 M50 40 L50 60 M70 40 L70 60 M20 60 L40 60 M45 60 L55 60 M60 60 L80 60"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Points représentant les individus */}
      <circle cx="50" cy="20" r="4" fill="white" />
      <circle cx="30" cy="40" r="4" fill="white" />
      <circle cx="50" cy="40" r="4" fill="white" />
      <circle cx="70" cy="40" r="4" fill="white" />
      <circle cx="20" cy="60" r="4" fill="white" />
      <circle cx="40" cy="60" r="4" fill="white" />
      <circle cx="45" cy="60" r="4" fill="white" />
      <circle cx="55" cy="60" r="4" fill="white" />
      <circle cx="60" cy="60" r="4" fill="white" />
      <circle cx="80" cy="60" r="4" fill="white" />

      {/* Lueur en arrière-plan */}
      <circle cx="50" cy="50" r="48" stroke="white" strokeWidth="1" opacity="0.3" />
    </svg>
  );
}
