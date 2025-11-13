import React from 'react';

// Fix: The file had multiple conflicting exports for 'QuillIcon'.
// This is the intended icon component, consolidated into a single export.
export const QuillIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3 16.828V21h4.172l14.002-14.002Z" />
    <path d="m15 5 6 6" />
  </svg>
);
