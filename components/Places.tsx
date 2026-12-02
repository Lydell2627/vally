
import React, { useRef, useEffect, useState } from 'react';
import { PLACES } from '../constants';
import { useInView, motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AnimatedText from './AnimatedText';

interface PlacesProps {
  content?: any[];
}

// Fallback images if data is missing
const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=3840&auto=format&fit=crop", // Switzerland vibe
  "https://images.unsplash.com/photo-1499002238440-d264edd596ec?q=80&w=3840&auto=format&fit=crop", // Countryside
  "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?q=80&w=3840&auto=format&fit=crop", // Cinque Terre
  "https://images.unsplash.com/photo-1506929562872-bb421503ef21?q=80&w=3840&auto=format&fit=crop", // Beach
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=3840&auto=format&fit=crop"  // Ocean
];

const Places: React.FC<PlacesProps> = ({ content }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const placesData = content || PLACES;
  const isInView = useInView(containerRef, { amount: 0.1 });

  // Dream Spot Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dreamSpot, setDreamSpot] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isMobile, setIsMobile] = useState(false);

  // Phones get a stacked card layout instead of the pinned horizontal panels
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // --- GSAP SCROLL TRIGGER LOGIC ---
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    if (isMobile || window.matchMedia('(max-width: 767px)').matches) {
      ScrollTrigger.refresh();
      return;
    }

    if (!triggerRef.current || !containerRef.current) return;

    // Context for easy cleanup
    let ctx = gsap.context(() => {
      const panels = gsap.utils.toArray(".place-panel");
      const totalPanels = panels.length;

      // Guard: No panels found yet (SSR/hydration)
      if (totalPanels === 0) return;

      // --- 1. Setup Initial State ---
      gsap.set(panels, {
        zIndex: (i: number) => i + 1,
        // First panel visible, others off-screen right
        xPercent: (i: number) => i === 0 ? 0 : 100
      });

      // --- 2. Create Timeline ---
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerRef.current,
          pin: true,
          start: "top top",
          // The scroll length determines the speed. 
          end: () => "+=" + (totalPanels * 100) + "%",
          scrub: 1, // Smooth scrubbing
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });

      // --- 3. Animation Loop ---
      panels.forEach((panel: any, i: number) => {
        if (i === 0) return; // Skip first panel (it's the base)

        // Panel Slide In
        tl.to(panel, {
          xPercent: 0,
          ease: "none", // Linear movement tied to scroll
          duration: 1
        });

        // "Award Winning" Inner Animations (Parallax & Reveal)
        const img = panel.querySelector("img");
        const content = panel.querySelector(".place-content-inner");

        if (img) {
          // Image scales down from 1.2 to 1 and slides slightly to create parallax "window" effect
          tl.fromTo(img,
            { scale: 1.3, xPercent: 20 },
            { scale: 1, xPercent: 0, ease: "power2.out", duration: 1 },
            "<" // Start at same time as panel slide
          );
        }

        if (content) {
          // Text fades in and moves up slightly later
          tl.fromTo(content,
            { opacity: 0, x: 50 },
            { opacity: 1, x: 0, ease: "power2.out", duration: 0.5 },
            ">-0.3" // Start towards end of slide
          );
        }
      });

    }, triggerRef);

    return () => ctx.revert();
  }, [placesData, isMobile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dreamSpot.trim()) return;
    setIsSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'place', data: { response: dreamSpot } })
      });
      if (!res.ok) throw new Error('Suggestion could not be sent');
      setHasSubmitted(true);
      setTimeout(() => {
        setIsModalOpen(false);
        setHasSubmitted(false);
        setDreamSpot("");
      }, 2000);
    } catch (err) {
      console.error(err);
      setSubmitError('Could not send that. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const getImage = (place: any, index: number) => {
    if (place.image && place.image.trim() !== "") return place.image;
    return FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
  };

  return (
    <div ref={triggerRef} className="relative w-full bg-brand-dark overflow-hidden md:h-screen">

      {isMobile ? (
        /* MOBILE: stacked cards — image, then text below, nothing overlapped */
        <div className="px-5 pt-24 pb-20">
          <div className="mb-10">
            <h2 className="font-display text-3xl uppercase tracking-wider leading-none text-white">
              <span className="block"><AnimatedText text="The Whole World" stagger={0.05} distance={18} /></span>
              <span className="text-brand-red block">
                <AnimatedText text="With You" stagger={0.05} distance={18} delay={0.06} />
              </span>
            </h2>
            <p className="font-serif italic text-white/70 text-lg leading-relaxed mt-5 max-w-md">
              Why pick one place when I could do allll of it with you? Every city. Every detour.
              Every long way home. I&apos;d travel the whole world if I&apos;m doing it with you.
            </p>
            <div className="w-14 h-1 bg-brand-red mt-5" />
          </div>

          <div className="flex flex-col gap-12">
            {placesData.map((place, i) => (              <motion.article
                key={i}
                className="flex flex-col"
                initial={{ opacity: 0, y: 48 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="relative w-full aspect-[4/3] overflow-hidden rounded-2xl shadow-2xl">
                  <img
                    src={getImage(place, i)}
                    srcSet={place.imageSrcSet}
                    sizes="100vw"
                    alt={place.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 px-3 py-1 bg-brand-red text-white text-[10px] font-display uppercase tracking-widest rounded-sm">
                    Destination 0{i + 1}
                  </span>
                </div>

                <div className="pt-5">
                  {place.subtitle && (
                    <span className="font-serif italic text-brand-red text-lg block mb-1">
                      {place.subtitle}
                    </span>
                  )}
                  <h3 className="font-display text-3xl uppercase text-white leading-[0.95] mb-3">
                    <AnimatedText text={place.name} stagger={0.04} distance={14} />
                  </h3>
                  {place.description && (
                    <p className="font-serif text-base text-white/75 leading-relaxed italic border-l-2 border-brand-red pl-4">
                      {place.description}
                    </p>
                  )}
                </div>
              </motion.article>
            ))}
          </div>

          <p className="mt-10 font-serif italic text-white/60 text-base leading-relaxed">
            This isn&apos;t a shortlist. It&apos;s a promise. Anywhere in the world, as long as
            it&apos;s with you.
          </p>

          <button
            onClick={handleOpenModal}
            className="mt-8 w-full flex items-center justify-center gap-2 px-5 py-4 rounded-full bg-brand-red text-white shadow-xl active:scale-[0.98] transition-transform"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span className="font-display text-xs uppercase tracking-widest">Suggest a Spot</span>
          </button>
        </div>
      ) : (
        <>
          {/* Fixed Header */}
          <div className="absolute top-6 left-6 md:top-10 md:left-10 z-[60] pointer-events-none">
            <div className="bg-black/30 backdrop-blur-md border border-white/10 px-6 py-4 rounded-2xl shadow-2xl max-w-[290px]">
              <h2 className="font-display text-2xl md:text-3xl uppercase tracking-wider leading-none text-white">
                The Whole World<br />
                <span className="text-brand-red">With You</span>
              </h2>
              <p className="font-serif italic text-white/70 text-sm mt-3 leading-relaxed">
                Why pick one? I&apos;d travel the whole world if I&apos;m doing it with you.
              </p>
            </div>
          </div>

          {/* Main Container for GSAP Panels */}
          <div ref={containerRef} className="relative w-full h-full">

            {placesData.map((place, i) => (
              <div
                key={i}
                className="place-panel absolute inset-0 w-full h-full bg-brand-dark overflow-hidden flex flex-col md:flex-row shadow-[-50px_0_50px_-20px_rgba(0,0,0,0.5)]"
              >
                {/* Full Screen Background Image */}
                <div className="absolute inset-0 w-full h-full z-0">
                  <img
                    src={getImage(place, i)}
                    srcSet={place.imageSrcSet}
                    sizes="100vw"
                    alt={place.name}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                </div>

                {/* Content Overlay */}
                <div className="relative z-10 w-full h-full flex flex-col justify-end px-6 pt-8 pb-32 md:p-20 pointer-events-none">
                  <div className="place-content-inner max-w-4xl">
                    <div className="overflow-hidden mb-2">
                      <span className="inline-block px-3 py-1 bg-brand-red text-white text-xs font-display uppercase tracking-widest rounded-sm mb-4">
                        Destination 0{i + 1}
                      </span>
                    </div>

                    <div className="overflow-hidden pt-2">
                      <h1 className="font-display text-4xl md:text-[clamp(2.5rem,5vw,6rem)] uppercase text-white leading-[0.9] mb-4 drop-shadow-2xl break-words hyphens-auto w-full">
                        {place.name}
                      </h1>
                    </div>

                    <div className="overflow-hidden">
                      <p className="font-serif text-lg md:text-3xl text-white/90 max-w-2xl drop-shadow-lg leading-relaxed italic border-l-2 border-brand-red pl-6">
                        "{place.subtitle || 'Adventure'}: {place.description}"
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}

          </div>
        </>
      )}

      {/* Suggestion Button — desktop floating, mobile has its own CTA above */}
      <button
        onClick={handleOpenModal}
        className="hidden md:flex absolute bottom-8 right-8 z-[70] group items-center gap-2 px-5 py-3 rounded-full bg-brand-red/90 text-white backdrop-blur-md hover:bg-white hover:text-brand-red transition-all duration-300 shadow-xl"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M12 5v14M5 12h14" />
        </svg>
        <span className="hidden md:inline font-display text-xs uppercase tracking-widest">Suggest a Spot</span>
      </button>

      {/* --- MODAL FOR DREAM SPOT --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white text-brand-dark p-8 md:p-12 rounded-sm max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-300">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-brand-dark/30 hover:text-brand-red transition-colors"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>

            <h3 className="font-display text-4xl uppercase mb-2">Dream Spot?</h3>
            <p className="font-serif text-gray-600 mb-8 italic">Where should we go next?</p>

            {!hasSubmitted ? (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <input
                  type="text"
                  value={dreamSpot}
                  onChange={(e) => { setDreamSpot(e.target.value); if (submitError) setSubmitError(""); }}
                  placeholder="e.g. Iceland"
                  className="w-full border-b border-brand-dark/20 py-2 font-display text-xl outline-none focus:border-brand-red transition-colors bg-transparent placeholder:text-gray-300"
                  autoFocus
                />
                <button
                  disabled={isSubmitting || !dreamSpot.trim()}
                  className="mt-4 bg-brand-red text-white py-3 font-display uppercase tracking-widest hover:bg-brand-dark transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? "Sending..." : "Send Suggestion"}
                </button>
                {submitError && (
                  <p className="text-brand-red text-sm font-sans text-center">{submitError}</p>
                )}
              </form>
            ) : (
              <div className="text-center py-8">
                <p className="font-display text-2xl text-brand-red uppercase">Added to the list.</p>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default Places;
