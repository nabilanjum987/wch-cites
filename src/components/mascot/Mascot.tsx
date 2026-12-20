'use client';

// Billi, the WorldCityHub mascot (owner order, 8 Nov 2026: the mascot
// ships before launch and it MOVES ON THE WHOLE SCREEN).
//
// Behaviour, exactly as approved from the owner's sample: Billi walks
// in along the bottom of the screen across its full width, stops
// midway, waves with a greeting bubble, then walks on and settles
// beside the CityAssistant launcher as a small idle figure. Clicking
// Billi does what clicking the launcher does: it opens the existing
// assistant panel (the same 'wch:open-assistant' window event the
// in-page Start Chat button already uses). The assistant itself is
// final and untouched: no answers, panel content or quick buttons
// change here.
//
// The full routine runs ONCE per session (sessionStorage flag). On
// later pages of the same session, and for visitors who prefer
// reduced motion, Billi appears directly in the settled spot. A tiny
// dismiss button hides Billi for the rest of the session. The walkway
// never blocks the page: the fixed layer is click-through and only
// the mascot itself takes pointer events.

import { useEffect, useRef, useState } from 'react';

const SEEN_KEY = 'wch-billi-seen';
const DISMISSED_KEY = 'wch-billi-dismissed';

const CITY_GREETING = 'Assalam o Alaikum! Main Billi. Is sheher ke bare mein kuch poochna hai?';
const GENERAL_GREETING = 'Hello! I am Billi, your WorldCityHub guide. Tap me to open the chat.';

type Pose = 'walk' | 'wave' | 'sit';
type Phase = 'offscreen' | 'walk-in' | 'wave' | 'walk-over' | 'settled';

const ASPECT: Record<Pose, number> = {
  walk: 350 / 420,
  wave: 361 / 420,
  sit: 359 / 420,
};

function storageGet(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(key: string): void {
  try {
    window.sessionStorage.setItem(key, '1');
  } catch {
    // Private mode or storage off: the routine simply replays next
    // page, which is harmless.
  }
}

export default function Mascot({ scopeName, cityPage }: { scopeName: string; cityPage: boolean }) {
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(false);
  const [phase, setPhase] = useState<Phase>('offscreen');
  const [pose, setPose] = useState<Pose>('walk');
  const [x, setX] = useState(-200);
  const [dur, setDur] = useState(0);
  const [bubble, setBubble] = useState(false);
  const timers = useRef<number[]>([]);

  const isMobile = () => window.matchMedia('(max-width: 640px)').matches;
  // Smaller settled/walking figure (20 Dec 2026 self-check: the
  // mascot covered clock and fact cards in the bottom-right corner).
  const walkH = () => (isMobile() ? 72 : 88);
  const sitH = () => (isMobile() ? 48 : 56);
  const heightFor = (p: Pose) => (p === 'sit' ? sitH() : walkH());
  const widthFor = (p: Pose) => heightFor(p) * ASPECT[p];
  // Settled spot: sitting Billi's right edge sits 72px from the right
  // edge of the screen, just left of the assistant launcher circle
  // (launcher: right 16px + safe area, width 48px, 8px gap).
  const settleX = () => Math.max(8, window.innerWidth - 72 - widthFor('sit'));
  const midX = () => Math.max(8, window.innerWidth * 0.44 - widthFor('wave') / 2);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const settleNow = (glideMs: number) => {
    clearTimers();
    setBubble(false);
    setPose('sit');
    setDur(glideMs);
    setX(settleX());
    setPhase('settled');
  };

  useEffect(() => {
    if (storageGet(DISMISSED_KEY)) {
      setGone(true);
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seen = storageGet(SEEN_KEY) !== null;
    if (reduced || seen) {
      setPose('sit');
      setDur(0);
      setX(settleX());
      setPhase('settled');
      setReady(true);
      return;
    }
    // First visit this session: mark seen up front so a mid-walk
    // navigation never replays the routine, then run it once.
    storageSet(SEEN_KEY);
    setPose('walk');
    setDur(0);
    setX(-widthFor('walk') - 24);
    setPhase('offscreen');
    setReady(true);
    later(() => {
      setDur(3400);
      setX(midX());
      setPhase('walk-in');
    }, 500);
    later(() => {
      setPose('wave');
      setPhase('wave');
      setBubble(true);
    }, 500 + 3400);
    later(() => {
      setBubble(false);
      setPose('walk');
      setDur(2600);
      // Land the walking pose's right edge where the sitting pose's
      // right edge will rest, so the pose swap does not jump sideways.
      setX(settleX() + widthFor('sit') - widthFor('walk'));
      setPhase('walk-over');
    }, 500 + 3400 + 3000);
    later(() => {
      setPose('sit');
      setDur(0);
      setPhase('settled');
    }, 500 + 3400 + 3000 + 2600);
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the settled spot glued beside the launcher on resize.
  useEffect(() => {
    const onResize = () => {
      if (phase === 'settled') {
        setDur(0);
        setX(settleX());
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (!ready || gone) return null;

  const walking = phase === 'walk-in' || phase === 'walk-over';
  const imgClass = walking
    ? 'wch-billi-bob-fast'
    : phase === 'wave'
      ? 'wch-billi-rock'
      : 'wch-billi-bob-slow';
  const h = heightFor(pose);

  const openChat = () => {
    if (phase !== 'settled') settleNow(450);
    window.dispatchEvent(new CustomEvent('wch:open-assistant'));
  };

  const dismiss = () => {
    storageSet(DISMISSED_KEY);
    clearTimers();
    setGone(true);
  };

  return (
    <div
      aria-hidden={false}
      className="fixed left-0 bottom-0 z-40"
      style={{
        transform: `translate3d(${x}px, 0, 0)`,
        transition: dur ? `transform ${dur}ms linear` : 'none',
        pointerEvents: 'none',
        paddingBottom: phase === 'settled'
          ? 'calc(4px + env(safe-area-inset-bottom))'
          : 'calc(8px + env(safe-area-inset-bottom))',
      }}
    >
      <style>{`
        @keyframes wch-billi-bob-fast {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @keyframes wch-billi-bob-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2.5px); }
        }
        @keyframes wch-billi-rock {
          0%, 100% { transform: rotate(-2deg); }
          50% { transform: rotate(2.5deg); }
        }
        @keyframes wch-billi-pop {
          from { opacity: 0; transform: translate(-50%, 6px) scale(0.92); }
          to { opacity: 1; transform: translate(-50%, 0) scale(1); }
        }
        .wch-billi-bob-fast { animation: wch-billi-bob-fast 0.36s ease-in-out infinite; }
        .wch-billi-bob-slow { animation: wch-billi-bob-slow 2.8s ease-in-out infinite; }
        .wch-billi-rock { animation: wch-billi-rock 0.55s ease-in-out infinite; transform-origin: 50% 85%; }
        .wch-billi-bubble { animation: wch-billi-pop 0.28s ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .wch-billi-bob-fast, .wch-billi-bob-slow, .wch-billi-rock, .wch-billi-bubble { animation: none; }
        }
      `}</style>
      <div className="relative" style={{ width: widthFor(pose), height: h }}>
        {bubble && (
          <div
            className="wch-billi-bubble absolute left-1/2 z-10 rounded-2xl px-3 py-2 text-[13px] leading-snug shadow-xl"
            style={{
              bottom: 'calc(100% + 10px)',
              transform: 'translate(-50%, 0)',
              width: 'max-content',
              maxWidth: 230,
              backgroundColor: '#ffffff',
              color: '#14213d',
              pointerEvents: 'none',
            }}
          >
            {cityPage ? CITY_GREETING : GENERAL_GREETING}
            <span
              aria-hidden="true"
              className="absolute left-1/2"
              style={{
                bottom: -7,
                marginLeft: -7,
                width: 14,
                height: 14,
                backgroundColor: '#ffffff',
                transform: 'rotate(45deg)',
                borderRadius: 2,
              }}
            />
          </div>
        )}
        <button
          type="button"
          onClick={openChat}
          aria-label={`Billi the mascot: open the ${scopeName} assistant chat`}
          title="Billi: open the assistant chat"
          className="block border-0 bg-transparent p-0 cursor-pointer transition hover:scale-105"
          style={{ pointerEvents: 'auto', width: widthFor(pose), height: h }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/images/mascot/${pose}.webp`}
            alt=""
            draggable={false}
            loading="lazy"
            className={imgClass}
            style={{ width: widthFor(pose), height: h, display: 'block', userSelect: 'none' }}
          />
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Hide Billi for this visit"
          title="Hide Billi for this visit"
          className="absolute flex items-center justify-center rounded-full text-white cursor-pointer"
          style={{
            top: -4,
            right: -4,
            width: 18,
            height: 18,
            fontSize: 12,
            lineHeight: 1,
            backgroundColor: 'rgba(10, 15, 30, 0.72)',
            border: '1px solid rgba(255, 255, 255, 0.45)',
            opacity: 0.65,
            pointerEvents: 'auto',
          }}
        >
          ×
        </button>
      </div>
    </div>
  );
}
