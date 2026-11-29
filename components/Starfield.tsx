'use client';

import React, { useEffect, useState } from 'react';

interface Star {
  id: number;
  left: number;
  top: number;
  size: number;
  delay: number;
  duration: number;
  opacity: number;
}

const Starfield: React.FC = () => {
  const [stars, setStars] = useState<Star[]>([]);

  useEffect(() => {
    setStars(
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 4 + Math.random() * 10,
        delay: Math.random() * 6,
        duration: 2.4 + Math.random() * 3.6,
        opacity: 0.25 + Math.random() * 0.5,
      }))
    );
  }, []);

  if (!stars.length) return null;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[5] overflow-hidden mix-blend-screen">
      {stars.map((star) => (
        <span
          key={star.id}
          className="twinkle absolute font-serif leading-none text-white"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            fontSize: star.size,
            opacity: star.opacity,
            animationDelay: `${star.delay}s`,
            animationDuration: `${star.duration}s`,
          }}
        >
          ✦
        </span>
      ))}
    </div>
  );
};

export default Starfield;
