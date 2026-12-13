import { MapPin } from '@phosphor-icons/react';
import type { CSSProperties } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FEATURED_MANDI_IDS,
  INDIA_MANDIS,
  INDIA_MAP_DOTS,
  MAP_BOUNDS,
  projectLatLon,
  type IndiaMandiLocation,
} from '../data/indiaMapData';

const LINGER_MS = 150;
const RING_OFFSET = 0.17;
const LISTEN_DURATION_S = 2.4;

function toPercentPosition(lat: number, lon: number): { left: string; top: string; leftPct: number; topPct: number } {
  const [x, y] = projectLatLon(lat, lon);
  const leftPct = ((x + 0.6) / MAP_BOUNDS.width) * 100;
  const topPct = ((y + 0.6) / MAP_BOUNDS.height) * 100;
  return {
    left: `${leftPct}%`,
    top: `${topPct}%`,
    leftPct,
    topPct,
  };
}

function resolvePublicAsset(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

function MandiPhotoCard({ mandi }: { mandi: IndiaMandiLocation }) {
  const { leftPct, topPct } = toPercentPosition(mandi.lat, mandi.lon);
  const below = topPct < 30;
  const lean = `${-leftPct}%`;
  const origin = `${leftPct}% ${below ? 0 : 100}%`;
  const cityLabel = mandi.name.split(',')[0];

  const cardStyle = {
    '--card-lean': lean,
    transform: `translate(${lean}, 0)`,
    transformOrigin: origin,
  } as CSSProperties;

  return (
    <div className={`mandi-photo-card ${below ? 'is-below' : 'is-above'}`} style={cardStyle}>
      <div className="mandi-photo-frame">
        {mandi.photo ? (
          <img src={resolvePublicAsset(mandi.photo)} alt={`${cityLabel} mandi`} loading="lazy" />
        ) : (
          <span
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'rgba(255,255,255,0.7)',
            }}
          >
            <MapPin size={24} weight="fill" />
          </span>
        )}
      </div>
      <p className="mandi-photo-caption">
        {cityLabel}
        <span className="mandi-photo-state"> · {mandi.state}</span>
      </p>
    </div>
  );
}

export function IndiaMandiMap() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [instantMove, setInstantMove] = useState(true);
  const lingerTimerRef = useRef<number | undefined>(undefined);

  const featuredMandis = useMemo(() => {
    const byId = Object.fromEntries(INDIA_MANDIS.map((m) => [m.id, m]));
    return FEATURED_MANDI_IDS.map((id) => byId[id]).filter((m): m is IndiaMandiLocation => Boolean(m));
  }, []);

  const secondaryMandis = useMemo(() => {
    const featuredSet = new Set(FEATURED_MANDI_IDS);
    return INDIA_MANDIS.filter((m) => !featuredSet.has(m.id));
  }, []);

  const dotColors = useMemo(() => {
    const projectedMandis = INDIA_MANDIS.map((m) => projectLatLon(m.lat, m.lon));
    return INDIA_MAP_DOTS.map(([dx, dy]) => {
      let minDist = Infinity;
      for (const [mx, my] of projectedMandis) {
        const d = Math.hypot(mx - dx, my - dy);
        if (d < minDist) minDist = d;
      }
      if (minDist < 0.9) return 'var(--color-brand-300)';
      if (minDist < 1.8) return 'var(--color-brand-100)';
      return 'var(--color-line-strong)';
    });
  }, []);

  const mapContainerStyle = useMemo<CSSProperties>(() => {
    const avgX = INDIA_MAP_DOTS.reduce((sum, [x]) => sum + x, 0) / INDIA_MAP_DOTS.length;
    const shiftX = (13.55 - avgX) / MAP_BOUNDS.width;
    return {
      position: 'relative',
      width: '100%',
      transform: `translate(${shiftX * 100}%, 0)`,
      maxWidth: `min(520px, ${100 / (1 + 2 * Math.abs(shiftX))}%)`,
    };
  }, []);

  const openPin = (idx: number) => {
    window.clearTimeout(lingerTimerRef.current);
    setInstantMove(!isOpen);
    setActiveIdx(idx);
    setIsOpen(true);
  };

  const scheduleClose = () => {
    window.clearTimeout(lingerTimerRef.current);
    lingerTimerRef.current = window.setTimeout(() => setIsOpen(false), LINGER_MS);
  };

  useEffect(() => () => window.clearTimeout(lingerTimerRef.current), []);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target?.closest('[data-mandi-pin]')) {
        setIsOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [isOpen]);

  const activeMandi = featuredMandis[activeIdx] ?? featuredMandis[0];
  const activePos = toPercentPosition(activeMandi.lat, activeMandi.lon);

  return (
    <section id="mandis" style={{ padding: '4.5rem 0', overflowX: 'clip' }}>
      <div
        className="site-container"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <h2 className="site-h2">
          In 1,200+ mandis across India.
          <span className="site-h2-accent">₹48 crore back with traders.</span>
        </h2>

        <div
          style={{
            marginTop: '3rem',
            display: 'flex',
            width: '100%',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '2.5rem',
          }}
        >
          {/* Detailed Dot-Matrix India Map with Pulsing Pins & Photo Popover */}
          <div style={mapContainerStyle}>
            <svg
              viewBox={`-0.6 -0.6 ${MAP_BOUNDS.width} ${MAP_BOUNDS.height}`}
              style={{ display: 'block', width: '100%', userSelect: 'none' }}
              aria-hidden="true"
            >
              {INDIA_MAP_DOTS.map(([x, y], idx) => (
                <circle key={idx} cx={x} cy={y} r={0.15} fill={dotColors[idx]} />
              ))}
            </svg>

            {/* Secondary Mandi Dots */}
            {secondaryMandis.map((mandi) => {
              const pos = toPercentPosition(mandi.lat, mandi.lon);
              return (
                <span
                  key={mandi.id}
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: pos.left,
                    top: pos.top,
                    width: 6,
                    height: 6,
                    transform: 'translate(-50%, -50%)',
                    borderRadius: '9999px',
                    backgroundColor: 'var(--color-brand-500)',
                    pointerEvents: 'none',
                  }}
                />
              );
            })}

            {/* 16 Featured Interactive Pins with Pulsing Rings */}
            {featuredMandis.map((mandi, idx) => {
              const pos = toPercentPosition(mandi.lat, mandi.lon);
              const active = isOpen && idx === activeIdx;
              const delaySec = LISTEN_DURATION_S * ((idx * RING_OFFSET) % 1);

              return (
                <button
                  key={mandi.id}
                  type="button"
                  data-mandi-pin="true"
                  aria-label={`${mandi.name}, ${mandi.state}`}
                  aria-expanded={active}
                  onClick={() => openPin(idx)}
                  onPointerEnter={() => openPin(idx)}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') scheduleClose();
                  }}
                  onFocus={() => openPin(idx)}
                  onBlur={scheduleClose}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setIsOpen(false);
                  }}
                  style={{ left: pos.left, top: pos.top }}
                  className={`mandi-map-pin-btn ${active ? 'is-active' : ''}`}
                >
                  <span
                    aria-hidden="true"
                    className="mandi-map-pin-pulse"
                    style={{ animationDelay: `${delaySec.toFixed(2)}s` }}
                  />
                  <span aria-hidden="true" className="mandi-map-pin-dot" />
                </button>
              );
            })}

            {/* Gliding Photo Popover Card */}
            <div
              aria-hidden="true"
              className="mandi-photo-anchor"
              style={{
                left: activePos.left,
                top: activePos.top,
                transitionDuration: instantMove ? '0ms' : '350ms',
              }}
            >
              {isOpen && <MandiPhotoCard key={activeMandi.id} mandi={activeMandi} />}
            </div>
          </div>

          {/* Unified 3-column Stats Pill Bar */}
          <dl className="mandi-stats-bar" style={{ margin: 0 }}>
            {[
              { label: 'mandis', value: '1,200+' },
              { label: 'states', value: '22' },
              { label: 'traders', value: '18,400' },
            ].map((stat, idx) => (
              <div
                key={stat.label}
                style={{
                  display: 'flex',
                  flexDirection: 'column-reverse',
                  alignItems: 'center',
                  gap: '0.25rem',
                  padding: '1.25rem 0.75rem',
                  textAlign: 'center',
                  borderLeft: idx > 0 ? '1px solid var(--color-line)' : 'none',
                }}
              >
                <dt style={{ fontSize: '0.84rem', color: 'var(--color-ink-muted)' }}>{stat.label}</dt>
                <dd
                  className="font-mono-num"
                  style={{
                    margin: 0,
                    fontSize: '1.5rem',
                    fontWeight: 600,
                    color: 'var(--color-ink)',
                  }}
                >
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
