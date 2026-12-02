
import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';

const Footer: React.FC = () => {
  const [hasSaidYes, setHasSaidYes] = useState(false);
  const [yesAt, setYesAt] = useState<string | null>(null);
  const [daysTogether, setDaysTogether] = useState<number | null>(null);

  // Check proposal status from the API
  useEffect(() => {
    let localDate: string | null = null;
    let saidYes = false;
    try {
      localDate = localStorage.getItem('vally_yes_at');
      saidYes = localStorage.getItem('vally_said_yes') === '1' || !!localDate;
    } catch { }

    if (saidYes) setHasSaidYes(true);
    if (localDate) setYesAt(localDate);

    fetch('/api/metrics')
      .then(res => res.json())
      .then(data => {
        if (data.hasSaidYes) {
          setHasSaidYes(true);
          // Her own pinned date takes priority over the click timestamp
          if (!localDate && data.yesClickedAt) setYesAt(data.yesClickedAt);
        }
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    if (!yesAt) return;
    const days = Math.max(1, Math.floor((Date.now() - new Date(yesAt).getTime()) / 86400000) + 1);
    setDaysTogether(days);
  }, [yesAt]);

  // Live update when she taps YES in the same session
  useEffect(() => {
    const onYes = () => {
      setHasSaidYes(true);
      try {
        const local = localStorage.getItem('vally_yes_at');
        if (local) setYesAt(local);
      } catch { }
    };
    window.addEventListener('vally-yes', onYes);
    return () => window.removeEventListener('vally-yes', onYes);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="relative bg-brand-dark text-white pt-16 md:pt-32 pb-[calc(2rem+env(safe-area-inset-bottom))] overflow-hidden border-t border-white/10 z-20">

      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-brand-red/5 rounded-full blur-[120px]" />
        <div className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] bg-brand-red/5 rounded-full blur-[120px]" />
      </div>

      <div className="container mx-auto px-6 md:px-12 relative z-10">
        <div className="flex flex-col md:flex-row justify-between gap-10 md:gap-12 mb-14 md:mb-24">

          {/* Left: Branding & CTA */}
          <div className="md:w-1/2">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="font-display text-5xl md:text-7xl uppercase leading-[0.9] mb-6 md:mb-8"
            >
              {hasSaidYes ? (
                <>It's<br /><span className="text-brand-red">Official! 💖</span></>
              ) : (
                <>This is<br /><span className="text-brand-red">The Next Chapter.</span></>
              )}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="font-serif text-lg md:text-2xl text-white/60 max-w-md italic"
            >
              {hasSaidYes
                ? "She said yes. Best chapter starts now."
                : "The dates were just the intro. This is the part I actually wanted."
              }
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              onClick={scrollToTop}
              className="inline-flex items-center gap-4 mt-8 md:mt-12 group cursor-pointer"
            >
              <div className="w-12 h-12 md:w-16 md:h-16 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-brand-red group-hover:border-brand-red transition-all duration-500">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="group-hover:-translate-y-1 transition-transform duration-500">
                  <path d="M12 19V5M5 12l7-7 7 7" />
                </svg>
              </div>
              <span className="font-display uppercase tracking-widest text-xs md:text-sm group-hover:translate-x-2 transition-transform duration-300">Back to Top</span>
            </motion.div>
          </div>

          {/* Right: Info Grid */}
          <div className="w-full md:w-1/3 grid grid-cols-2 gap-6 md:gap-8">
            <div>
              <h3 className="font-display text-sm uppercase tracking-widest text-brand-red mb-5 md:mb-6">Navigation</h3>
              <ul className="space-y-3 md:space-y-4 font-serif text-base md:text-lg text-white/60">
                <li className="hover:text-white transition-colors cursor-pointer" onClick={() => scrollToSection('home')}>Home</li>
                <li className="hover:text-white transition-colors cursor-pointer" onClick={() => scrollToSection('memories')}>Memories</li>
                <li className="hover:text-white transition-colors cursor-pointer" onClick={() => scrollToSection('letters')}>Letters</li>
                <li className="hover:text-white transition-colors cursor-pointer" onClick={() => scrollToSection('future')}>Future</li>
                <li className="hover:text-white transition-colors cursor-pointer" onClick={() => scrollToSection('proposal')}>Proposal</li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm uppercase tracking-widest text-brand-red mb-5 md:mb-6">Connect</h3>
              <ul className="space-y-3 md:space-y-4 font-serif text-base md:text-lg text-white/60">
                <li><a href="https://www.instagram.com/lydellldsouzaa?igsh=MTVtbDczNXNlcXlrdQ%3D%3D&utm_source=qr" className="hover:text-white transition-colors">Instagram</a></li>
                <li><a href="https://open.spotify.com/playlist/7HFXYmCv2e715KwRqRMl2A?si=cce034bce0fe4f84" className="hover:text-white transition-colors">Spotify</a></li>
                <li><a href="https://wa.me/918970689128" className="hover:text-white transition-colors">Message Me</a></li>
              </ul>
              <div className="mt-6 md:mt-8 p-3 md:p-4 bg-white/5 rounded-lg border border-white/10">
                <p className="text-[10px] md:text-xs uppercase tracking-widest text-white/40 mb-1">Status</p>
                <div className="flex items-center gap-2">
                  {hasSaidYes ? (
                    <>
                      <span className="w-2 h-2 bg-brand-red rounded-full animate-pulse" />
                      <span className="font-display text-xs md:text-sm">She said yes! 💖</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span className="font-display text-xs md:text-sm">Waiting for you</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Days since she said yes */}
        {hasSaidYes && daysTogether && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="border-t border-white/10 py-10 md:py-14 mb-4 flex flex-col md:flex-row items-center justify-between gap-6"
          >
            <div className="text-center md:text-left">
              <p className="text-[10px] uppercase tracking-[0.4em] text-white/40 mb-1">Officially us since</p>
              <p className="font-serif italic text-white/70 text-lg">
                {new Date(yesAt as string).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>
            <div className="font-display text-6xl md:text-8xl leading-none text-white">
              DAY <span className="text-brand-red">{daysTogether}</span>
            </div>
          </motion.div>
        )}

        {/* Footer Bottom / Big Text */}
        <div className="border-t border-white/10 pt-8 md:pt-10">
          <div aria-hidden className="text-center pointer-events-none select-none overflow-hidden">
            <span className="font-display text-[24vw] md:text-[11vw] leading-[0.72] uppercase text-white/[0.06] whitespace-nowrap">
              Vally
            </span>
          </div>

          <div className="mt-4 md:mt-6 flex flex-col items-center gap-2 md:flex-row md:justify-between md:gap-0">
            <p className="font-display text-xs md:text-sm tracking-widest text-white/40 text-center md:text-left">
              EST. {new Date().getFullYear()} © JUST US
            </p>
            <p className="font-serif italic text-white/40 text-center md:text-right">
              Designed with hope.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
