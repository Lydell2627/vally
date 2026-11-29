
import React, { useRef, useState, useEffect, useMemo } from 'react';
import { MILESTONES, Milestone } from '../constants';
import { motion, useScroll, useTransform, MotionValue, useInView } from 'motion/react';
import Lightbox from './Lightbox';

// --- Detect mobile once (SSR-safe) ---
const useIsMobile = () => {
  return useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  }, []);
};

// --- Parallax Layer (Desktop only) ---

interface LayerProps {
  children: React.ReactNode;
  className?: string;
  depth?: number;
  scrollYProgress: MotionValue<number>;
}

const ParallaxLayer: React.FC<LayerProps> = ({ children, className = "", depth = 0, scrollYProgress }) => {
  const isMobile = useIsMobile();

  // Mobile: no transforms, just a static wrapper
  const effectiveDepth = isMobile ? 0 : depth;
  const yRange = effectiveDepth * 100;
  const y = useTransform(scrollYProgress, [0, 1], [0, -yRange]);
  const scale = effectiveDepth < 0 ? useTransform(scrollYProgress, [0, 1], [1, 1.1]) : 1;

  // On mobile, skip motion.div entirely for zero overhead
  if (isMobile) {
    return (
      <div className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <motion.div style={{ y, scale }} className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}>
      {children}
    </motion.div>
  );
};

// --- Description preview box with expand toggle ---

const DescriptionBox: React.FC<{ text: string; dark?: boolean; className?: string }> = ({
  text,
  dark = false,
  className = '',
}) => {
  const [expanded, setExpanded] = useState(false);
  const needsToggle = text.trim().length > 160;

  return (
    <div
      className={`relative w-full max-w-md rounded-xl border p-4 md:p-5 text-left ${
        dark
          ? 'border-white/15 bg-white/[0.04]'
          : 'border-brand-dark/10 bg-white/70 shadow-[0_8px_30px_-18px_rgba(0,0,0,0.35)]'
      } md:max-h-[42vh] md:overflow-y-auto ${className}`}
    >
      <p
        className={`font-serif text-lg md:text-xl italic leading-relaxed whitespace-pre-line ${
          dark ? 'text-white/85' : 'text-brand-dark/85'
        } ${!expanded && needsToggle ? 'line-clamp-3' : ''}`}
      >
        {text}
      </p>

      {needsToggle && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((prev) => !prev);
          }}
          className={`mt-4 inline-flex items-center gap-2 font-display text-[11px] md:text-xs uppercase tracking-[0.2em] transition-colors ${
            dark ? 'text-brand-red hover:text-white' : 'text-brand-red hover:text-brand-dark'
          }`}
        >
          {expanded ? 'Show less' : 'Read the full story'}
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      )}
    </div>
  );
};

// --- Milestone Card ---

interface MilestoneCardProps {
  milestone: Milestone;
  index: number;
  layoutType: number;
  onClick: () => void;
  total: number;
}

const MilestoneCard: React.FC<MilestoneCardProps> = ({ milestone, index, layoutType, onClick, total }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  return (
    <div
      ref={containerRef}
      // MOBILE: relative positioning, natural flow, 100dvh for address bar
      // DESKTOP: sticky stacking with fixed h-screen
      className="min-h-[100dvh] md:sticky md:top-0 md:h-screen w-full overflow-hidden flex flex-col justify-center bg-brand-light border-b border-brand-dark/5"
      style={{ zIndex: index + 1, touchAction: 'pan-y' }}
    >
      {/* === LAYOUT 1: Background Image + Foreground Content === */}
      {layoutType === 0 && (
        <>
          {/* Background (desktop: parallax, mobile: static) */}
          <ParallaxLayer scrollYProgress={scrollYProgress} depth={-2} className="z-0">
            <div className="w-full h-full flex items-center justify-center opacity-10 md:opacity-25">
              <img src={milestone.backgroundImage || milestone.image} srcSet={milestone.backgroundImageSrcSet || milestone.imageSrcSet} sizes="100vw" alt="" loading="lazy" decoding="async" className="w-[120%] h-[120%] object-cover grayscale" />
            </div>
          </ParallaxLayer>

          <div className="relative z-10 container mx-auto px-5 md:px-12 flex flex-col md:flex-row items-center justify-center min-h-full py-8 md:py-0 gap-5 md:gap-20">
            {/* Image */}
            <motion.div
              className="w-full md:w-1/2 cursor-pointer group order-1 md:order-1"
              onClick={onClick}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="relative overflow-hidden rounded-sm shadow-2xl md:rotate-2 md:group-hover:rotate-0 transition-transform duration-500 w-full h-[45vh] md:h-auto md:max-h-[80vh]">
                {milestone.primaryMedia === 'video' && milestone.videoUrl ? (
                  <motion.video
                    src={milestone.videoUrl}
                    poster={milestone.image || undefined}
                    muted
                    loop
                    autoPlay
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                   
                  />
                ) : (
                  <motion.img src={milestone.image} srcSet={milestone.imageSrcSet} sizes="(max-width: 768px) 100vw, 50vw" loading="lazy" decoding="async" alt={milestone.title} className="w-full h-full object-cover" />
                )}
              </div>
            </motion.div>

            {/* Text */}
            <motion.div
              className="w-full md:w-1/2 text-center md:text-left order-2 md:order-2"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <span className="font-serif italic text-xl md:text-3xl text-brand-red mb-1 block">({milestone.year})</span>
              <h2 className="font-display text-4xl md:text-8xl text-brand-dark uppercase leading-[0.9] mb-3 md:mb-6">
                {milestone.title}
              </h2>
              <DescriptionBox text={milestone.description} className="mx-auto md:mx-0" />
            </motion.div>
          </div>
        </>
      )}

      {/* === LAYOUT 2: Image + Text Side by Side === */}
      {layoutType === 1 && (
        <div className="relative w-full min-h-full bg-[#f0f0f0]">
          {/* Background (desktop only) */}
          {milestone.backgroundImage && (
            <ParallaxLayer scrollYProgress={scrollYProgress} depth={-0.5} className="z-0 hidden md:block">
              <motion.img src={milestone.backgroundImage} srcSet={milestone.backgroundImageSrcSet} sizes="100vw" loading="lazy" decoding="async" alt="" className="w-full h-full object-cover opacity-20 blur-sm" />
            </ParallaxLayer>
          )}
          {!milestone.backgroundImage && (
            <ParallaxLayer scrollYProgress={scrollYProgress} depth={-0.5} className="z-0 hidden md:block">
              <div className="absolute right-0 top-1/4 w-[50vw] h-[50vw] bg-white rounded-full blur-[100px] opacity-60" />
            </ParallaxLayer>
          )}

          <div className="relative z-10 min-h-full flex flex-col md:flex-row items-center justify-center px-5 md:px-24 py-8 md:py-0 gap-5 md:gap-12">
            {/* Text */}
            <div className="md:w-1/2 text-center md:text-right flex flex-col justify-center order-2 md:order-1 w-full z-20">
              <span className="font-serif italic text-xl md:text-2xl text-brand-red mb-1 block">{milestone.category}</span>
              <h2 className="font-display text-4xl md:text-8xl text-brand-dark uppercase leading-[0.9] mb-3 md:mb-6">{milestone.title}</h2>
              <DescriptionBox text={milestone.description} className="ml-auto mr-auto md:mr-0" />
            </div>

            {/* Image */}
            <div
              className="w-full md:w-1/2 h-[45vh] md:h-[80vh] relative order-1 md:order-2 cursor-pointer group overflow-hidden shadow-2xl border-4 border-white"
              onClick={onClick}
            >
              {milestone.primaryMedia === 'video' && milestone.videoUrl ? (
                <motion.video
                  src={milestone.videoUrl}
                  poster={milestone.image || undefined}
                  muted
                  loop
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                 
                />
              ) : (
                <motion.img
                 
                  src={milestone.image}
                  srcSet={milestone.imageSrcSet}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  loading="lazy"
                  decoding="async"
                  alt={milestone.title}
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* === LAYOUT 3: Split — Full portrait photo + text === */}
      {layoutType === 2 && (
        <div className="relative w-full min-h-full bg-brand-dark text-white flex flex-col md:flex-row">
          {/* Photo side — full height, no crop */}
          <div className="relative w-full md:w-1/2 h-[55vh] md:h-full order-1 md:order-2 cursor-pointer group flex items-center justify-center p-4 md:p-8" onClick={onClick}>
            {/* Blurred fill behind portrait photo */}
            <img
              src={milestone.backgroundImage || milestone.image}
              srcSet={milestone.backgroundImageSrcSet || milestone.imageSrcSet}
              sizes="100vw"
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-40"
            />
            {/* Framed portrait photo */}
            <div className="relative z-10 w-full h-full border-4 md:border-[6px] border-white/80 shadow-2xl overflow-hidden">
              {milestone.primaryMedia === 'video' && milestone.videoUrl ? (
                <video
                  src={milestone.videoUrl}
                  poster={milestone.image || undefined}
                  muted
                  loop
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={milestone.image}
                  srcSet={milestone.imageSrcSet}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  loading="lazy"
                  decoding="async"
                  alt={milestone.title}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            {/* Mobile: bottom gradient for text readability */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-brand-dark to-transparent md:hidden z-20" />
          </div>

          {/* Text side */}
          <div className="relative w-full md:w-1/2 flex-1 md:h-full flex flex-col justify-end md:justify-center px-6 md:px-16 py-8 md:py-0 order-2 md:order-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="max-w-lg"
            >
              <span className="font-serif italic text-xl md:text-3xl text-brand-red mb-2 block">({milestone.year})</span>
              <h2 className="font-display text-4xl md:text-8xl uppercase leading-[0.85] mb-4 md:mb-6">
                {milestone.category}
              </h2>
              <h3 className="font-display text-2xl md:text-4xl uppercase mb-2 md:mb-4 text-white/90">{milestone.title}</h3>
              <DescriptionBox text={milestone.description} dark className="mb-4 md:mb-8" />
              <div className="text-sm uppercase tracking-widest text-brand-red cursor-pointer hover:text-white transition-colors" onClick={onClick}>
                Tap to view memory →
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Main Milestones Section ---

interface MilestonesProps {
  content?: Milestone[];
}

const Milestones: React.FC<MilestonesProps> = ({ content }) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { amount: 0.1 });

  const milestonesData = content && content.length > 0 ? content : MILESTONES;

  // Compute layout types: special → Layout 2, non-special → cycle 0, 1
  const layoutTypes = useMemo(() => {
    let nonSpecialCount = 0;
    return milestonesData.map((m) => {
      if (m.isSpecial) return 2;
      const layout = nonSpecialCount % 2;
      nonSpecialCount++;
      return layout;
    });
  }, [milestonesData]);

  return (
    <section id="memories" ref={containerRef} className="relative w-full bg-brand-light">
      <div className="relative flex flex-col w-full">
        {milestonesData.map((milestone, index) => (
          // MOBILE: no snap classes, clean flow
          // DESKTOP: snap-start for premium magnetic feel
          <div key={milestone.id || index} className="relative md:snap-start md:snap-always">
            <MilestoneCard
              milestone={milestone}
              index={index}
              layoutType={layoutTypes[index]}
              total={milestonesData.length}
              onClick={() => setSelectedIndex(index)}
            />
          </div>
        ))}
      </div>

      <Lightbox
        selectedIndex={selectedIndex}
        milestones={milestonesData}
        onClose={() => setSelectedIndex(null)}
        onChange={(index) => setSelectedIndex(index)}
      />
    </section>
  );
};

export default Milestones;
