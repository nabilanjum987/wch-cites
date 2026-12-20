'use client';

// The WorldCityHub globe mascot (owner order, 20 Dec 2026: replace
// the Billi cat with a world/globe character; behaviour unchanged
// from the approved 8 Nov 2026 routine).
//
// Behaviour, exactly as approved from the owner's sample: the globe
// walks in along the bottom of the screen across its full width,
// stops midway, waves with a greeting bubble, then walks on and
// settles in the bottom-right corner as a small idle figure. Since
// 20 Dec 2026 (owner order: "doosra gola khatam kar do") the globe
// is the ONLY chatbot launcher on every page: the old round
// CityAssistant button is gone, and clicking the globe opens the
// assistant panel via the onOpen callback from GlobalAssistant
// (page-level panel where the page carries one, generic fallback
// panel everywhere else). The assistant itself is final and
// untouched: no answers, panel content or quick buttons change.
//
// The full routine runs ONCE per session (sessionStorage flag). On
// later pages of the same session, and for visitors who prefer
// reduced motion, the globe appears directly in the settled spot.
// The tiny x during the walk only skips the routine and settles the
// globe; it never removes it, because the globe is now the only
// chat entry point. The
// walkway never blocks the page: the fixed layer is click-through
// and only the mascot itself takes pointer events.

import { useEffect, useRef, useState } from 'react';

const SEEN_KEY = 'wch-globe-seen';

const CITY_GREETING = 'Assalam o Alaikum! Is sheher ke bare mein kuch poochna hai?';
const GENERAL_GREETING = 'Hello! I am your WorldCityHub guide. Tap me to open the chat.';

type Pose = 'walk' | 'wave' | 'sit';
type Phase = 'offscreen' | 'walk-in' | 'wave' | 'walk-over' | 'settled';

const ASPECT: Record<Pose, number> = {
  walk: 360 / 420,
  wave: 360 / 420,
  sit: 360 / 420,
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

export default function Mascot({ cityPage, onOpen }: { cityPage: boolean; onOpen?: () => void }) {
  const [ready, setReady] = useState(false);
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
  // Settled spot: bottom-right corner where the old round launcher
  // sat (right edge 16px from the screen edge). The globe alone is
  // the chatbot launcher now, so it takes that corner itself.
  const settleX = () => Math.max(8, window.innerWidth - 16 - widthFor('sit'));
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

  // Keep the settled spot glued to the corner on resize.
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

  if (!ready) return null;

  const walking = phase === 'walk-in' || phase === 'walk-over';
  const imgClass = walking
    ? 'wch-mascot-bob-fast'
    : phase === 'wave'
      ? 'wch-mascot-rock'
      : 'wch-mascot-bob-slow';
  const h = heightFor(pose);

  const openChat = () => {
    if (phase !== 'settled') settleNow(450);
    if (onOpen) onOpen();
    else window.dispatchEvent(new CustomEvent('wch:open-assistant'));
  };

  // The x only skips the walk routine and settles the globe in its
  // corner. It must never remove the globe: it is the only chat
  // entry point on the page.
  const skipRoutine = () => {
    storageSet(SEEN_KEY);
    settleNow(450);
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
        @keyframes wch-mascot-bob-fast {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @keyframes wch-mascot-bob-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2.5px); }
        }
        @keyframes wch-mascot-rock {
          0%, 100% { transform: rotate(-2deg); }
          50% { transform: rotate(2.5deg); }
        }
        @keyframes wch-mascot-pop {
          from { opacity: 0; transform: translate(-50%, 6px) scale(0.92); }
          to { opacity: 1; transform: translate(-50%, 0) scale(1); }
        }
        .wch-mascot-bob-fast { animation: wch-mascot-bob-fast 0.36s ease-in-out infinite; }
        .wch-mascot-bob-slow { animation: wch-mascot-bob-slow 2.8s ease-in-out infinite; }
        .wch-mascot-rock { animation: wch-mascot-rock 0.55s ease-in-out infinite; transform-origin: 50% 85%; }
        .wch-mascot-bubble { animation: wch-mascot-pop 0.28s ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .wch-mascot-bob-fast, .wch-mascot-bob-slow, .wch-mascot-rock, .wch-mascot-bubble { animation: none; }
        }
      `}</style>
      <div className="relative" style={{ width: widthFor(pose), height: h }}>
        {bubble && (
          <div
            className="wch-mascot-bubble absolute left-1/2 z-10 rounded-2xl px-3 py-2 text-[13px] leading-snug shadow-xl"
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
          aria-label="Open WorldCityHub chat assistant"
          title="Open WorldCityHub chat assistant"
          className="block border-0 bg-transparent p-0 cursor-pointer transition hover:scale-105"
          style={{ pointerEvents: 'auto', width: widthFor(pose), height: h }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/images/mascot/globe-${pose}.svg`}
            alt=""
            draggable={false}
            loading="lazy"
            className={imgClass}
            style={{ width: widthFor(pose), height: h, display: 'block', userSelect: 'none' }}
          />
        </button>
        {phase !== 'settled' && (
        <button
          type="button"
          onClick={skipRoutine}
          aria-label="Skip the mascot walk"
          title="Skip the mascot walk"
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
        )}
      </div>
    </div>
  );
}
