'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Heart {
  id: number;
  x: number;
  y: number;
  size: number;
  rotation: number;
  tint: string;
  drift: number;
}

const TINTS = ['#ffffff', '#ffd7dc', '#ffb3bd', '#ff8a99'];

const TapHearts: React.FC = () => {
  const [hearts, setHearts] = useState<Heart[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let nextId = 0;

    const spawn = (e: TouchEvent) => {
      const touch = e.touches[0] || e.changedTouches[0];
      if (!touch) return;

      const heart: Heart = {
        id: nextId++,
        x: touch.clientX,
        y: touch.clientY,
        size: 14 + Math.random() * 16,
        rotation: (Math.random() - 0.5) * 40,
        tint: TINTS[Math.floor(Math.random() * TINTS.length)],
        drift: (Math.random() - 0.5) * 60,
      };

      setHearts((prev) => [...prev.slice(-14), heart]);
    };

    window.addEventListener('touchstart', spawn, { passive: true });
    return () => window.removeEventListener('touchstart', spawn);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[9998] overflow-hidden">
      <AnimatePresence>
        {hearts.map((heart) => (
          <motion.span
            key={heart.id}
            initial={{ opacity: 0.95, scale: 0.4, x: 0, y: 0, rotate: heart.rotation }}
            animate={{ opacity: 0, scale: 1.25, x: heart.drift, y: -110, rotate: heart.rotation * 2 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            onAnimationComplete={() => setHearts((prev) => prev.filter((h) => h.id !== heart.id))}
            className="absolute select-none"
            style={{
              left: heart.x,
              top: heart.y,
              fontSize: heart.size,
              color: heart.tint,
              transform: 'translate(-50%, -50%)',
              textShadow: '0 0 12px rgba(255,255,255,0.55)',
            }}
          >
            ❤
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default TapHearts;
