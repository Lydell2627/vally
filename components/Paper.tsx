import React from 'react';

/**
 * Minimal Material-UI-style Paper.
 * Same idea as MUI's Paper (elevation-based shadow) without pulling in
 * the whole @mui/material dependency + theme overrides.
 */
const SHADOWS = [
  'shadow-none',
  'shadow-[0_1px_3px_rgba(0,0,0,0.10)]',
  'shadow-[0_3px_8px_rgba(0,0,0,0.10)]',
  'shadow-[0_6px_16px_rgba(0,0,0,0.12)]',
  'shadow-[0_10px_24px_rgba(0,0,0,0.14)]',
  'shadow-[0_16px_38px_rgba(0,0,0,0.18)]',
  'shadow-[0_24px_56px_rgba(0,0,0,0.22)]',
];

interface PaperProps extends React.HTMLAttributes<HTMLDivElement> {
  elevation?: number;
  square?: boolean;
  children: React.ReactNode;
}

const Paper: React.FC<PaperProps> = ({
  elevation = 1,
  square = false,
  className = '',
  children,
  ...rest
}) => {
  const shadow = SHADOWS[Math.min(Math.max(elevation, 0), SHADOWS.length - 1)];
  return (
    <div
      className={`${shadow} ${square ? '' : 'rounded-xl'} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

export default Paper;
