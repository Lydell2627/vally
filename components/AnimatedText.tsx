'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface AnimatedTextProps {
  text: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  /** Distance (px) each word rises from. Smaller on mobile feels snappier. */
  distance?: number;
  once?: boolean;
}

/**
 * Word-by-word masked reveal. Each word slides up from a clipped line,
 * which reads far better on a phone than a whole block fading in.
 */
const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  className = '',
  wordClassName = '',
  delay = 0,
  stagger = 0.03,
  distance = 26,
  once = true,
}) => {
  const reduceMotion = useReducedMotion();
  const words = text.split(' ');

  return (
    <motion.span
      className={`inline-block ${className}`}
      initial="hidden"
      whileInView="show"
      viewport={{ once, margin: '-8% 0px' }}
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: reduceMotion ? 0 : stagger,
            delayChildren: delay,
          },
        },
      }}
    >
      {words.map((word, i) => (
        <span key={`${word}-${i}`} className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
          <motion.span
            className={`inline-block ${wordClassName}`}
            variants={{
              hidden: { y: reduceMotion ? 0 : distance, opacity: 0 },
              show: {
                y: 0,
                opacity: 1,
                transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
              },
            }}
          >
            {word}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
};

export default AnimatedText;
