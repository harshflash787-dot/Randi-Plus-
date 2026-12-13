import { ArrowClockwise, Check, Microphone, Plus, Printer, Waves, WifiHigh } from '@phosphor-icons/react';
import type { CSSProperties, ReactNode } from 'react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { VOICE_BILL_PRESETS, type VoiceBillPreset } from '../data/mandiData';

const A920_W = 630;
const A920_H = 1381;

const SCREEN_BOX = { left: 45, top: 296, right: 583, bottom: 1254 };
const LOGO_BOX = { left: 191, top: 145, right: 439, bottom: 197 };
const HAND_BOX = { left: 630 - 728, top: 528, right: 630 + 684, bottom: 1868 };

function boxPercentStyle(box: { left: number; top: number; right: number; bottom: number }): CSSProperties {
  return {
    left: `${(box.left / A920_W) * 100}%`,
    top: `${(box.top / A920_H) * 100}%`,
    right: `${((A920_W - box.right) / A920_W) * 100}%`,
    bottom: `${((A920_H - box.bottom) / A920_H) * 100}%`,
  };
}

function resolvePublicAsset(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

function formatInr(val: number): string {
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
}

const MINI_BAR_HEIGHTS = [6, 12, 8, 10];
const SCREEN_BAR_HEIGHTS = [20, 36, 24, 48, 32, 56, 28, 44, 20, 40, 24, 52, 32, 36, 20];

function VoiceBars({ active, color = 'var(--color-brand-600)' }: { active: boolean; color?: string }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        color,
        opacity: active ? 1 : 0,
        transition: 'opacity 0.2s ease',
      }}
    >
      <span style={{ display: 'inline-flex', height: 12, alignItems: 'center', gap: 2 }}>
        {MINI_BAR_HEIGHTS.map((h, i) => (
          <span
            key={i}
            className={active ? 'voice-wave-bar' : ''}
            style={{
              width: 2,
              height: h,
              borderRadius: 9999,
              backgroundColor: 'currentColor',
              animationDelay: `${-((7 * i) % 10) * 0.07}s`,
            }}
          />
        ))}
      </span>
    </span>
  );
}

function BrandGlyph({ size = 28 }: { size?: number }) {
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #01a1fd, #1a6cf0)',
        display: 'inline-grid',
        placeItems: 'center',
        flexShrink: 0,
      }}
    >
      <Waves size={Math.round(size * 0.54)} weight="bold" color="#ffffff" aria-hidden="true" />
    </span>
  );
}

function SpeechBubble({
  side,
  label,
  children,
}: {
  side: 'left' | 'right';
  label: string;
  children: ReactNode;
}) {
  return (
    <div className={`voice-bubble-wrap ${side === 'right' ? 'is-right' : 'is-left'}`}>
      <div className="voice-bubble-body">
        <p style={{ margin: 0, fontSize: '0.75rem', fontWeight: 500, color: 'var(--color-ink-muted)' }}>
          {label}
        </p>
        <p style={{ margin: '2px 0 0', fontSize: '0.98rem', lineHeight: 1.38, fontWeight: 500 }}>
          {children}
        </p>
      </div>
      <svg viewBox="0 0 16 14" className="voice-bubble-tail" aria-hidden="true">
        <path d="M0 0H10C10 6 12 11 16 14C10 14 4 11 0 6Z" fill="currentColor" />
      </svg>
    </div>
  );
}

function PersonAvatar({
  face,
  label,
  speaking,
  flip = false,
}: {
  face: string;
  label: string;
  speaking: boolean;
  flip?: boolean;
}) {
  return (
    <div aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <span style={{ position: 'relative', display: 'flex' }}>
        {speaking && (
          <span
            className="listen-ring"
            style={{
              border: 'none',
              backgroundColor: 'var(--color-brand-300)',
            }}
          />
        )}
        <img
          src={resolvePublicAsset(face)}
          alt=""
          draggable={false}
          style={{
            position: 'relative',
            width: 88,
            height: 88,
            borderRadius: '50%',
            backgroundColor: 'var(--color-brand-100)',
            boxShadow: speaking
              ? '0 0 0 4px var(--color-brand-500)'
              : '0 0 0 4px var(--color-surface)',
            transform: flip ? 'scaleX(-1)' : undefined,
            transition: 'box-shadow 0.2s ease',
          }}
        />
      </span>
      <p
        style={{
          margin: 0,
          display: 'flex',
          height: 16,
          alignItems: 'center',
          gap: 6,
          fontSize: '0.78rem',
          fontWeight: 500,
          color: 'var(--color-ink-muted)',
        }}
      >
        <span>{label}</span>
        <VoiceBars active={speaking} />
      </p>
    </div>
  );
}

function ReceiptPaper({
  bill,
  billIndex,
  fromStub,
}: {
  bill: VoiceBillPreset;
  billIndex: number;
  fromStub: boolean;
}) {
  const numSuffix = 3301 + billIndex;
  return (
    <div style={{ position: 'relative' }}>
      {fromStub && <div className="receipt-edge-top" />}
      <div className="receipt-paper-card" style={{ paddingBottom: '1.6rem' }}>
        <p style={{ margin: 0, textAlign: 'center', fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase' }}>
          {bill.shopName}
        </p>
        <p style={{ margin: 0, textAlign: 'center', color: 'var(--color-receipt-print-faded)', textTransform: 'uppercase' }}>
          {bill.mandiName}
        </p>
        <div style={{ margin: '6px 0', borderTop: '1px dashed var(--color-receipt-print-faded)' }} />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 8,
            color: 'var(--color-receipt-print-faded)',
          }}
        >
          <span>#{numSuffix}</span>
          <span>{bill.timestamp}</span>
        </div>
        {bill.receiptTo && (
          <p style={{ margin: '2px 0 0', textTransform: 'uppercase' }}>TO {bill.receiptTo}</p>
        )}
        <div style={{ margin: '6px 0', borderTop: '1px dashed var(--color-receipt-print-faded)' }} />
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {bill.items.map((item) => (
            <li
              key={item.receiptLabel}
              style={{ display: 'flex', justifyContent: 'space-between', gap: 8, textTransform: 'uppercase' }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.receiptLabel}
              </span>
              <span>{item.receiptAmount}</span>
            </li>
          ))}
        </ul>
        <div style={{ margin: '6px 0', borderTop: '1px dashed var(--color-receipt-print-faded)' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase' }}>
          <span>TOTAL</span>
          <span>₹{bill.totalAmount}</span>
        </div>
        <p style={{ margin: '4px 0 0', textAlign: 'center', textTransform: 'uppercase' }}>{bill.settled}</p>
        <div className="receipt-barcode" />
        <div
          style={{
            marginTop: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            color: 'var(--color-receipt-print-faded)',
            textTransform: 'uppercase',
          }}
        >
          <BrandGlyph size={11} />
          <span>BILLED ON RANDI PLUS</span>
        </div>
      </div>
    </div>
  );
}

interface ReceiptJob {
  id: number;
  billIdx: number;
  fromStub: boolean;
  immediate?: boolean;
}

function ThermalReceiptSlot({
  job,
  retract,
  onPrinted,
  onRetracted,
  onTear,
}: {
  job: ReceiptJob | null;
  retract: boolean;
  onPrinted: (id: number) => void;
  onRetracted: (id: number) => void;
  onTear: () => void;
}) {
  const [readyId, setReadyId] = useState<number | null>(null);
  const [tornId, setTornId] = useState<number | null>(null);
  const [drag, setDrag] = useState({ x: 0, y: 0, rot: 0, pulling: false, falling: false });
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setDrag({ x: 0, y: 0, rot: 0, pulling: false, falling: false });
    if (job?.immediate) setReadyId(job.id);
  }, [job]);

  const bill = job ? VOICE_BILL_PRESETS[job.billIdx] : null;
  const isTorn = job ? tornId === job.id : false;
  const isReady = job ? readyId === job.id : false;

  const animClass = retract
    ? 'receipt-anim-retract'
    : job?.immediate
      ? ''
      : job?.fromStub
        ? 'receipt-anim-reprint'
        : 'receipt-anim-print';

  const onAnimEnd = () => {
    if (!job) return;
    if (retract) {
      onRetracted(job.id);
    } else {
      setReadyId(job.id);
      onPrinted(job.id);
    }
  };

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isReady || isTorn || retract || e.button !== 0 || !job) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    setDrag((d) => ({ ...d, pulling: true }));
  };

  const moveDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || !drag.pulling) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setDrag((d) => ({
      ...d,
      x: dx * 0.65,
      y: Math.min(20, dy * 0.65),
      rot: Math.max(-18, Math.min(18, dx * 0.1)),
    }));
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || !job) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragStartRef.current = null;
    if (Math.hypot(dx, Math.min(dy, 0)) > 58) {
      setTornId(job.id);
      setDrag({ x: dx, y: dy + 220, rot: dx >= 0 ? 18 : -18, pulling: false, falling: true });
      onTear();
    } else {
      setDrag({ x: 0, y: 0, rot: 0, pulling: false, falling: false });
    }
  };

  if (!job || !bill) return null;

  return (
    <div className="receipt-slot-wrap receipt-slot-clip">
      <div
        key={job.id}
        onAnimationEnd={onAnimEnd}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        title={isReady && !isTorn ? 'Drag up to tear receipt' : undefined}
        className={`${animClass} ${isTorn || drag.pulling ? 'receipt-stub-cut' : ''} ${
          drag.pulling ? 'receipt-shadow-lifted' : 'receipt-shadow'
        }`}
        style={{
          cursor: isReady && !isTorn ? (drag.pulling ? 'grabbing' : 'grab') : 'default',
          transform:
            drag.pulling || drag.falling
              ? `translate(${drag.x}px, ${drag.y}px) rotate(${drag.rot}deg)`
              : undefined,
          opacity: drag.falling ? 0 : 1,
          transition: drag.pulling
            ? 'none'
            : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease',
        }}
      >
        <ReceiptPaper bill={bill} billIndex={job.billIdx} fromStub={job.fromStub} />
      </div>
    </div>
  );
}

function CreditAccountScreen({
  name,
  face,
  due,
  cash,
  step,
}: {
  name: string;
  face: string;
  due: number;
  cash: number;
  step: number;
}) {
  const [displayedDue, setDisplayedDue] = useState(due);
  const cashApplied = step > 1;

  useEffect(() => {
    setDisplayedDue(due);
  }, [due]);

  useEffect(() => {
    if (!cashApplied) return;
    const target = due - cash;
    const start = due;
    const duration = 850;
    const startedAt = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const t = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayedDue(start + (target - start) * eased);
      if (t < 1) raf = requestAnimationFrame(frame);
    };
    const delayTimer = window.setTimeout(() => {
      raf = requestAnimationFrame(frame);
    }, 350);

    return () => {
      window.clearTimeout(delayTimer);
      cancelAnimationFrame(raf);
    };
  }, [cashApplied, due, cash]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--color-surface)',
        padding: '20px 20px 0',
        opacity: step > 0 ? 1 : 0,
        pointerEvents: step > 0 ? 'auto' : 'none',
        transition: 'opacity 0.28s var(--ease-symmetric)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <img
          src={resolvePublicAsset(face)}
          alt=""
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            backgroundColor: 'var(--color-brand-100)',
          }}
        />
        <div>
          <p style={{ margin: 0, fontSize: '0.98rem', fontWeight: 600 }}>{name}</p>
          <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>Credit account</p>
        </div>
      </div>

      <div
        style={{
          marginTop: 20,
          borderRadius: 14,
          backgroundColor: 'var(--color-canvas)',
          padding: 16,
        }}
      >
        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--color-ink-muted)' }}>
          {cashApplied ? 'Left to pay' : 'Credit due'}
        </p>
        <p
          className="font-mono-num"
          style={{ margin: '4px 0 0', fontSize: '1.65rem', fontWeight: 600, color: 'var(--color-ink)' }}
        >
          {formatInr(displayedDue)}
        </p>
        <p
          className="font-mono-num"
          style={{
            margin: '2px 0 0',
            fontSize: '0.78rem',
            color: 'var(--color-ink-muted)',
            textDecoration: 'line-through',
            opacity: cashApplied ? 1 : 0,
            transition: 'opacity 0.25s ease',
          }}
        >
          {formatInr(due)}
        </p>
      </div>

      <div
        style={{
          marginTop: 12,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          borderRadius: 14,
          border: '1px solid var(--color-line)',
          padding: '12px 16px',
          opacity: cashApplied ? 1 : 0,
          transform: cashApplied ? 'translateY(0)' : 'translateY(8px)',
          transition: 'opacity 0.28s ease, transform 0.28s ease',
        }}
      >
        <span
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            backgroundColor: 'var(--color-success-50)',
            color: 'var(--color-success-600)',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
          }}
        >
          <Check size={18} weight="bold" />
        </span>
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 500 }}>Cash received</p>
          <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--color-ink-muted)' }}>Just now</p>
        </div>
        <p
          className="font-mono-num"
          style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-success-600)' }}
        >
          −{formatInr(cash)}
        </p>
      </div>
    </div>
  );
}

export function VoiceBillingSimulator() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [presetIdx, setPresetIdx] = useState(0);
  const [runId, setRunId] = useState(0);
  const [started, setStarted] = useState(false);

  // Conversation timeline states
  const [talkLinesShown, setTalkLinesShown] = useState(0);
  const [screenPhase, setScreenPhase] = useState<'waiting' | 'listening' | 'billing' | 'printing'>('waiting');
  const [heardWords, setHeardWords] = useState(0);
  const [billLinesShown, setBillLinesShown] = useState(0);
  const [printedRunId, setPrintedRunId] = useState<number | null>(null);

  // Receipt printer states
  const [receiptJob, setReceiptJob] = useState<ReceiptJob | null>({
    id: -1,
    billIdx: 0,
    fromStub: false,
    immediate: true,
  });
  const [retracting, setRetracting] = useState(false);
  const [hasStub, setHasStub] = useState(false);
  const stubIdCounterRef = useRef(-1);

  const screenViewportRef = useRef<HTMLDivElement | null>(null);
  const screenCanvasRef = useRef<HTMLDivElement | null>(null);

  const bill = VOICE_BILL_PRESETS[presetIdx];
  const talk = bill.talk;
  const spokenWords = bill.spokenHindi.split(' ');

  // Start automatically when scrolled into view
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -25% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Scale 390x694 screen canvas to fit A920 viewport
  useLayoutEffect(() => {
    const viewport = screenViewportRef.current;
    const canvas = screenCanvasRef.current;
    if (!viewport || !canvas) return;
    const updateScale = () => {
      if (canvas.offsetWidth) {
        canvas.style.transform = `scale(${viewport.clientWidth / canvas.offsetWidth})`;
      }
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(viewport);
    return () => ro.disconnect();
  }, []);

  const startScenario = useCallback(
    (nextIdx: number) => {
      if (receiptJob && !hasStub) {
        setRetracting(true);
      }
      setPresetIdx(nextIdx);
      setStarted(true);
      setRunId((r) => r + 1);
      setTalkLinesShown(0);
      setScreenPhase('waiting');
      setHeardWords(0);
      setBillLinesShown(0);
      setPrintedRunId(null);
    },
    [receiptJob, hasStub]
  );

  // Orchestrate written conversation -> listening -> billing -> printing
  useEffect(() => {
    if (!started) return;
    const timers: number[] = [];
    const at = (sec: number, fn: () => void) => timers.push(window.setTimeout(fn, sec * 1000));

    let t = 0;
    talk.forEach((_, idx) => {
      at(t, () => setTalkLinesShown(idx + 1));
      t += 2.25;
    });

    at(t, () => {
      setScreenPhase('listening');
      setReceiptJob((prev) => {
        if (prev && !hasStub) setRetracting(true);
        return prev;
      });
    });
    const wordStep = 0.2;
    for (let w = 1; w <= spokenWords.length; w++) {
      at(t + w * wordStep, () => setHeardWords(w));
    }

    t += spokenWords.length * wordStep + 0.7;
    at(t, () => setScreenPhase('billing'));

    t += 0.6;
    for (let row = 1; row <= bill.items.length + 1; row++) {
      at(t + row * 0.38, () => setBillLinesShown(row));
    }

    t += (bill.items.length + 1) * 0.38 + 0.7;
    at(t, () => {
      setScreenPhase('printing');
      setRetracting(false);
      setReceiptJob({ id: runId, billIdx: presetIdx, fromStub: hasStub });
      setHasStub(false);
    });

    return () => timers.forEach(clearTimeout);
  }, [started, runId, presetIdx, talk, spokenWords.length, bill.items.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const visibleTalkTurns = talk.slice(0, talkLinesShown);
  const latestTurn = talkLinesShown > 0 ? talk[talkLinesShown - 1] : null;
  const speakingWho: 'trader' | 'customer' | 'machine' | null = !started
    ? null
    : screenPhase === 'listening'
      ? 'trader'
      : screenPhase === 'waiting' && latestTurn
        ? latestTurn.who
        : null;

  const creditStep =
    screenPhase !== 'waiting'
      ? 0
      : visibleTalkTurns.reduce(
          (acc, turn) => (turn.shows === 'cash' ? 2 : turn.shows === 'credit' ? Math.max(acc, 1) : acc),
          0
        );

  const visibleChatBubbles = [
    ...visibleTalkTurns
      .map((turn, idx) => ({ ...turn, key: `t-${idx}`, live: false }))
      .filter((turn) => turn.who !== 'machine'),
    ...(screenPhase !== 'waiting'
      ? [{ who: 'trader' as const, text: bill.spokenHindi, key: 'live', live: true }]
      : []),
  ].slice(-2);

  const isPrinted = printedRunId === runId;
  const machineReply =
    screenPhase === 'billing'
      ? 'ठीक है!'
      : screenPhase === 'printing'
        ? isPrinted
          ? 'बिल प्रिंट हो गया है'
          : 'प्रिंट हो रहा है…'
        : visibleTalkTurns.filter((t) => t.who === 'machine').slice(-1)[0]?.text ?? null;

  const isListeningScreen = screenPhase === 'waiting' || screenPhase === 'listening';
  const isCreditMode = bill.settled.startsWith('On credit');

  return (
    <section id="voice-billing" style={{ padding: '4.5rem 0 5.5rem', overflowX: 'clip' }}>
      <div className="site-container" ref={containerRef}>
        <h2 className="site-h2">
          Bharat ki mandi, Bharat ka AI.
          <span className="site-h2-accent">Ek machine. Poori mandi ka hisaab.</span>
        </h2>

        <div className="voice-billing-stage">
          {/* Left: Raju Bhai & Trader Conversation + Chips */}
          <div lang="hi" className="voice-talk-col">
            <div aria-hidden="true" className="voice-bubbles-box">
              {visibleChatBubbles.map((bubble) => {
                const isTrader = bubble.who === 'trader';
                const words = bubble.text.split(' ');
                return (
                  <SpeechBubble
                    key={`${runId}-${bubble.key}`}
                    side={isTrader ? 'right' : 'left'}
                    label={isTrader ? 'आप' : bill.customerName}
                  >
                    {words.map((word, wIdx) => (
                      <span
                        key={wIdx}
                        style={{
                          opacity: bubble.live ? (wIdx < heardWords ? 1 : 0) : 1,
                          transition: 'opacity 0.35s var(--ease-symmetric)',
                        }}
                      >
                        {word}{' '}
                      </span>
                    ))}
                  </SpeechBubble>
                );
              })}
            </div>

            {/* Avatars Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                paddingInline: 8,
              }}
            >
              <PersonAvatar
                face={bill.face}
                label={bill.customerName}
                speaking={speakingWho === 'customer'}
              />

              <button
                type="button"
                aria-label="बातचीत फिर से देखें"
                title="बातचीत फिर से देखें"
                onClick={() => startScenario(presetIdx)}
                style={{
                  marginBottom: 46,
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  border: '1px solid var(--color-line-strong)',
                  backgroundColor: '#ffffff',
                  color: 'var(--color-brand-600)',
                  boxShadow: '0 6px 18px rgba(11, 27, 63, 0.08)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <ArrowClockwise size={18} weight="bold" />
              </button>

              <PersonAvatar
                face="media/people/gupta.svg"
                label="आप"
                speaking={speakingWho === 'trader'}
                flip
              />
            </div>

            {/* Machine Spoken Reply Pill */}
            <div
              aria-hidden="true"
              style={{
                display: 'flex',
                height: 44,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {machineReply && (
                <p
                  key={`${runId}-${machineReply}`}
                  style={{
                    margin: 0,
                    display: 'inline-flex',
                    minHeight: 40,
                    alignItems: 'center',
                    gap: 8,
                    borderRadius: 9999,
                    backgroundColor: 'var(--color-brand-600)',
                    color: '#ffffff',
                    padding: '4px 16px 4px 5px',
                    fontSize: '0.92rem',
                    fontWeight: 500,
                    boxShadow: '0 10px 24px -8px rgba(26, 108, 240, 0.5)',
                    animation: 'screenIn 0.25s ease both',
                  }}
                >
                  <BrandGlyph size={30} />
                  <span>{machineReply}</span>
                  <VoiceBars active={speakingWho === 'machine'} color="#ffffff" />
                </p>
              )}
            </div>

            {/* Commodity Selector Chips */}
            <div style={{ marginTop: 8 }}>
              <h3 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 600, color: 'var(--color-ink)' }}>
                खुद बोलकर देखिए
              </h3>
              <ul
                style={{
                  listStyle: 'none',
                  margin: '12px 0 0',
                  padding: 0,
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                {VOICE_BILL_PRESETS.map((preset, idx) => {
                  const active = idx === presetIdx;
                  return (
                    <li key={preset.id}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => startScenario(idx)}
                        className="raise-pill"
                        style={{
                          padding: '0.5rem 0.95rem',
                          borderRadius: 9999,
                          border: active
                            ? '1.5px solid var(--color-brand-600)'
                            : '1px solid var(--color-line-strong)',
                          backgroundColor: active ? 'var(--color-brand-600)' : '#ffffff',
                          color: active ? '#ffffff' : 'var(--color-ink)',
                          fontSize: '0.88rem',
                          fontWeight: 600,
                          boxShadow: '0 4px 12px rgba(11, 27, 63, 0.06)',
                        }}
                      >
                        <Microphone
                          size={16}
                          weight="fill"
                          color={active ? '#ffffff' : 'var(--color-brand-600)'}
                        />
                        <span>{preset.chipLabel}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Right: Real Hand + Pine Labs A920 POS Machine + Thermal Receipt */}
          <div className="voice-device-col">
            <div style={{ position: 'relative' }}>
              <ThermalReceiptSlot
                job={receiptJob}
                retract={retracting}
                onPrinted={(id) => {
                  if (id === runId) setPrintedRunId(id);
                }}
                onRetracted={(id) => {
                  setRetracting(false);
                  setReceiptJob((prev) => (prev?.id === id ? null : prev));
                }}
                onTear={() => {
                  if (!receiptJob) return;
                  stubIdCounterRef.current -= 1;
                  setRetracting(false);
                  setReceiptJob({
                    id: stubIdCounterRef.current,
                    billIdx: receiptJob.billIdx,
                    fromStub: true,
                    immediate: true,
                  });
                  setHasStub(true);
                }}
              />

              <div className="a920-shell">
                {/* Back Palm Hand Layer */}
                <div className="a920-hand-layer" style={boxPercentStyle(HAND_BOX)}>
                  <img src={resolvePublicAsset('media/hand-palm.webp')} alt="" draggable={false} />
                </div>

                {/* Pine Labs A920 Terminal Body */}
                <img
                  src={resolvePublicAsset('media/billing-machine-a920-v5.webp')}
                  alt="Randi Plus running on the Pine Labs A920 billing machine"
                  draggable={false}
                  className="a920-device-img"
                />

                {/* Top Bezel Brand Mark */}
                <div
                  style={{
                    position: 'absolute',
                    ...boxPercentStyle(LOGO_BOX),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    pointerEvents: 'none',
                  }}
                >
                  <BrandGlyph size={18} />
                  <span
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      letterSpacing: '-0.02em',
                      color: '#0b1b3f',
                    }}
                  >
                    Randi Plus
                  </span>
                </div>

                {/* Live Interactive POS Screen */}
                <div ref={screenViewportRef} className="a920-screen-viewport" style={boxPercentStyle(SCREEN_BOX)}>
                  <div ref={screenCanvasRef} className="a920-screen-canvas">
                    {/* Status Bar */}
                    <div
                      style={{
                        display: 'flex',
                        height: 44,
                        flexShrink: 0,
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingInline: 28,
                        fontSize: '0.84rem',
                        fontWeight: 600,
                      }}
                    >
                      <span className="font-mono-num">{bill.timestamp.split(' ').slice(-1)[0]}</span>
                      <WifiHigh size={20} weight="bold" />
                    </div>

                    {/* App Header */}
                    <div
                      style={{
                        display: 'flex',
                        flexShrink: 0,
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderBottom: '1px solid var(--color-line)',
                        padding: '4px 20px 14px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <BrandGlyph size={28} />
                        <div>
                          <p style={{ margin: 0, fontSize: '0.96rem', fontWeight: 600 }}>New bill</p>
                          <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--color-ink-muted)' }}>
                            {bill.shopName}
                          </p>
                        </div>
                      </div>
                      <span
                        style={{
                          padding: '4px 12px',
                          borderRadius: 9999,
                          backgroundColor: 'var(--color-brand-50)',
                          color: 'var(--color-brand-700)',
                          fontSize: '0.82rem',
                          fontWeight: 500,
                        }}
                      >
                        {bill.langLabel}
                      </span>
                    </div>

                    {/* Screen Main Viewport */}
                    <div style={{ position: 'relative', flex: 1 }}>
                      {/* Listening / Mic View */}
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          display: 'flex',
                          flexDirection: 'column',
                          padding: '32px 24px 36px',
                          opacity: isListeningScreen ? 1 : 0,
                          pointerEvents: isListeningScreen ? 'auto' : 'none',
                          transition: 'opacity 0.25s var(--ease-symmetric)',
                        }}
                      >
                        <p style={{ margin: 0, fontSize: '1.35rem', lineHeight: 1.38, fontWeight: 500 }}>
                          {spokenWords.map((word, wIdx) => (
                            <span
                              key={wIdx}
                              style={{
                                opacity: wIdx < heardWords ? 1 : 0,
                                transition: 'opacity 0.45s var(--ease-symmetric)',
                              }}
                            >
                              {word}{' '}
                            </span>
                          ))}
                        </p>

                        <div
                          style={{
                            marginTop: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 24,
                          }}
                        >
                          <div style={{ display: 'flex', height: 56, alignItems: 'center', gap: 6 }}>
                            {SCREEN_BAR_HEIGHTS.map((h, i) => (
                              <span
                                key={i}
                                className={screenPhase === 'listening' ? 'voice-wave-bar' : ''}
                                style={{
                                  width: 6,
                                  height: h,
                                  borderRadius: 9999,
                                  backgroundColor: 'var(--color-brand-500)',
                                  transform: screenPhase === 'listening' ? undefined : 'scaleY(0.2)',
                                  transition: 'transform 0.25s ease',
                                  animationDelay: `${-((7 * i) % 10) * 0.07}s`,
                                }}
                              />
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => startScenario((presetIdx + 1) % VOICE_BILL_PRESETS.length)}
                            aria-label="Speak bill"
                            style={{
                              position: 'relative',
                              width: 80,
                              height: 80,
                              borderRadius: '50%',
                              border: 'none',
                              backgroundColor: 'var(--color-brand-600)',
                              color: '#ffffff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            {screenPhase === 'listening' && (
                              <span
                                className="listen-ring"
                                style={{ border: 'none', backgroundColor: 'var(--color-brand-500)' }}
                              />
                            )}
                            <Microphone size={32} weight="fill" style={{ position: 'relative' }} />
                          </button>
                        </div>
                      </div>

                      {/* Credit Account View (Raju Bhai credit & cash received) */}
                      {bill.credit && (
                        <CreditAccountScreen
                          name={bill.receiptTo ?? bill.customerName}
                          face={bill.face}
                          due={bill.credit.due}
                          cash={bill.credit.cash}
                          step={creditStep}
                        />
                      )}

                      {/* Itemized Bill & Controls View */}
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          display: 'flex',
                          flexDirection: 'column',
                          padding: '16px 20px 24px',
                          opacity: isListeningScreen ? 0 : 1,
                          pointerEvents: isListeningScreen ? 'none' : 'auto',
                          transition: 'opacity 0.25s var(--ease-symmetric)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            gap: 10,
                            borderRadius: 14,
                            backgroundColor: 'var(--color-canvas)',
                            padding: '12px 14px',
                          }}
                        >
                          <Microphone
                            size={16}
                            weight="fill"
                            color="var(--color-brand-600)"
                            style={{ marginTop: 2, flexShrink: 0 }}
                          />
                          <p
                            style={{
                              margin: 0,
                              fontSize: '0.82rem',
                              color: 'var(--color-ink-muted)',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {bill.spokenHindi}
                          </p>
                        </div>

                        <div
                          className="font-mono-num"
                          style={{
                            marginTop: 16,
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '0.78rem',
                            color: 'var(--color-ink-muted)',
                          }}
                        >
                          <span>Bill #{3301 + presetIdx}</span>
                          <span>{bill.timestamp}</span>
                        </div>

                        <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: 0 }}>
                          {bill.items.map((item, idx) => (
                            <li
                              key={item.receiptLabel}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                paddingBlock: 10,
                                borderTop: idx > 0 ? '1px solid var(--color-line)' : 'none',
                                opacity: idx < billLinesShown ? 1 : 0,
                                transition: 'opacity 0.25s var(--ease-symmetric)',
                              }}
                            >
                              <div>
                                <p style={{ margin: 0, fontSize: '0.94rem', fontWeight: 500 }}>
                                  {item.screenItem ?? item.receiptLabel}
                                </p>
                                {item.screenDetail && (
                                  <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>
                                    {item.screenDetail}
                                  </p>
                                )}
                              </div>
                              <p className="font-mono-num" style={{ margin: 0, fontSize: '0.94rem', fontWeight: 500 }}>
                                ₹{item.receiptAmount}
                              </p>
                            </li>
                          ))}
                        </ul>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'flex-end',
                            justifyContent: 'space-between',
                            borderTop: '1px solid var(--color-line-strong)',
                            paddingTop: 12,
                            opacity: billLinesShown > bill.items.length ? 1 : 0,
                            transition: 'opacity 0.25s var(--ease-symmetric)',
                          }}
                        >
                          <div>
                            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--color-ink-muted)' }}>Total</p>
                            <span
                              style={{
                                display: 'inline-block',
                                marginTop: 4,
                                padding: '3px 10px',
                                borderRadius: 9999,
                                fontSize: '0.74rem',
                                fontWeight: 600,
                                backgroundColor: isCreditMode ? 'var(--color-warning-50)' : 'var(--color-success-50)',
                                color: isCreditMode ? 'var(--color-warning-600)' : 'var(--color-success-600)',
                              }}
                            >
                              {bill.settled}
                            </span>
                          </div>
                          <p className="font-mono-num" style={{ margin: 0, fontSize: '1.55rem', fontWeight: 600 }}>
                            ₹{bill.totalAmount}
                          </p>
                        </div>

                        {/* Interactive Bottom Action Bar on Screen */}
                        <div style={{ position: 'relative', marginTop: 'auto', height: 56, fontWeight: 500 }}>
                          <div
                            style={{
                              position: 'absolute',
                              inset: 0,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 8,
                              borderRadius: 9999,
                              backgroundColor:
                                screenPhase === 'printing' ? 'var(--color-brand-700)' : 'var(--color-brand-600)',
                              color: '#ffffff',
                              fontSize: '1rem',
                              opacity: isPrinted ? 0 : 1,
                              transition: 'opacity 0.25s ease, background-color 0.25s ease',
                            }}
                          >
                            <Printer size={22} weight="bold" />
                            <span>{screenPhase === 'printing' ? 'Printing…' : 'Print bill'}</span>
                          </div>

                          <div
                            style={{
                              position: 'absolute',
                              inset: 0,
                              display: 'flex',
                              gap: 12,
                              opacity: isPrinted ? 1 : 0,
                              pointerEvents: isPrinted ? 'auto' : 'none',
                              transition: 'opacity 0.25s ease',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => startScenario(presetIdx)}
                              style={{
                                flex: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 8,
                                borderRadius: 9999,
                                border: 'none',
                                backgroundColor: 'var(--color-brand-50)',
                                color: 'var(--color-brand-700)',
                                fontSize: '0.95rem',
                                fontWeight: 600,
                              }}
                            >
                              <Printer size={20} weight="bold" />
                              <span>Reprint</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => startScenario((presetIdx + 1) % VOICE_BILL_PRESETS.length)}
                              style={{
                                flex: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 8,
                                borderRadius: 9999,
                                border: 'none',
                                backgroundColor: 'var(--color-brand-600)',
                                color: '#ffffff',
                                fontSize: '0.95rem',
                                fontWeight: 600,
                              }}
                            >
                              <Plus size={20} weight="bold" />
                              <span>New bill</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Front Fingers Hand Layer Gripping Terminal */}
                <div className="a920-hand-layer" style={boxPercentStyle(HAND_BOX)}>
                  <img src={resolvePublicAsset('media/hand-fingers.webp')} alt="" draggable={false} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
