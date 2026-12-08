'use client';

import { useRef, useEffect, useState, useCallback, useSyncExternalStore } from 'react';
import { motion, useInView, useSpring, useMotionValue } from 'framer-motion';
import { Volume2, VolumeX, Play } from 'lucide-react';
import { openCalendlyPopup } from '@/components/ui/CalendlyWidgets';
import ContactFormCard from '@/components/forms/ContactFormCard';

/* ════════════════════════════════════════════════════════════════════════
 *  DATA
 * ════════════════════════════════════════════════════════════════════════ */

const stats = [
  { icon: '🎬', end: 650, suffix: '+', label: 'PROJECTS COMPLETED' },
  { icon: '👁️', end: 45, suffix: 'M+', label: 'VIEWS GENERATED' },
  { icon: '⏱️', end: 5, suffix: '+', label: 'YEARS EXPERIENCE' },
  { icon: '🤝', end: 100, suffix: '+', label: 'HAPPY CLIENTS' },
];

type ReelCategory = 'automobiles' | 'real-estate' | 'cafe';

interface Mp4ReelItem {
  id: string;
  title: string;
  url: string;
}

const REEL_CATEGORIES: { id: ReelCategory; label: string }[] = [
  { id: 'automobiles', label: 'AUTOMOBILES' },
  { id: 'real-estate', label: 'REAL ESTATE' },
  { id: 'cafe', label: 'CAFE' },
];

const automobileShowreels = [
  'https://player.vimeo.com/video/1202255133?autoplay=1&muted=1&loop=1&background=1',
  'https://player.vimeo.com/video/1202272304?autoplay=1&muted=1&loop=1&background=1',
  'https://player.vimeo.com/video/1202255134?autoplay=1&muted=1&loop=1&background=1',
];

const realEstateShowreels: Mp4ReelItem[] = [
  {
    id: 'real-estate-1',
    title: 'Project 1',
    url: 'https://pub-c1c9b60ac20f40f8b05700afec1a263d.r2.dev/2026_12_08_16_01_IMG_1769.MP4',
  },
  {
    id: 'real-estate-2',
    title: 'Project 2',
    url: 'https://pub-c1c9b60ac20f40f8b05700afec1a263d.r2.dev/2026_12_08_15_53_IMG_1768.MP4',
  },
];

const cafeShowreels: Mp4ReelItem[] = [
  {
    id: 'cafe-1',
    title: 'Cafe 1',
    url: 'https://pub-c1c9b60ac20f40f8b05700afec1a263d.r2.dev/Cafe%201.MP4',
  },
  {
    id: 'cafe-2',
    title: 'Cafe 2',
    url: 'https://pub-c1c9b60ac20f40f8b05700afec1a263d.r2.dev/Cafe%202.MP4',
  },
];

const services = [
  {
    icon: '🎬',
    title: 'Video Editing',
    desc: 'Precision cutting, seamless transitions, and storytelling that keeps viewers hooked from first frame to last.',
    pct: 100,
  },
  {
    icon: '🎨',
    title: 'Color Grading',
    desc: 'Cinematic color science — from color correction to bespoke looks that define the visual identity of your content.',
    pct: 95,
  },
  {
    icon: '✨',
    title: 'Motion Graphics',
    desc: 'Dynamic titles, animated overlays, and motion elements that elevate your video to broadcast quality.',
    pct: 90,
  },
  {
    icon: '🔊',
    title: 'Sound Design',
    desc: 'Audio mixing, SFX layering, and music synchronization that completes the immersive experience.',
    pct: 85,
  },
];

const tools = [
  '✂ CapCut PC',
  '✂ Alight Motion',
  '✂ Premiere Pro',
  '✂ After Effects',
  '✂ Photoshop',
];

const processSteps = [
  {
    num: 1,
    title: 'Brief & Discovery',
    desc: 'We discuss your vision, target audience, goals, and style preferences to align on creative direction.',
  },
  {
    num: 2,
    title: 'Creative Planning',
    desc: 'We build a structured edit plan — shot selection, pacing map, music mood, and transition logic.',
  },
  {
    num: 3,
    title: 'Editing & Refinement',
    desc: 'Full edit execution with color grading, motion graphics, and sound design. Multiple revision rounds.',
  },
  {
    num: 4,
    title: 'Delivery & Review',
    desc: 'Final export in your required format — 4K, social-optimized, or broadcast-ready. Delivered on time.',
  },
];

const heroPills = [
  { emoji: '🎬', label: 'Cinematic' },
  { emoji: '⚡', label: 'Color Grading' },
  { emoji: '⭐', label: '5★ Rated' },
  { emoji: '📈', label: '45M+ Views' },
];

/* ════════════════════════════════════════════════════════════════════════
 *  ANIMATED COUNTER
 * ════════════════════════════════════════════════════════════════════════ */

function AnimatedCounter({
  end,
  suffix,
  inView,
}: {
  end: number;
  suffix: string;
  inView: boolean;
}) {
  const motionVal = useMotionValue(0);
  const springVal = useSpring(motionVal, { stiffness: 60, damping: 25 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (inView) motionVal.set(end);
    else motionVal.set(0);
  }, [inView, end, motionVal]);

  useEffect(() => {
    const unsub = springVal.on('change', (v) => setDisplay(Math.round(v)));
    return unsub;
  }, [springVal]);

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}

/* ════════════════════════════════════════════════════════════════════════
 *  REDUCED MOTION HOOK
 * ════════════════════════════════════════════════════════════════════════ */

function subscribeReducedMotion(callback: () => void) {
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  mediaQuery.addEventListener('change', callback);
  return () => mediaQuery.removeEventListener('change', callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
}

/* ════════════════════════════════════════════════════════════════════════
 *  VIMEO REEL CARD COMPONENT (WITH EXCLUSIVE UNMUTE)
 * ════════════════════════════════════════════════════════════════════════ */

function ReelCard({
  url,
  index,
  isMuted,
  onToggleMute,
  prefersReducedMotion,
}: {
  url: string;
  index: number;
  isMuted: boolean;
  onToggleMute: () => void;
  prefersReducedMotion: boolean;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ method: 'setVolume', value: isMuted ? 0 : 1 }),
        '*'
      );
    }
  }, [isMuted]);

  const handleToggle = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onToggleMute();
  };

  // background=1 forces permanent mute. Convert to standard hidden controls payload.
  let src = url.replace(
    'background=1',
    'controls=0&title=0&byline=0&portrait=0&muted=1&autopause=0'
  );
  if (prefersReducedMotion) {
    src = src.replace('autoplay=1', 'autoplay=0');
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="m-reel-card group"
    >
      {/* Invisible overlay to capture clicks and prevent Vimeo stealing them */}
      <div
        className="absolute inset-0 z-10 cursor-pointer"
        onClick={handleToggle}
      />
      <iframe
        ref={iframeRef}
        src={src}
        width="100%"
        height="100%"
        frameBorder={0}
        allow="autoplay; fullscreen"
        allowFullScreen
        loading="lazy"
        title={`Showreel ${index + 1}`}
        className="pointer-events-none"
      />

      {/* Floating Unmute Toggle Button */}
      <button
        type="button"
        onClick={handleToggle}
        className="absolute bottom-4 right-4 z-20 w-10 h-10 flex items-center justify-center rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white hover:bg-black/80 transition-all opacity-0 group-hover:opacity-100 sm:opacity-100 cursor-pointer"
        aria-label={isMuted ? 'Unmute video' : 'Mute video'}
      >
        {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>
    </motion.div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
 *  MP4 REEL CARD COMPONENT (LAZY-LOADED, VIEWPORT-AWARE, EXCLUSIVE AUDIO)
 * ════════════════════════════════════════════════════════════════════════ */

function Mp4ReelCard({
  item,
  index,
  isMuted,
  onToggleMute,
  onForceMute,
  prefersReducedMotion,
}: {
  item: Mp4ReelItem;
  index: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onForceMute: () => void;
  prefersReducedMotion: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isMutedRef = useRef(isMuted);

  const [shouldLoadSrc, setShouldLoadSrc] = useState(false);
  const [isInViewport, setIsInViewport] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    isMutedRef.current = isMuted;
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // 1. Lazy-load the video src using IntersectionObserver (rootMargin: "200px 0px")
  useEffect(() => {
    const card = cardRef.current;
    if (!card || shouldLoadSrc) return;

    const loadObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldLoadSrc(true);
            loadObserver.disconnect();
            break;
          }
        }
      },
      { rootMargin: '200px 0px' }
    );

    loadObserver.observe(card);
    return () => loadObserver.disconnect();
  }, [shouldLoadSrc]);

  // 2. Play when >= 50% visible, pause immediately when scrolled out of view
  useEffect(() => {
    const card = cardRef.current;
    const video = videoRef.current;
    if (!card) return;

    const playObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const visibleEnough = entry.isIntersecting && entry.intersectionRatio >= 0.5;
          setIsInViewport(visibleEnough);
          if (!visibleEnough && video) {
            video.pause();
          }
        }
      },
      { threshold: 0.5 }
    );

    playObserver.observe(card);
    return () => {
      playObserver.disconnect();
      video?.pause();
    };
  }, []);

  // 3. Autoplay when >= 50% visible, src loaded, and reduced motion is not enabled
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoadSrc) return;

    if (isInViewport && !prefersReducedMotion) {
      video.muted = isMutedRef.current;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          if (!video.muted) {
            video.muted = true;
            onForceMute();
            video.play().catch(() => {});
          }
        });
      }
    } else {
      video.pause();
    }
  }, [isInViewport, shouldLoadSrc, prefersReducedMotion, onForceMute]);

  const handleToggle = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const nextMuted = !isMuted;
    onToggleMute();

    const video = videoRef.current;
    if (video) {
      video.muted = nextMuted;
      if (!shouldLoadSrc) {
        setShouldLoadSrc(true);
      } else if (video.paused && !nextMuted) {
        video.play().catch(() => {});
      }
    }
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      onClick={handleToggle}
      className="m-reel-card group aspect-[9/16] cursor-pointer"
    >
      {/* Subtle buffering/paused placeholder until first frame is ready (zero layout shift) */}
      {!isReady && (
        <div className="absolute inset-0 z-0 flex items-center justify-center bg-[#0A0F1E] pointer-events-none">
          {prefersReducedMotion ? (
            <div className="w-12 h-12 rounded-full bg-white/5 border border-[#00F5D4]/30 flex items-center justify-center text-[#00F5D4]">
              <Play size={20} className="ml-0.5" />
            </div>
          ) : shouldLoadSrc ? (
            <div className="w-8 h-8 rounded-full border-2 border-[#00F5D4]/30 border-t-[#00F5D4] animate-spin" />
          ) : null}
        </div>
      )}

      <video
        ref={videoRef}
        src={shouldLoadSrc ? item.url : undefined}
        muted={isMuted}
        loop
        playsInline
        preload="none"
        aria-label={item.title}
        onLoadedData={() => setIsReady(true)}
        onCanPlay={() => setIsReady(true)}
        className="w-full h-full object-cover aspect-[9/16] block"
      />

      {/* Bottom gradient & project title */}
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none z-10" />
      <div className="absolute bottom-4 left-4 z-20 pointer-events-none">
        <span className="text-[14px] font-bold tracking-wide text-white drop-shadow">
          {item.title}
        </span>
      </div>

      {/* Floating Mute / Unmute Toggle Button */}
      <button
        type="button"
        onClick={handleToggle}
        className="absolute bottom-4 right-4 z-20 w-10 h-10 flex items-center justify-center rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white hover:bg-black/80 transition-all cursor-pointer"
        aria-label={isMuted ? `Unmute ${item.title}` : `Mute ${item.title}`}
      >
        {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>
    </motion.div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
 *  MAIN PAGE COMPONENT
 * ════════════════════════════════════════════════════════════════════════ */

export default function VideoEditingPageClient() {
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, margin: '-80px' });

  const skillsRef = useRef<HTMLDivElement>(null);
  const skillsInView = useInView(skillsRef, { once: true, margin: '-80px' });

  const [activeCategory, setActiveCategory] = useState<ReelCategory>('automobiles');
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const handleCategoryChange = (category: ReelCategory) => {
    setActiveCategory(category);
    setActiveAudioId(null);
  };

  const handleToggleMute = useCallback((id: string) => {
    setActiveAudioId((prev) => (prev === id ? null : id));
  }, []);

  const handleForceMute = useCallback((id: string) => {
    setActiveAudioId((prev) => (prev === id ? null : prev));
  }, []);

  const subtitleByCategory: Record<ReelCategory, string> = {
    automobiles: '3 curated reels · Cinematic editing, color grading & motion · Auto-playing',
    'real-estate': '2 curated reels · Architectural walkthroughs & luxury showcases · Auto-playing',
    cafe: '2 curated reels · Cafe ambiance, latte art & brand storytelling · Auto-playing',
  };

  const activeMp4Reels =
    activeCategory === 'real-estate'
      ? realEstateShowreels
      : activeCategory === 'cafe'
        ? cafeShowreels
        : null;

  return (
    <div style={{ background: 'var(--m-bg)' }}>
      {/* ═══════════ HERO ═══════════ */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-20">
        <div className="m-hero-glow" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6"
          >
            <span className="m-badge">VIDEO EDITING AGENCY</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="m-h1 mb-6"
          >
            Transforming Raw Footage into{' '}
            <span className="m-gradient-text">Cinematic Experiences.</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-[16px] sm:text-[18px] leading-relaxed mb-8 max-w-2xl mx-auto"
            style={{ color: 'var(--m-text-secondary)' }}
          >
            Crafting compelling visual stories through creative editing, motion graphics, and cinematic storytelling.
          </motion.p>

          {/* Pill Badges */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="flex flex-wrap justify-center gap-2.5 mb-10"
          >
            {heroPills.map((pill) => (
              <span key={pill.label} className="m-float-badge">
                {pill.emoji} {pill.label}
              </span>
            ))}
          </motion.div>

          {/* Verification Notice */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="inline-flex mb-8"
          >
            <div
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl"
              style={{
                background: 'rgba(0,229,195,0.04)',
                border: '1px solid rgba(0,229,195,0.15)',
              }}
            >
              <p className="text-[13px]" style={{ color: '#94A3B8' }}>
                <span className="font-semibold" style={{ color: '#00E5C3' }}>⚠️ Security Notice: </span>
                Unauthorized freelancers and agencies are falsely claiming our work. Do not make payments without verifying via{' '}
                <a
                  href="mailto:gaurav@leadprime.pro"
                  className="font-semibold hover:underline transition-all duration-200"
                  style={{ color: '#00E5C3' }}
                >
                  gaurav@leadprime.pro
                </a>
                .
              </p>
            </div>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
          >
            <a href="#reels" className="m-btn-filled">
              ▶ Watch Showreel
            </a>
            <button onClick={() => openCalendlyPopup()} className="m-btn-outline">
              Book a Strategy Call →
            </button>
          </motion.div>

          {/* Bottom Inline Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-[12px] font-semibold uppercase tracking-widest"
            style={{ color: 'var(--m-text-muted)' }}
          >
            650+ PROJECTS <span className="m-dot-sep" /> 5+ YEARS EXP <span className="m-dot-sep" /> 45M+ VIEWS <span className="m-dot-sep" /> 100+ CLIENTS
          </motion.div>
        </div>
      </section>

      {/* ═══════════ STATS BAR ═══════════ */}
      <section ref={statsRef} className="relative py-16 lg:py-20" style={{ background: 'var(--m-bg-section)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="m-card p-6 text-center"
              >
                <div className="text-[28px] mb-2">{stat.icon}</div>
                <div className="text-[28px] sm:text-[32px] font-extrabold m-gradient-text mb-1">
                  <AnimatedCounter end={stat.end} suffix={stat.suffix} inView={statsInView} />
                </div>
                <div className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: 'var(--m-text-muted)' }}>
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ REELS ═══════════ */}
      <section id="reels" className="relative py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-5"
            >
              <span className="m-badge">FEATURED MASTERPIECES</span>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="m-h2 mb-4"
            >
              Featured <span className="m-gradient-text">Masterpieces</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              style={{ color: 'var(--m-text-secondary)' }}
              className="max-w-lg mx-auto text-[15px] mb-8"
            >
              {subtitleByCategory[activeCategory]}
            </motion.p>

            {/* Category Filter Buttons */}
            <div
              role="tablist"
              aria-label="Video portfolio categories"
              className="inline-flex flex-wrap items-center justify-center gap-3"
            >
              {REEL_CATEGORIES.map((category) => {
                const isActive = activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleCategoryChange(category.id)}
                    className={`px-6 py-2.5 rounded-full text-[12px] sm:text-[13px] font-bold uppercase tracking-widest transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'text-[#050810] shadow-[0_6px_24px_rgba(0,245,212,0.3)]'
                        : 'text-[#94A3B8] hover:text-white border border-white/10 hover:border-[#00F5D4]/40 bg-white/[0.03]'
                    }`}
                    style={
                      isActive
                        ? { background: 'linear-gradient(135deg, var(--m-cyan), #06B6D4)' }
                        : undefined
                    }
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>
          </div>

          {activeCategory === 'automobiles' && (
            <div className="reels-grid">
              {automobileShowreels.map((url, i) => {
                const reelId = `auto-${i}`;
                return (
                  <ReelCard
                    key={url}
                    url={url}
                    index={i}
                    isMuted={activeAudioId !== reelId}
                    onToggleMute={() => handleToggleMute(reelId)}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                );
              })}
            </div>
          )}

          {activeMp4Reels && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-4xl mx-auto">
              {activeMp4Reels.map((item, i) => (
                <Mp4ReelCard
                  key={item.id}
                  item={item}
                  index={i}
                  isMuted={activeAudioId !== item.id}
                  onToggleMute={() => handleToggleMute(item.id)}
                  onForceMute={() => handleForceMute(item.id)}
                  prefersReducedMotion={prefersReducedMotion}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════ SERVICES (2×2 grid with skill bars) ═══════════ */}
      <section ref={skillsRef} className="relative py-20 lg:py-28" style={{ background: 'var(--m-bg-section)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-5"
            >
              <span className="m-badge">SERVICES</span>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="m-h2 mb-4"
            >
              What We <span className="m-gradient-text">Create</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              style={{ color: 'var(--m-text-secondary)' }}
              className="max-w-lg mx-auto text-[15px]"
            >
              Specialized in cinematic content across every medium.
            </motion.p>
          </div>

          {/* 2×2 Service Cards with Icon + Skill Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-12">
            {services.map((svc, i) => (
              <motion.div
                key={svc.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="m-card p-6"
              >
                <div className="flex items-start gap-4 mb-3">
                  <div className="m-icon-container">{svc.icon}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[17px] font-bold text-white mb-1">{svc.title}</h3>
                    <p className="text-[13px] leading-relaxed" style={{ color: 'var(--m-text-secondary)' }}>
                      {svc.desc}
                    </p>
                  </div>
                </div>
                {/* Skill Bar */}
                <div className="flex items-center gap-3">
                  <div className="m-skill-bar-track flex-1">
                    <motion.div
                      className="m-skill-bar-fill"
                      initial={{ scaleX: 0 }}
                      animate={skillsInView ? { scaleX: svc.pct / 100 } : { scaleX: 0 }}
                      transition={{ duration: 1.2, delay: i * 0.15, ease: [0.25, 1, 0.5, 1] }}
                    />
                  </div>
                  <span className="text-[13px] font-bold m-gradient-text shrink-0">{svc.pct}%</span>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Tools Strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap justify-center gap-3"
          >
            {tools.map((tool) => (
              <span key={tool} className="m-tool-tag">
                {tool}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════════ PROCESS (Vertical Timeline) ═══════════ */}
      <section className="relative py-20 lg:py-28">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-5"
            >
              <span className="m-badge">HOW WE WORK</span>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="m-h2 mb-4"
            >
              Our <span className="m-gradient-text">Process</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              style={{ color: 'var(--m-text-secondary)' }}
              className="max-w-lg mx-auto text-[15px]"
            >
              A proven 4-step workflow for every project.
            </motion.p>
          </div>

          {/* Vertical Timeline */}
          <div className="relative pl-14 sm:pl-16">
            {/* Timeline Line */}
            <div className="m-timeline-line" />

            <div className="space-y-8">
              {processSteps.map((step, i) => (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.12 }}
                  className="relative flex items-start gap-5"
                >
                  {/* Timeline Dot */}
                  <div className="m-timeline-dot absolute -left-14 sm:-left-16" style={{ top: '1rem' }}>
                    {step.num}
                  </div>

                  {/* Card */}
                  <div className="m-card p-6 flex-1">
                    <h3 className="text-[17px] font-bold text-white mb-2">{step.title}</h3>
                    <p className="text-[14px] leading-relaxed" style={{ color: 'var(--m-text-secondary)' }}>
                      {step.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ CONTACT ═══════════ */}
      <section id="contact" className="relative py-20 lg:py-28" style={{ background: 'var(--m-bg-section)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-5"
            >
              <span className="m-badge">GET IN TOUCH</span>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="m-h2 mb-4"
            >
              Let&apos;s <span className="m-gradient-text">Collaborate</span>
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Left — Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              {/* Location */}
              <div className="m-card p-5 flex items-center gap-4">
                <div className="m-icon-container">🌍</div>
                <div>
                  <div className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--m-text-muted)' }}>
                    Location
                  </div>
                  <div className="text-[15px] text-white font-medium">Global · Remote-First</div>
                </div>
              </div>

              {/* WhatsApp */}
              <a
                href="https://wa.me/919251089743"
                target="_blank"
                rel="noopener noreferrer"
                className="m-card p-5 flex items-center gap-4 block"
              >
                <div className="m-icon-container">💬</div>
                <div>
                  <div className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--m-text-muted)' }}>
                    WhatsApp
                  </div>
                  <div className="text-[15px] font-medium" style={{ color: 'var(--m-cyan)' }}>+91 92510 89743 →</div>
                </div>
              </a>

              {/* Email */}
              <a
                href="mailto:gaurav@leadprime.pro"
                className="m-card p-5 flex items-center gap-4 block"
              >
                <div className="m-icon-container">✉️</div>
                <div>
                  <div className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--m-text-muted)' }}>
                    Email
                  </div>
                  <div className="text-[15px] text-white font-medium">gaurav@leadprime.pro</div>
                </div>
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/leadprime.ai?cplk=MWZmZG43ZDdma3Z6cg%3D%3D&utm_source=qr"
                target="_blank"
                rel="noopener noreferrer"
                className="m-card p-5 flex items-center gap-4 block"
              >
                <div className="m-icon-container">📸</div>
                <div>
                  <div className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: 'var(--m-text-muted)' }}>
                    Instagram
                  </div>
                  <div className="text-[15px] font-medium" style={{ color: 'var(--m-cyan)' }}>@leadprime.ai →</div>
                </div>
              </a>

              {/* CTA */}
              <button onClick={() => openCalendlyPopup()} className="m-btn-filled w-full justify-center mt-4">
                📅 Book a Strategy Call
              </button>
            </motion.div>

            {/* Right — Inline Calendly Embed & Form */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex flex-col gap-6"
            >
              <div className="m-glass overflow-hidden" style={{ borderRadius: 16, width: "100%" }}>
                <div
                  className="calendly-inline-widget"
                  data-url="https://calendly.com/founder-leadprime/30min?hide_gdpr_banner=1&background_color=050810&text_color=ffffff&primary_color=00F5D4"
                  style={{ minWidth: 320, height: 700 }}
                />
              </div>

              <div className="m-glass overflow-hidden" style={{ borderRadius: 16, width: "100%" }}>
                <ContactFormCard preselectedService="video-editing" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
