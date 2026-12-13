import { Clock, Lightning, Minus, Plus, ShieldCheck } from '@phosphor-icons/react';
import { PointerEvent, TouchEvent, useEffect, useMemo, useRef, useState } from 'react';
import { COMMODITY_RISKS, PARTNER_BADGES } from '../data/mandiData';

interface RiskAndCoverSectionProps {
  onNavigate: (path: string) => void;
}

const CARD_THEMES: Array<{
  id: 'navy' | 'mango' | 'leaf' | 'onyx';
  label: string;
  swatch: string;
  gradient: string;
}> = [
  { id: 'navy', label: 'Navy', swatch: '#0c2d8a', gradient: 'var(--gradient-id-card)' },
  { id: 'mango', label: 'Mango', swatch: '#e4572e', gradient: 'var(--gradient-id-card-mango)' },
  { id: 'leaf', label: 'Leaf', swatch: '#146c43', gradient: 'var(--gradient-id-card-leaf)' },
  { id: 'onyx', label: 'Onyx', swatch: '#1a1b20', gradient: 'var(--gradient-id-card-onyx)' },
];

export function RiskAndCoverSection({ onNavigate }: RiskAndCoverSectionProps) {
  const [commodityKey, setCommodityKey] = useState(COMMODITY_RISKS[0].key);
  const [trucks, setTrucks] = useState(5);
  const [cardName, setCardName] = useState('');
  const [cardColor, setCardColor] = useState<'navy' | 'mango' | 'leaf' | 'onyx'>('navy');

  const tiltRef = useRef<HTMLDivElement | null>(null);
  const flipRef = useRef<HTMLDivElement | null>(null);
  const glossFrontRef = useRef<HTMLDivElement | null>(null);
  const glossBackRef = useRef<HTMLDivElement | null>(null);
  const springRef = useRef({
    rx: 0,
    ry: 0,
    scale: 1,
    vrx: 0,
    vry: 0,
    vscale: 0,
    targetRx: 0,
    targetRy: 0,
    targetScale: 1,
    spinY: 0,
    flipTarget: null as number | null,
    vflip: 0,
    gx: 50,
    gy: 20,
    interacting: false,
  });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const s = springRef.current;

      if (prefersReduced) {
        s.rx = s.targetRx;
        s.ry = s.targetRy;
        s.scale = s.targetScale;
        if (s.flipTarget !== null) {
          s.spinY = s.flipTarget;
          s.flipTarget = null;
        }
      } else {
        // Spring tilt (up/down rotateX & left/right rotateY + scale 1.03 on hover/touch)
        const kTilt = 0.16;
        const dTilt = 0.74;
        s.vrx = (s.vrx + (s.targetRx - s.rx) * kTilt) * dTilt;
        s.vry = (s.vry + (s.targetRy - s.ry) * kTilt) * dTilt;
        s.vscale = (s.vscale + (s.targetScale - s.scale) * kTilt) * dTilt;
        s.rx += s.vrx;
        s.ry += s.vry;
        s.scale += s.vscale;

        // Inner card rotation: click flip spring OR continuous idle turntable (~25.7 deg/sec)
        if (s.flipTarget !== null) {
          const kFlip = 0.11;
          const dFlip = 0.79;
          s.vflip = (s.vflip + (s.flipTarget - s.spinY) * kFlip) * dFlip;
          s.spinY += s.vflip;
          if (Math.abs(s.flipTarget - s.spinY) < 0.08 && Math.abs(s.vflip) < 0.08) {
            s.spinY = s.flipTarget;
            s.vflip = 0;
            s.flipTarget = null;
          }
        } else if (!s.interacting) {
          s.spinY = s.spinY + 25.7 * dt;
        }
      }

      if (tiltRef.current) {
        const isNeutral =
          !s.interacting &&
          Math.abs(s.scale - 1) < 0.0005 &&
          Math.abs(s.rx) < 0.01 &&
          Math.abs(s.ry) < 0.01;
        tiltRef.current.style.transform = isNeutral
          ? 'none'
          : `scale(${s.scale.toFixed(4)}) rotateX(${s.rx.toFixed(3)}deg) rotateY(${s.ry.toFixed(3)}deg)`;
      }
      if (flipRef.current) {
        flipRef.current.style.transform = `rotateY(${s.spinY.toFixed(3)}deg)`;
      }

      const glossBg = `radial-gradient(circle at ${s.gx.toFixed(1)}% ${s.gy.toFixed(
        1
      )}%, rgba(255,255,255,0.42), rgba(255,255,255,0.08) 38%, transparent 65%)`;
      if (glossFrontRef.current) {
        glossFrontRef.current.style.background = glossBg;
        glossFrontRef.current.style.opacity = s.interacting ? '1' : '0.35';
      }
      if (glossBackRef.current) {
        glossBackRef.current.style.background = glossBg;
        glossBackRef.current.style.opacity = s.interacting ? '1' : '0.35';
      }

      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const updateTiltFromClientXY = (rect: DOMRect, clientX: number, clientY: number) => {
    const nx = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const ny = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    springRef.current.targetRx = (0.5 - ny) * 22;
    springRef.current.targetRy = (nx - 0.5) * 22;
    springRef.current.targetScale = 1.03;
    springRef.current.gx = nx * 100;
    springRef.current.gy = ny * 100;
    springRef.current.interacting = true;
  };

  const handlePointerEnter = (e: PointerEvent<HTMLDivElement>) => {
    updateTiltFromClientXY(e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    updateTiltFromClientXY(e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY);
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches[0]) {
      updateTiltFromClientXY(
        e.currentTarget.getBoundingClientRect(),
        e.touches[0].clientX,
        e.touches[0].clientY
      );
    }
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches[0]) {
      updateTiltFromClientXY(
        e.currentTarget.getBoundingClientRect(),
        e.touches[0].clientX,
        e.touches[0].clientY
      );
    }
  };

  const resetInteraction = () => {
    springRef.current.targetRx = 0;
    springRef.current.targetRy = 0;
    springRef.current.targetScale = 1;
    springRef.current.gx = 50;
    springRef.current.gy = 20;
    springRef.current.interacting = false;
  };

  const handleFlipCard = () => {
    const s = springRef.current;
    const base = s.flipTarget ?? s.spinY;
    // Snap cleanly to the next 180-deg face opposite the current orientation
    s.flipTarget = Math.round(base / 180) * 180 + 180;
  };

  const profile = useMemo(
    () => COMMODITY_RISKS.find((c) => c.key === commodityKey) ?? COMMODITY_RISKS[0],
    [commodityKey]
  );

  const hitPct = Math.min(97, Math.max(18, profile.baseHitPct + (trucks - 5) * 5));
  const isHighRisk = hitPct >= profile.highRiskThreshold;
  const affectedTrucks = Math.max(1, Math.round((trucks * hitPct) / 250));
  const minLoss = (profile.lossPerTruckMinLakh * trucks).toFixed(1);
  const maxLoss = (profile.lossPerTruckMaxLakh * trucks).toFixed(1);
  const needleAngleDeg = -110 + (hitPct / 100) * 220;

  const cardBg = CARD_THEMES.find((t) => t.id === cardColor)?.gradient ?? 'var(--gradient-id-card)';

  return (
    <section id="insurance-risk" style={{ padding: '4.5rem 0', overflowX: 'clip' }}>
      <div className="site-container">
        <h2 className="site-h2">
          Mandi Ka Risk Samajhkar Banaya.
          <span className="site-h2-accent">Mandi Walon Ke Liye Bana.</span>
        </h2>

        {/* Controls */}
        <div
          style={{
            marginTop: '2.25rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '1rem',
          }}
        >
          <label
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.35rem',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: 'var(--color-ink-muted)',
            }}
          >
            <span>What do you send?</span>
            <select
              aria-label="What do you send?"
              value={commodityKey}
              onChange={(e) => setCommodityKey(e.target.value)}
              style={{
                minWidth: 215,
                height: 44,
                borderRadius: '9999px',
                border: '1px solid var(--color-line-strong)',
                backgroundColor: '#ffffff',
                padding: '0 1rem',
                fontWeight: 600,
                color: 'var(--color-ink)',
              }}
            >
              {COMMODITY_RISKS.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.35rem',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: 'var(--color-ink-muted)',
            }}
          >
            <span>Your trucks</span>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                height: 44,
                backgroundColor: '#ffffff',
                borderRadius: '9999px',
                border: '1px solid var(--color-line-strong)',
                padding: '0 0.35rem',
                gap: '0.5rem',
              }}
            >
              <button
                type="button"
                aria-label="One truck fewer"
                onClick={() => setTrucks((n) => Math.max(1, n - 1))}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  border: 'none',
                  backgroundColor: 'var(--color-brand-50)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Minus size={14} weight="bold" />
              </button>
              <span
                className="font-mono-num"
                style={{ minWidth: 28, textAlign: 'center', fontWeight: 700, color: 'var(--color-ink)' }}
              >
                {trucks}
              </span>
              <button
                type="button"
                aria-label="One truck more"
                onClick={() => setTrucks((n) => Math.min(30, n + 1))}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  border: 'none',
                  backgroundColor: 'var(--color-brand-50)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Plus size={14} weight="bold" />
              </button>
            </div>
          </div>
        </div>

        {/* Full-width Risk Report Card (with Radial Gauge Needle matching original) */}
        <article className="site-card" style={{ marginTop: '2rem', padding: '1.75rem 2rem' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: '1rem',
              borderBottom: '1px solid var(--color-line)',
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600 }}>
                {profile.label} risk report
              </h3>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)', marginTop: 2 }}>
                {trucks} {trucks === 1 ? 'truck' : 'trucks'}
              </div>
            </div>
            <span
              style={{
                padding: '0.28rem 0.78rem',
                borderRadius: '9999px',
                backgroundColor: isHighRisk ? 'var(--color-danger-50)' : 'var(--color-warning-50)',
                color: isHighRisk ? 'var(--color-danger-500)' : 'var(--color-warning-600)',
                fontSize: '0.78rem',
                fontWeight: 700,
              }}
            >
              {isHighRisk ? 'High risk' : 'Risky'}
            </span>
          </div>

          <div
            style={{
              marginTop: '1.5rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '2rem',
              alignItems: 'center',
            }}
          >
            {/* Radial Tick-Gauge Meter */}
            <div style={{ textAlign: 'center' }}>
              <svg viewBox="0 0 180 125" style={{ width: 175, height: 'auto', margin: '0 auto', display: 'block' }}>
                {Array.from({ length: 29 }).map((_, idx) => {
                  const angle = (-110 + (idx / 28) * 220) * (Math.PI / 180);
                  const pctMark = (idx / 28) * 100;
                  const active = pctMark <= hitPct;
                  const r1 = 62;
                  const r2 = idx % 4 === 0 ? 74 : 70;
                  const x1 = 90 + r1 * Math.sin(angle);
                  const y1 = 88 - r1 * Math.cos(angle);
                  const x2 = 90 + r2 * Math.sin(angle);
                  const y2 = 88 - r2 * Math.cos(angle);
                  const strokeColor = !active
                    ? 'rgba(11, 27, 63, 0.14)'
                    : isHighRisk
                    ? '#e5484d'
                    : pctMark < 45
                    ? '#12864a'
                    : '#d9822b';
                  return (
                    <line
                      key={idx}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={strokeColor}
                      strokeWidth={idx % 4 === 0 ? 2.4 : 1.6}
                      strokeLinecap="round"
                    />
                  );
                })}
                {/* Rotating Needle */}
                <g
                  style={{
                    transform: `rotate(${needleAngleDeg}deg)`,
                    transformOrigin: '90px 88px',
                    transition: 'transform 0.65s var(--ease-out-expo)',
                  }}
                >
                  <line
                    x1="90"
                    y1="88"
                    x2="90"
                    y2="34"
                    stroke="#a86400"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="90" cy="88" r="4.5" fill="#ffffff" stroke="#a86400" strokeWidth="2.5" />
                </g>
                <text
                  x="90"
                  y="113"
                  textAnchor="middle"
                  fill="#0b1b3f"
                  fontSize="26"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  {hitPct}%
                </text>
              </svg>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)', marginTop: 4 }}>
                chance one of your trucks is hit
              </div>
            </div>

            {/* Middle Column: Your N trucks */}
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.65rem' }}>
                Your {trucks} {trucks === 1 ? 'truck' : 'trucks'}
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '0.65rem 0',
                  borderBottom: '1px solid var(--color-line)',
                  fontSize: '0.86rem',
                }}
              >
                <span style={{ color: 'var(--color-ink-muted)' }}>{profile.primaryPeril}</span>
                <strong style={{ color: 'var(--color-danger-500)' }}>
                  {affectedTrucks} {affectedTrucks === 1 ? 'truck' : 'trucks'}
                </strong>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '0.65rem 0',
                  fontSize: '0.86rem',
                }}
              >
                <span style={{ color: 'var(--color-ink-muted)' }}>Could cost you</span>
                <strong className="font-mono-num">₹{minLoss}–{maxLoss} lakh</strong>
              </div>
            </div>

            {/* Right Column: Commodity on record */}
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.65rem' }}>
                {profile.label}, on record
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '0.65rem 0',
                  borderBottom: '1px solid var(--color-line)',
                  fontSize: '0.86rem',
                }}
              >
                <span style={{ color: 'var(--color-ink-muted)' }}>Settled for traders</span>
                <strong className="font-mono-num" style={{ color: 'var(--color-success-600)' }}>
                  {profile.settledForTraders}
                </strong>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '0.65rem 0',
                  borderBottom: '1px solid var(--color-line)',
                  fontSize: '0.86rem',
                }}
              >
                <span style={{ color: 'var(--color-ink-muted)' }}>{profile.reportedNotes[0]}</span>
                <strong>Reported</strong>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '0.65rem 0',
                  fontSize: '0.86rem',
                }}
              >
                <span style={{ color: 'var(--color-ink-muted)' }}>{profile.reportedNotes[1]}</span>
                <strong>Reported</strong>
              </div>
            </div>
          </div>

          <p
            style={{
              margin: '1.25rem 0 0',
              paddingTop: '0.9rem',
              borderTop: '1px solid var(--color-line)',
              fontSize: '0.78rem',
              color: 'var(--color-ink-muted)',
            }}
          >
            ₹4.5 crore+ settled for mandi traders so far. Shares of trucks hit come from the fleets we’ve seen.
          </p>
        </article>

        {/* Centered 3D Flippable Mandi Cover Card + Customizer */}
        <div
          style={{
            marginTop: '2.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '2.25rem',
          }}
        >
          <div style={{ width: '100%', maxWidth: 352, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.1rem' }}>
            <div className="pass-card-perspective">
              <div
                ref={tiltRef}
                role="button"
                tabIndex={0}
                aria-label={`Your mandi cover card, ${cardColor}. Press to turn it over.`}
                onPointerEnter={handlePointerEnter}
                onPointerMove={handlePointerMove}
                onPointerLeave={resetInteraction}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={resetInteraction}
                onTouchCancel={resetInteraction}
                onClick={handleFlipCard}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleFlipCard();
                  }
                }}
                className="pass-card-tilt"
              >
                <div ref={flipRef} className="pass-card-inner">
                  <div className="pass-card-face" style={{ background: cardBg }}>
                    <span aria-hidden="true" className="id-card-rings" />
                    <div ref={glossFrontRef} aria-hidden="true" className="pass-card-gloss" />
                    <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.86rem', fontWeight: 700, letterSpacing: '-0.01em' }}>
                        Randi Plus
                      </span>
                      <span style={{ fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.1em', opacity: 0.85 }}>
                        MANDI COVER
                      </span>
                    </div>

                    <div style={{ position: 'relative' }}>
                      <div className="pass-card-chip" style={{ marginBottom: '0.75rem' }}>
                        <span style={{ position: 'absolute', inset: '33% 0 auto 0', height: 1, background: 'rgba(0,0,0,0.22)' }} />
                        <span style={{ position: 'absolute', inset: '66% 0 auto 0', height: 1, background: 'rgba(0,0,0,0.22)' }} />
                        <span style={{ position: 'absolute', inset: '0 auto 0 36%', width: 1, background: 'rgba(0,0,0,0.22)' }} />
                      </div>
                      <div style={{ fontSize: '0.76rem', opacity: 0.85, marginBottom: '0.55rem' }}>
                        {profile.label.toUpperCase()} · {trucks} {trucks === 1 ? 'TRUCK' : 'TRUCKS'}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                        <div>
                          <div style={{ fontSize: '0.62rem', opacity: 0.7, letterSpacing: '0.08em' }}>
                            CARD HOLDER
                          </div>
                          <div style={{ fontSize: '1.05rem', fontWeight: 600 }}>
                            {cardName.trim() || 'Your name'}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '0.62rem', opacity: 0.7, letterSpacing: '0.08em' }}>
                            VALID THRU
                          </div>
                          <div className="font-mono-num" style={{ fontSize: '0.95rem', fontWeight: 600 }}>
                            12/28
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    className="pass-card-face pass-card-back"
                    style={{ background: cardBg, padding: '1rem 0' }}
                  >
                    <span aria-hidden="true" className="id-card-rings" />
                    <div ref={glossBackRef} aria-hidden="true" className="pass-card-gloss" />
                    <div style={{ position: 'relative', height: 36, width: '100%', backgroundColor: '#121318' }} />
                    <div style={{ position: 'relative', padding: '0 1.35rem' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                        We cover 110%:
                      </div>
                      <div style={{ fontSize: '0.72rem', opacity: 0.9, lineHeight: 1.45 }}>
                        Road accidents, truck overturning, fire in transit, theft & pilferage,
                        rainwater & water damage, loading & unloading, and shortage of goods.
                      </div>
                    </div>
                    <div
                      style={{
                        position: 'relative',
                        padding: '0 1.35rem',
                        fontSize: '0.68rem',
                        opacity: 0.72,
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>Click to turn over</span>
                      <span>PARTNER INSURER ISSUED</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', minWidth: 210 }}>
            <input
              type="text"
              aria-label="Name on card"
              placeholder="Name on card"
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
              style={{
                height: 44,
                borderRadius: '9999px',
                border: '1px solid var(--color-line)',
                backgroundColor: '#eef3fb',
                padding: '0 1.15rem',
                fontSize: '0.9rem',
                width: 220,
              }}
            />
            <div role="radiogroup" aria-label="Card colour" style={{ display: 'flex', gap: '0.55rem', paddingLeft: 4 }}>
              {CARD_THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  role="radio"
                  aria-checked={cardColor === theme.id}
                  aria-label={theme.label}
                  onClick={() => setCardColor(theme.id)}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    border:
                      cardColor === theme.id ? '2.5px solid var(--color-brand-600)' : '2px solid #ffffff',
                    backgroundColor: theme.swatch,
                    boxShadow: '0 4px 10px rgba(11,27,63,0.18)',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Clean Centered SLA Pillars */}
        <div
          style={{
            marginTop: '3.25rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.5rem',
            maxWidth: 760,
            marginInline: 'auto',
            textAlign: 'center',
          }}
        >
          {[
            { icon: ShieldCheck, title: 'India’s top insurers', sub: 'Protecting your mandi cargo' },
            { icon: Clock, title: 'Paid in 21 days', sub: 'On approved claims' },
            { icon: Lightning, title: 'Urgent? Paid in 5 days', sub: 'For eligible urgent claims' },
          ].map((item) => (
            <div key={item.title} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-brand-50)',
                  color: 'var(--color-brand-600)',
                  display: 'grid',
                  placeItems: 'center',
                  marginBottom: '0.65rem',
                }}
              >
                <item.icon size={18} weight="fill" />
              </span>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{item.title}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)', marginTop: 2 }}>
                {item.sub}
              </div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '1.75rem' }}>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="raise-pill raise-pill-brand"
          >
            Get insured
          </button>
        </div>

        {/* Continuous Masked Marquee */}
        <div className="marquee-wrap" style={{ marginTop: '2.5rem' }}>
          <div className="marquee-track">
            {[...PARTNER_BADGES, ...PARTNER_BADGES].map((label, idx) => (
              <span
                key={idx}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.5rem 1.05rem',
                  borderRadius: '9999px',
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--color-line)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: 'var(--color-ink-muted)',
                  whiteSpace: 'nowrap',
                }}
              >
                <ShieldCheck size={15} weight="fill" color="#1a6cf0" />
                <span>{label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
