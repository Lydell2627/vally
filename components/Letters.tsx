'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Paper from './Paper';
import { LETTERS, Letter } from '../constants';

interface LettersIntro {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}

interface LettersProps {
  content?: Letter[];
  intro?: LettersIntro;
}

const formatDate = (value?: string) => {
  if (!value) return 'Undated';
  const date = new Date(value.length <= 10 ? `${value}T12:00:00` : value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
};

const Letters: React.FC<LettersProps> = ({ content, intro }) => {
  const [selected, setSelected] = useState<Letter | null>(null);
  const letters = content && content.length > 0 ? content : LETTERS;

  const eyebrow = intro?.eyebrow || 'The words I keep';
  const heading = intro?.title || 'Letters For You';
  const subtitle =
    intro?.subtitle || "Some things are easier to write than say out loud. These are the ones I couldn't keep in any longer.";

  useEffect(() => {
    if (!selected) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  return (
    <section id="letters" className="relative py-24 md:py-32 px-6 md:px-12 bg-brand-light overflow-hidden">
      <div className="max-w-5xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-14 md:mb-20"
        >
          <span className="block font-serif italic text-brand-red text-2xl md:text-3xl mb-3">
            {eyebrow}
          </span>
          <h2 className="font-display text-5xl md:text-8xl uppercase tracking-tight leading-none">
            {heading}
          </h2>
          <p className="font-serif italic text-gray-600 text-lg md:text-xl max-w-xl mx-auto mt-6 leading-relaxed whitespace-pre-line">
            {subtitle}
          </p>
          <div className="w-24 h-1 bg-brand-dark/10 mx-auto mt-6" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
          {letters.map((letter, i) => (
            <motion.div
              key={letter.id || i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ type: 'spring', stiffness: 90, damping: 18, delay: Math.min(i * 0.08, 0.4) }}
              whileHover={{ y: -4 }}
              className={i % 2 === 0 ? 'md:-rotate-1' : 'md:rotate-1'}
            >
              <Paper
                elevation={3}
                className="h-full flex flex-col p-7 md:p-9 bg-[#fbf7ec] border border-black/5"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="font-serif italic text-brand-red text-sm md:text-base">
                    {formatDate(letter.date)}
                  </span>
                  <span className="w-9 h-9 shrink-0 rounded-full bg-brand-red text-white flex items-center justify-center text-sm shadow-md">
                    ❤
                  </span>
                </div>

                <h3 className="font-display text-2xl md:text-3xl uppercase leading-[0.95] mt-5 text-brand-dark">
                  {letter.title}
                </h3>

                <p className="font-serif italic text-gray-700 text-lg leading-relaxed mt-4 whitespace-pre-line line-clamp-4 flex-1">
                  {letter.body}
                </p>

                <button
                  onClick={() => setSelected(letter)}
                  className="mt-6 self-start inline-flex items-center gap-2 font-display text-[11px] uppercase tracking-[0.2em] text-brand-red hover:text-brand-dark transition-colors"
                >
                  Read the letter
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              </Paper>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            key="letter-overlay"
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 140, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl"
            >
              <Paper
                elevation={6}
                square
                className="relative max-h-[86vh] overflow-y-auto bg-[#fdfaf3] text-brand-dark p-7 md:p-14"
              >
                <button
                  onClick={() => setSelected(null)}
                  aria-label="Close letter"
                  className="absolute top-4 right-4 md:top-6 md:right-6 text-brand-dark/40 hover:text-brand-red transition-colors"
                >
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>

                <p className="font-serif italic text-brand-red text-sm md:text-base">
                  {formatDate(selected.date)}
                </p>
                <h2 className="font-display text-3xl md:text-5xl uppercase leading-[0.95] mt-2 pr-8">
                  {selected.title}
                </h2>
                <div className="w-16 h-1 bg-brand-red mt-5 mb-7" />

                <div className="space-y-5">
                  {selected.body
                    .split(/\n+/)
                    .filter((p) => p.trim())
                    .map((paragraph, idx) => (
                      <p key={idx} className="font-serif text-lg md:text-xl leading-[1.75] text-brand-dark/85">
                        {paragraph}
                      </p>
                    ))}
                </div>

                {selected.signature && (
                  <p className="font-serif italic text-xl md:text-2xl text-brand-red mt-9">
                    {selected.signature}
                  </p>
                )}
              </Paper>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Letters;
