
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useInView } from 'motion/react';
import Marquee from './Marquee';
import { useAudio } from './AudioProvider';
import { UI_SFX } from '../constants';

interface Sticker {
  id: number;
  url: string;
  x: number;
  y: number;
  rotation: number;
}

interface ProposalProps {
  reactions?: {
    reactionImages: string[];
    reactionSounds: string[];
  };
}

const Proposal: React.FC<ProposalProps> = ({ reactions }) => {
  const [hasSaidYes, setHasSaidYes] = useState(false);
  const [noCount, setNoCount] = useState(0);
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [startDate, setStartDate] = useState('');
  const [datePinned, setDatePinned] = useState(false);

  // Load persisted noCount from server on mount
  useEffect(() => {
    fetch('/api/metrics')
      .then(res => res.json())
      .then(data => {
        if (data.noCount) setNoCount(data.noCount);
        if (data.hasSaidYes) setHasSaidYes(true);
      })
      .catch(() => { });
  }, []);

  // Default the start date to today, or restore a previously pinned day
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    try {
      const saved = localStorage.getItem('vally_yes_at');
      if (saved) {
        setStartDate(saved.slice(0, 10));
        setDatePinned(true);
        setHasSaidYes(true);
      } else {
        setStartDate(today);
        if (localStorage.getItem('vally_said_yes') === '1') setHasSaidYes(true);
      }
    } catch {
      setStartDate(today);
    }
  }, []);

  // Audio
  const containerRef = useRef(null);
  const { playSfx } = useAudio();
  const isInView = useInView(containerRef, { amount: 0.5 });

  // One-shot celebration for the "Yes" moment
  const burst = useMemo(() => {
    const symbols = ['❤', '💖', '✨', '♥', '✦'];
    return Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 420,
      y: -160 - Math.random() * 460,
      rotate: (Math.random() - 0.5) * 160,
      delay: Math.random() * 0.5,
      duration: 1.8 + Math.random() * 1.6,
      size: 18 + Math.random() * 28,
      symbol: symbols[Math.floor(Math.random() * symbols.length)],
    }));
  }, []);

  const handleYes = () => {
    playSfx(UI_SFX.SUCCESS, 0.6); // Louder chime
    setHasSaidYes(true);

    try {
      localStorage.setItem('vally_said_yes', '1');
    } catch { }

    // Let the footer update immediately, before the date is pinned
    window.dispatchEvent(new Event('vally-yes'));

    // Track yes-click in metrics (triggers email notification)
    fetch('/api/metrics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'yes-click',
        data: { noCount: noCount }
      })
    }).catch(e => console.error("Failed to save yes-click", e));

    // Also save to submissions for the record
    fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'proposal',
        data: { answer: 'YES', noCount: noCount }
      })
    }).catch(e => console.error("Failed to save proposal response", e));
  };

  const pinDate = () => {
    if (!startDate) return;
    const iso = new Date(`${startDate}T12:00:00`).toISOString();

    try {
      localStorage.setItem('vally_yes_at', iso);
      localStorage.setItem('vally_said_yes', '1');
      window.dispatchEvent(new Event('vally-yes'));
    } catch { }

    setDatePinned(true);
    playSfx(UI_SFX.CLICK);

    fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'proposal',
        data: { answer: 'YES', startDate: iso, noCount: noCount }
      })
    }).catch(() => { });
  };

  const handleNo = () => {
    // Play sound (Random from CMS or default)
    if (reactions?.reactionSounds?.length) {
      const soundUrl = reactions.reactionSounds[Math.floor(Math.random() * reactions.reactionSounds.length)];
      if (soundUrl) {
        const audio = new Audio(soundUrl);
        audio.play().catch(e => console.warn("Audio play failed", e));
      }
    } else {
      playSfx(UI_SFX.CLICK);
    }

    // Add Sticker
    if (reactions?.reactionImages?.length) {
      const stickerUrl = reactions.reactionImages[Math.floor(Math.random() * reactions.reactionImages.length)];
      const newSticker: Sticker = {
        id: Date.now(),
        url: stickerUrl,
        x: Math.random() * 80 + 10, // 10% to 90%
        y: Math.random() * 80 + 10,
        rotation: Math.random() * 40 - 20 // -20 to 20 deg
      };
      setStickers(prev => [...prev, newSticker]);
    }

    setNoCount(prev => prev + 1);

    // Persist the no-click to metrics
    fetch('/api/metrics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'no-click' })
    }).catch(() => { });
  };

  const getNoButtonText = () => {
    const texts = [
      "Nooo",
      "Wait, reallyyy?",
      "Read the fine print!",
      "I'll get you coffeeee",
      "I'm not going anywhereee",
      "Be mine?",
      "Pleaseee?"
    ];
    return texts[Math.min(noCount, texts.length - 1)];
  };

  const getYesButtonSize = () => {
    return Math.min(1 + noCount * 0.2, 3); // Cap scaling at 3x
  };

  return (
    <section id="proposal" ref={containerRef} className="relative min-h-screen bg-brand-red flex flex-col justify-between overflow-hidden py-20">
      <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
        <h1 className="font-display text-[40vw] text-white leading-none">MINE</h1>
      </div>

      {/* Stickers Overlay */}
      <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden">
        <AnimatePresence>
          {stickers.map(sticker => (
            <motion.img
              key={sticker.id}
              initial={{ scale: 0, opacity: 0, rotate: 0 }}
              animate={{ scale: 1, opacity: 1, rotate: sticker.rotation }}
              src={sticker.url}
              className="absolute w-32 h-32 md:w-48 md:h-48 object-contain drop-shadow-2xl"
              style={{ left: `${sticker.x}%`, top: `${sticker.y}%` }}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Celebration burst on YES */}
      <AnimatePresence>
        {hasSaidYes && (
          <div className="absolute inset-0 z-40 pointer-events-none overflow-hidden">
            {burst.map((p) => (
              <motion.span
                key={p.id}
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                animate={{ opacity: 0, x: p.x, y: p.y, scale: 1.15, rotate: p.rotate }}
                transition={{ duration: p.duration, delay: p.delay, ease: 'easeOut' }}
                className="absolute left-1/2 top-1/2 text-white select-none"
                style={{ fontSize: p.size }}
              >
                {p.symbol}
              </motion.span>
            ))}
          </div>
        )}
      </AnimatePresence>

      <div className="z-10 w-full">
        <Marquee text="BE MINE?" className="text-white" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center z-20 px-4 text-center">
        <AnimatePresence mode="wait">
          {!hasSaidYes ? (
            <motion.div
              key="question"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="flex flex-col items-center gap-8 md:gap-12"
            >
              <h2 className="font-serif italic text-2xl md:text-5xl text-white">
                So, what do you say?
              </h2>

              <div className="relative">
                <motion.div
                  aria-hidden
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 md:w-80 md:h-80 rounded-full bg-white/25 blur-3xl"
                  animate={{ scale: [1, 1.3, 1], opacity: [0.35, 0.65, 0.35] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                />
                <h1 className="relative font-display text-5xl md:text-8xl text-white uppercase leading-none">
                  Be mine.
                </h1>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-6 mt-8 w-full md:w-auto px-6 md:px-0">
                <motion.button
                  onClick={handleYes}
                  onMouseEnter={() => playSfx(UI_SFX.HOVER)}
                  style={{ scale: getYesButtonSize() }}
                  whileHover={{ scale: getYesButtonSize() * 1.1 }}
                  whileTap={{ scale: getYesButtonSize() * 0.95 }}
                  className="bg-white text-brand-red px-12 py-4 font-display text-lg md:text-3xl uppercase tracking-wider hover:bg-brand-gray transition-colors rounded-sm shadow-xl w-full md:w-auto"
                >
                  YESSS, I'M YOURS
                </motion.button>

                <motion.button
                  onClick={handleNo}
                  onMouseEnter={() => playSfx(UI_SFX.HOVER)}
                  whileHover={{ x: [0, -10, 10, -10, 10, 0] }}
                  whileTap={{ x: [0, -10, 10, -10, 10, 0] }}
                  className="bg-transparent border-2 border-white text-white px-8 py-4 font-display text-lg md:text-xl uppercase tracking-wider hover:bg-white/10 transition-colors rounded-sm w-full md:w-auto"
                >
                  {getNoButtonText()}
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-6 md:gap-8"
            >
              <h1 className="font-display text-6xl md:text-[10rem] text-white leading-none">
                IT'S OFFICIAL
              </h1>
              <p className="font-serif italic text-xl md:text-4xl text-white opacity-90 max-w-2xl px-4">
                You just made me the happiest guy alive. <br /> It's you and me now, forreeal.
              </p>
              <div className="mt-8">
                <div className="bg-white p-4 rotate-3 shadow-2xl">
                  <p className="font-display text-brand-dark text-lg md:text-xl uppercase">ADMIT ONE: WORLD'S BEST GIRLFRIEND</p>
                </div>
              </div>

              {!datePinned ? (
                <div className="mt-4 w-full max-w-sm rounded-xl border border-white/20 bg-white/10 backdrop-blur-md p-5 md:p-6">
                  <p className="font-serif italic text-white/90 text-lg md:text-xl mb-4">
                    When should we start counting?
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="date"
                      value={startDate}
                      max={new Date().toISOString().slice(0, 10)}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="flex-1 bg-black/20 border border-white/20 rounded-sm px-3 py-3 text-white font-display uppercase tracking-wider text-sm outline-none focus:border-white/60 [color-scheme:dark]"
                    />
                    <button
                      onClick={pinDate}
                      disabled={!startDate}
                      className="bg-white text-brand-red px-6 py-3 font-display uppercase tracking-wider text-sm rounded-sm hover:bg-brand-gray transition-colors disabled:opacity-40"
                    >
                      Pin our day
                    </button>
                  </div>
                  <p className="text-white/50 text-xs mt-3 font-sans">
                    Pick the day you want us to count from.
                  </p>
                </div>
              ) : (
                <p className="font-serif italic text-white/70 text-base md:text-lg mt-2">
                  Counting from{' '}
                  {startDate
                    ? new Date(`${startDate}T12:00:00`).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })
                    : 'today'}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="z-10 w-full mt-auto">
        <Marquee text="JUST US" reverse className="text-white" />
      </div>
    </section>
  );
};

export default Proposal;
