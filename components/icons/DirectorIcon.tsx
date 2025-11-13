
import React from 'react';

export const DirectorIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M2 9h4" />
    <path d="M18 9h4" />
    <path d="M6 15h12" />
    <path d="m6 9 6 6 6-6" />
    <path d="m6 15 6-6 6 6" />
    <path d="M3 3v18h3" />
    <path d="M18 3v18h3" />
  </svg>
);
