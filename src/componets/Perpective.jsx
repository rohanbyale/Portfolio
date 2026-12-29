'use client';

import { useTransform, useScroll, motion, useMotionValue, useMotionTemplate, MotionConfig } from 'framer-motion';
import { useRef, useEffect } from 'react';

// ─── Trail Configuration ───────────────────────────────────────────────────
const TRAIL_IMAGES = [
  "https://www.ahmedabdat.com/icons/Framer-Motion.png",
  "https://raw.githubusercontent.com/nuxt/modules/674149075378ae7d27f3df6d906eff088539a845/icons/nuxt3-lenis.svg",
  "https://pbs.twimg.com/profile_images/1713633504431394816/h28jJ1qM_400x400.jpg",
  "https://avatars.githubusercontent.com/u/1923096?s=200&v=4",
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNhoXisDruJMDAq3Ltd-wuaMW2lGxck9wAKw&s",
  "https://pbs.twimg.com/profile_images/1390736294666506242/_D_h6aWq_400x400.png",
  "https://www.ahmedabdat.com/icons/Framer-Motion.png",
  "https://raw.githubusercontent.com/nuxt/modules/674149075378ae7d27f3df6d906eff088539a845/icons/nuxt3-lenis.svg",
  "https://pbs.twimg.com/profile_images/1713633504431394816/h28jJ1qM_400x400.jpg",
  "https://avatars.githubusercontent.com/u/1923096?s=200&v=4",
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNhoXisDruJMDAq3Ltd-wuaMW2lGxck9wAKw&s",
  "https://pbs.twimg.com/profile_images/1390736294666506242/_D_h6aWq_400x400.png",
];

const TRAIL_MAX  = 12;
const MIN_DIST   = 50;
const CARD_W     = 140;
const CARD_H     = 150;
const CARD_DECAY = 0.008;

// ─── Canvas Card Class ─────────────────────────────────────────────────────
let _uid = 0;

class TrailCard {
  constructor(x, y, img, vx, vy) {
    this.id     = ++_uid;
    this.img    = img;
    this.rotate = (Math.random() - 0.5) * 24;
    this.tx = x; this.ty = y;
    this.sx = x; this.sy = y;
    this.vsx = 0; this.vsy = 0;
    this.scale  = 0;
    this.targetScale = 0.7 + Math.random() * 0.3;
    this.opacity = 0;
    this.life    = 1;
    this.decay   = CARD_DECAY + Math.random() * 0.005;
    this.velX = vx * 0.035;
    this.velY = vy * 0.035 - 0.4;
  }

  update() {
    const STIFF = 0.2, DAMP = 0.7;
    this.vsx += (this.tx - this.sx) * STIFF;
    this.vsy += (this.ty - this.sy) * STIFF;
    this.vsx *= DAMP;
    this.vsy *= DAMP;
    this.sx += this.vsx;
    this.sy += this.vsy;

    this.tx  += this.velX;
    this.ty  += this.velY;
    this.velY += 0.01;
    this.velX *= 0.96;

    this.scale   += (this.targetScale - this.scale) * 0.15;
    this.opacity  = Math.min(1, this.opacity + 0.15);
    this.life -= this.decay;
  }

  get alpha() {
    if (this.life < 0.25) return this.life / 0.25;
    return this.opacity;
  }

  draw(ctx, freshness, loadedImages) {
    if (this.life <= 0) return;

    const img = loadedImages[this.img];
    const w = CARD_W, h = CARD_H;
    const x = -w / 2, y = -h / 2, r = 12;

    ctx.save();
    ctx.globalAlpha = this.alpha * (0.35 + freshness * 0.65);
    ctx.translate(this.sx, this.sy);
    ctx.rotate((this.rotate * Math.PI) / 180);
    ctx.scale(this.scale, this.scale);

    // Card Rounded Rectangle Path
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();

    ctx.fillStyle = "#0c0c0c";
    ctx.fill();

    ctx.save();
    ctx.clip();
    if (img && img.complete && img.naturalWidth > 0) {
      const gs  = Math.round((1 - freshness) * 70);
      const br  = (0.55 + freshness * 0.45).toFixed(2);
      ctx.filter = `grayscale(${gs}%) brightness(${br})`;

      const iw = img.naturalWidth, ih = img.naturalHeight;
      const s  = Math.max(w / iw, h / ih);
      const dw = iw * s, dh = ih * s;
      ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      ctx.filter = "none";
    }

    const vGrad = ctx.createLinearGradient(x, y + h * 0.5, x, y + h);
    vGrad.addColorStop(0, "rgba(0,0,0,0)");
    vGrad.addColorStop(1, "rgba(5,5,5,0.85)");
    ctx.fillStyle = vGrad;
    ctx.fillRect(x, y + h * 0.5, w, h * 0.5);

    ctx.restore();

    const strokeA = (0.08 + freshness * 0.24).toFixed(3);
    ctx.strokeStyle = `rgba(255,255,255,${strokeA})`;
    ctx.lineWidth   = 1 / this.scale;
    ctx.stroke();

    if (freshness > 0.6) {
      const glow = ctx.createRadialGradient(0, -h * 0.1, 0, 0, 0, w * 0.75);
      glow.addColorStop(0, `rgba(250,204,21,${(freshness * 0.09).toFixed(3)})`);
      glow.addColorStop(1, "rgba(250,204,21,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(x, y, w, h);
    }

    ctx.restore();
  }
}

// ─── Headline letters: rise in, then jump on hover ─────────────────────────
const Letters = ({ text, delay }) => {
  let n = 0;
  return text.split(" ").map((word) => (
    <span key={word} className="flex overflow-hidden pt-[0.16em] -mt-[0.16em] pb-[0.06em]">
      {[...word].map((char, i) => (
        <motion.span
          key={i}
          custom={delay + n++ * 0.025}
          variants={{
            hidden: { y: "120%", rotate: 10 },
            show: (d) => ({ y: "0%", rotate: 0, transition: { duration: 0.9, delay: d, ease: [0.16, 1, 0.3, 1] } }),
          }}
          className="inline-block"
        >
          <motion.span className="inline-block" whileHover={{ y: "-0.12em", skewX: -10 }} transition={{ type: "spring", stiffness: 400, damping: 10 }}>
            {char}
          </motion.span>
        </motion.span>
      ))}
    </span>
  ));
};

// ─── PerspectiveSection ───────────────────────────────────────────────────
export default function PerspectiveSection() {
  const container = useRef(null);
  const canvasRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start end", "end start"]
  });

  // The two lines slide against each other while you scroll
  const left  = useTransform(scrollYProgress, [0, 0.5, 1], ["8%", "0%", "-8%"]);
  const right = useTransform(scrollYProgress, [0, 0.5, 1], ["-8%", "0%", "8%"]);

  // A grid that lights up only around the cursor
  const mx = useMotionValue(-500);
  const my = useMotionValue(-500);
  const spotlight = useMotionTemplate`radial-gradient(320px at ${mx}px ${my}px, black, transparent)`;
  const light = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - rect.left);
    my.set(e.clientY - rect.top);
  };

  // ── Canvas trail effect ──
  useEffect(() => {
    const canvas  = canvasRef.current;
    const section = container.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext("2d");

    const loadedImages = {};
    TRAIL_IMAGES.forEach((src) => {
      const img       = new Image();
      img.crossOrigin = "anonymous";
      img.src         = src;
      loadedImages[src] = img;
    });

    function resize() {
      const rect    = section.getBoundingClientRect();
      canvas.width  = rect.width;
      canvas.height = rect.height;
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(section);

    let mouseX = 0, mouseY = 0;
    let velX = 0, velY = 0;
    let lastSpawnX = 0, lastSpawnY = 0;
    let imgIdx = 0;
    const cards = [];

    function onMouseMove(e) {
      const rect = section.getBoundingClientRect();
      const nx   = e.clientX - rect.left;
      const ny   = e.clientY - rect.top;
      velX = nx - mouseX;
      velY = ny - mouseY;
      mouseX = nx;
      mouseY = ny;

      const dist = Math.hypot(mouseX - lastSpawnX, mouseY - lastSpawnY);
      if (dist > MIN_DIST) {
        lastSpawnX = mouseX;
        lastSpawnY = mouseY;
        const src = TRAIL_IMAGES[imgIdx++ % TRAIL_IMAGES.length];
        cards.push(new TrailCard(mouseX, mouseY, src, velX, velY));
        if (cards.length > TRAIL_MAX) cards.splice(0, cards.length - TRAIL_MAX);
      }
    }

    section.addEventListener("mousemove", onMouseMove);

    let rafId;
    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const alive = cards.filter((c) => c.life > 0);
      alive.forEach((c, i) => {
        c.update();
        const freshness = alive.length > 1 ? i / (alive.length - 1) : 1;
        c.draw(ctx, freshness, loadedImages);
      });

      while (cards.length && cards[0].life <= 0) cards.shift();

      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      section.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  const line = "flex justify-center gap-x-[0.22em] whitespace-nowrap";

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={container}
        onPointerMove={light}
        className="bg-[#050505] relative isolate min-h-[100svh] flex flex-col items-center justify-center overflow-hidden selection:bg-yellow-400 selection:text-black"
      >
        {/* ── Canvas trail layer ── */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none", width: "100%", height: "100%" }}
        />

        {/* Cursor-lit grid */}
        <motion.div
          aria-hidden="true"
          style={{ maskImage: spotlight, WebkitMaskImage: spotlight }}
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(250,204,21,0.25)_1px,transparent_1px),linear-gradient(to_bottom,rgba(250,204,21,0.25)_1px,transparent_1px)] bg-[size:50px_50px]"
        />

        <motion.h2
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          className="relative z-10 w-full font-black uppercase leading-[0.9] tracking-tighter">
          <span className="sr-only">Static code is dead. Motion is the new standard.</span>
          <motion.span aria-hidden="true" style={{ x: left }} className={`${line} text-[8vw] text-neutral-500`}>
            <span className={`relative ${line}`}>
              <Letters text="Static code is dead." delay={0} />
              <motion.span
                variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1 } }}
                transition={{ duration: 0.8, delay: 1.1, ease: [0.76, 0, 0.24, 1] }}
                className="absolute inset-x-0 top-[52%] h-[0.09em] origin-left bg-yellow-400"
              />
            </span>
          </motion.span>
          <motion.span aria-hidden="true" style={{ x: right }} className="mt-[2vw] block text-center text-white">
            <span className={`${line} text-[19vw]`}>
              <Letters text="Motion" delay={0.5} />
            </span>
            <span className={`${line} text-[6.6vw] text-yellow-400`}>
              <Letters text="is the new standard." delay={0.8} />
            </span>
          </motion.span>
        </motion.h2>

        {/* Running band */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 overflow-hidden border-t border-white/10 py-4">
          <motion.div animate={{ x: ["0%", "-50%"] }} transition={{ duration: 18, ease: "linear", repeat: Infinity }} className="flex w-max">
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i} className="flex text-sm font-bold uppercase text-neutral-400">
                {["Innovation", "Precision", "Elegance"].map((word) => (
                  <span key={word} className="flex items-center gap-8 pr-8">
                    {word}
                    <span className="h-2 w-2 rotate-45 bg-yellow-400" />
                  </span>
                ))}
              </span>
            ))}
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
