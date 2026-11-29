
import React, { useRef, useEffect } from 'react';
import { WHY_I_LIKE_YOU, WHY_I_LIKE_YOU_CLOSING } from '../constants';
import { motion, useInView } from 'framer-motion';

const Card: React.FC<{ item: any, index: number }> = ({ item, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotate: index % 2 === 0 ? -1.5 : 1.5 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: Math.min(index * 0.05, 0.6), duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.015, transition: { duration: 0.3 } }}
      className="p-6 md:p-8 bg-brand-light border border-brand-dark/5 shadow-lg rounded-sm group hover:border-brand-red/20 transition-colors h-full flex flex-col"
    >
      <div className="flex items-start justify-between mb-4">
        <span className="font-display text-3xl md:text-4xl text-brand-dark/20 group-hover:text-brand-red/30 transition-colors">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="w-2 h-2 rounded-full bg-brand-red opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      {item.title && (
        <h3 className="font-display text-2xl md:text-3xl uppercase mb-3 text-brand-dark">{item.title}</h3>
      )}
      <p className="font-serif text-lg md:text-xl text-gray-600 leading-relaxed mt-1">{item.description}</p>
    </motion.div>
  )
}

interface WhyILikeYouProps {
  content?: any[];
  closing?: string;
}

const WhyILikeYou: React.FC<WhyILikeYouProps> = ({ content, closing }) => {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { amount: 0.3 });

  const reasonsData = content || WHY_I_LIKE_YOU;
  const closingText = closing || WHY_I_LIKE_YOU_CLOSING;

  return (
    <section ref={containerRef} className="py-32 px-6 md:px-12 bg-white text-brand-dark overflow-hidden relative">
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #000 1px, transparent 0)', backgroundSize: '40px 40px' }}
      />

      <div className="max-w-6xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-20 text-center"
        >
          <div className="inline-block mb-4 overflow-hidden">
            <motion.span
              initial={{ y: "100%" }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "backOut" }}
              className="block font-serif italic text-brand-red text-2xl md:text-3xl"
            >
              The little things
            </motion.span>
          </div>
          <h2 className="font-display text-5xl md:text-8xl uppercase tracking-tight leading-none">
            Why I Like You
          </h2>
          <div className="w-24 h-1 bg-brand-dark/10 mx-auto mt-6" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
          {reasonsData.map((item, i) => (
            <Card key={item.id || i} item={item} index={i} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mt-16 md:mt-24 relative bg-brand-dark text-white rounded-sm p-8 md:p-14 overflow-hidden"
        >
          <div aria-hidden className="absolute -top-8 -right-4 font-display text-[9rem] md:text-[14rem] text-white/5 leading-none select-none">
            ❤
          </div>
          <p className="relative z-10 font-serif italic text-xl md:text-2xl text-white/85 leading-relaxed max-w-4xl">
            {closingText}
          </p>
        </motion.div>
      </div>
    </section>
  )
}

export default WhyILikeYou;
