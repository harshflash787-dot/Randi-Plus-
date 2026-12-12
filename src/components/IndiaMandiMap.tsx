import { MapPin } from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import { MANDI_CITIES } from '../data/mandiData';

// Point-in-polygon helper to generate a clean dot-matrix India silhouette matching the original map
const INDIA_POLY: Array<[number, number]> = [
  [145, 28], [185, 38], [200, 72], [222, 108], [265, 128], [335, 122],
  [372, 145], [350, 185], [312, 195], [292, 224], [250, 262], [218, 320],
  [186, 385], [156, 402], [134, 362], [112, 310], [95, 250], [72, 204],
  [95, 162], [114, 115], [125, 65],
];

function pointInPoly(x: number, y: number, poly: Array<[number, number]>) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function IndiaMandiMap() {
  const [selected, setSelected] = useState(MANDI_CITIES[7]); // Azadpur, Delhi

  const mapDots = useMemo(() => {
    const dots: Array<{ x: number; y: number }> = [];
    for (let y = 32; y <= 400; y += 11) {
      for (let x = 74; x <= 370; x += 11) {
        if (pointInPoly(x, y, INDIA_POLY)) dots.push({ x, y });
      }
    }
    return dots;
  }, []);

  return (
    <section id="mandis" style={{ padding: '4.5rem 0' }}>
      <div className="site-container">
        <h2 className="site-h2">
          In 1,200+ mandis across India.
          <span className="site-h2-accent">₹48 crore back with traders.</span>
        </h2>

        <div
          style={{
            marginTop: '2.5rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '2rem',
            alignItems: 'center',
          }}
        >
          {/* Dot-Matrix India Map SVG */}
          <div style={{ maxWidth: 440, margin: '0 auto', width: '100%' }}>
            <svg viewBox="0 0 400 420" style={{ width: '100%', height: 'auto', display: 'block' }}>
              {mapDots.map((dot, idx) => (
                <circle
                  key={idx}
                  cx={dot.x}
                  cy={dot.y}
                  r={2.5}
                  fill="rgba(11, 27, 63, 0.14)"
                />
              ))}

              {MANDI_CITIES.map((city) => {
                const active = city.name === selected.name;
                return (
                  <g
                    key={city.name}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelected(city)}
                  >
                    <circle
                      cx={city.x}
                      cy={city.y}
                      r={active ? 18 : 11}
                      fill={active ? 'rgba(1, 161, 253, 0.24)' : 'rgba(74, 176, 252, 0.16)'}
                    />
                    <circle
                      cx={city.x}
                      cy={city.y}
                      r={active ? 7 : 4.5}
                      fill={active ? '#1a6cf0' : '#01a1fd'}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* City Selector + Active Hub */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div
              className="site-card"
              style={{
                padding: '1.35rem',
                backgroundColor: '#ffffff',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  color: '#1a6cf0',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                }}
              >
                <MapPin size={16} weight="fill" />
                <span>
                  {selected.name}, {selected.region}
                </span>
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: '0.4rem' }}>
                {selected.focus}
              </div>
              <div style={{ fontSize: '0.86rem', color: 'var(--color-ink-muted)', marginTop: '0.3rem' }}>
                <strong className="font-mono-num">{selected.traders}</strong> active mandi traders
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {MANDI_CITIES.map((city) => {
                const active = city.name === selected.name;
                return (
                  <button
                    key={city.name}
                    type="button"
                    onClick={() => setSelected(city)}
                    style={{
                      padding: '0.38rem 0.78rem',
                      borderRadius: '9999px',
                      border: '1px solid var(--color-line)',
                      backgroundColor: active ? 'var(--color-brand-600)' : '#ffffff',
                      color: active ? '#ffffff' : 'var(--color-ink-muted)',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                    }}
                  >
                    {city.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Unified 3-column Stats Pill Bar matching original */}
        <div
          style={{
            marginTop: '2.5rem',
            maxWidth: 460,
            marginInline: 'auto',
            borderRadius: '20px',
            backgroundColor: '#eaf0fb',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            overflow: 'hidden',
          }}
        >
          {[
            { label: 'mandis', value: '1,200+' },
            { label: 'states', value: '22' },
            { label: 'traders', value: '18,400' },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              style={{
                padding: '1.1rem 0.75rem',
                textAlign: 'center',
                borderLeft: idx > 0 ? '1px solid rgba(11, 27, 63, 0.08)' : 'none',
              }}
            >
              <div className="font-mono-num" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0b1b3f' }}>
                {stat.value}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)', marginTop: 2 }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
