'use client';
import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';

const CHAPTERS = [
  {
    title: 'Where aesthetics meet performance',
    tag: 'Our philosophy',
    desc: 'We believe that great design is invisible. It’s a seamless bridge between the user’s intent and the technology’s power.',
    theme: 'bg-[#050505] text-white',
  },
  {
    title: 'Discovery',
    tag: 'Research',
    desc: "Deep diving into business logic and user personas to define the project's core purpose.",
    theme: 'bg-yellow-400 text-black',
  },
  {
    title: 'UI Architecture',
    tag: 'Design',
    desc: 'Creating scalable design systems that maintain visual harmony across all digital touchpoints.',
    theme: 'bg-[#f1f0ea] text-black',
  },
  {
    title: 'Engineering',
    tag: 'Code',
    desc: 'Writing clean, performant code with modern stacks like React, Next.js, and Framer Motion.',
    theme: 'bg-[#141414] text-yellow-400',
  },
  {
    title: 'Optimization',
    tag: 'Launch',
    desc: 'Refining interactions and SEO performance to ensure the product thrives in the wild.',
    theme: 'bg-yellow-400 text-black',
  },
];

// When chapter i slides in, as a share of the whole scroll
const startOf = (i) => (i === 0 ? 0 : 0.06 + (i - 1) * 0.23);
const WIPE = 0.16;

function Letter({ char, p, from }) {
  const y = useTransform(p, [from, from + 0.05], ['115%', '0%']);
  const rotate = useTransform(p, [from, from + 0.05], [12, 0]);
  return (
    <motion.span style={{ y, rotate }} className="inline-block">
      {char}
    </motion.span>
  );
}

function Chapter({ chapter, index, p }) {
  const { title, tag, desc, theme } = chapter;
  const start = startOf(index);
  const intro = index === 0;
  const next = index < CHAPTERS.length - 1 ? startOf(index + 1) : 2;

  // A slanted blade of colour sweeps up from the bottom
  const clipPath = useTransform(
    p,
    [start, start + WIPE],
    intro
      ? ['polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)']
      : ['polygon(0% 100%, 100% 125%, 100% 125%, 0% 125%)', 'polygon(0% -25%, 100% 0%, 100% 125%, 0% 125%)']
  );
  // The outgoing chapter sinks back
  const scale = useTransform(p, [next, next + WIPE], [1, 0.82]);
  const lift = useTransform(p, [next, next + WIPE], ['0%', '-12%']);
  // The text block travels up into place
  const y = useTransform(p, [start, start + WIPE], [intro ? 0 : 120, 0]);
  const spin = useTransform(p, [0, 1], [0, 720]);

  let count = 0;

  return (
    <motion.div style={{ clipPath }} className={`absolute inset-0 ${theme}`}>
      <motion.div
        style={{ scale, y: lift }}
        className="flex h-full flex-col justify-between px-6 py-16 sm:px-12 lg:px-24"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{tag}</span>
          {/* Rotating mark, geared to the scroll */}
          <motion.svg style={{ rotate: spin }} viewBox="0 0 100 100" className="h-16 w-16 sm:h-24 sm:w-24">
            {[0, 45, 90, 135].map((a) => (
              <line key={a} x1="50" y1="4" x2="50" y2="96" transform={`rotate(${a} 50 50)`} stroke="currentColor" strokeWidth="5" />
            ))}
          </motion.svg>
        </div>

        <motion.div style={{ y }}>
          <h3
            className={`flex flex-wrap gap-x-[0.25em] font-black uppercase leading-[0.9] tracking-tighter ${
              intro ? 'text-[clamp(2.75rem,9vw,8.5rem)]' : 'text-[clamp(2.75rem,11vw,11rem)]'
            }`}
          >
            {title.split(' ').map((word, w) => (
              <span key={w} className="flex overflow-hidden pb-[0.06em]">
                {[...word].map((char, c) => {
                  const order = count++;
                  return intro ? (
                    <span key={c}>{char}</span>
                  ) : (
                    <Letter key={c} char={char} p={p} from={start + 0.05 + order * 0.006} />
                  );
                })}
              </span>
            ))}
          </h3>
          <p className="mt-8 max-w-md text-base font-medium leading-relaxed sm:text-xl">{desc}</p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default function ProcessSection() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.4 });

  if (reduce) {
    return (
      <section>
        {CHAPTERS.map((c) => (
          <div key={c.tag} className={`px-6 py-20 lg:px-24 ${c.theme}`}>
            <p className="mb-4 text-sm">{c.tag}</p>
            <h3 className="text-4xl font-black uppercase">{c.title}</h3>
            <p className="mt-4 max-w-md">{c.desc}</p>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section ref={ref} className="relative h-[550vh] bg-[#050505]">
      <div className="sticky top-0 h-[100dvh] overflow-hidden">
        {CHAPTERS.map((chapter, i) => (
          <Chapter key={chapter.tag} chapter={chapter} index={i} p={p} />
        ))}
      </div>
    </section>
  );
}
