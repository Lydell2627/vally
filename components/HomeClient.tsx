'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import Hero from './Hero';
import Narrative from './Narrative';
import Milestones from './Milestones';
import Proposal from './Proposal';
import Marquee from './Marquee';
import FutureMemories from './FutureMemories';
import TermsAndConditions from './TermsAndConditions';
import Places from './Places';
import Preloader from './Preloader';
import AudioPlayer from './AudioPlayer';
import TapHearts from './TapHearts';
import AmbientBackground from './AmbientBackground';
import WhyILikeYou from './WhyILikeYou';
import Letters from './Letters';
import Footer from './Footer';
import { AudioProvider } from './AudioProvider';

interface HomeClientProps {
  cmsData: any;
  audioConfig: any;
}

export default function HomeClient({ cmsData, audioConfig }: HomeClientProps) {
  const [loading, setLoading] = useState(true);

  // Visit /?reset=1 to clear the local proposal state (YES + pinned date)
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('reset') === '1') {
        localStorage.removeItem('vally_said_yes');
        localStorage.removeItem('vally_yes_at');
        url.searchParams.delete('reset');
        window.location.replace(url.pathname + url.search + url.hash);
      }
    } catch { }
  }, []);

  return (
    <AudioProvider audioConfig={audioConfig}>
      <main className="w-full bg-brand-light text-brand-dark min-h-screen selection:bg-brand-red selection:text-white">

        <AnimatePresence>
          {loading && <Preloader onComplete={() => setLoading(false)} />}
        </AnimatePresence>

        {!loading && (
          <>
            <AudioPlayer />
            <TapHearts />
            <AmbientBackground />

            <div id="home" className="fixed inset-0 z-0 w-full h-full">
              <Hero content={cmsData?.hero} />
            </div>

            <div className="relative z-10 flex flex-col mt-[100dvh]">
              {/* Removed overflow-hidden to allow sticky positioning in Milestones */}
              <div className="animate-gradient-subtle rounded-t-[3rem] shadow-[0_-25px_50px_-12px_rgba(0,0,0,0.3)] pt-24 md:pt-32 pb-0 bg-brand-light">

                <Narrative content={cmsData?.narrative} />

                <div className="py-24 border-t border-brand-dark/5">
                  <Marquee text="THE STORY SO FAR" className="text-brand-red" />
                </div>

                <div id="memories">
                  <Milestones content={cmsData?.milestones} />
                </div>

                <WhyILikeYou content={cmsData?.whyILikeYou} closing={cmsData?.whyClosing} />

                <Letters content={cmsData?.letters} intro={cmsData?.lettersIntro} />

                {/* Dark Sections Group */}
                <div className="bg-brand-dark text-white relative z-20">
                  <div id="future">
                    <FutureMemories content={cmsData?.futureMemories} gallery={cmsData?.futureGallery} />
                  </div>

                  <Places content={cmsData?.places} />

                  <TermsAndConditions content={cmsData?.terms} />
                </div>

                <Proposal reactions={cmsData?.metrics} />
              </div>

              <Footer />
            </div>
          </>
        )}
      </main>
    </AudioProvider>
  );
}
