import { CaretLeft, CheckCircle, ChatText, Pause, Phone, PhoneCall, Play } from '@phosphor-icons/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createUdhaarDemoAudioUrl } from '../utils/audio';

export function UdhaarCallSection() {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Subtle radial blue stipple particle halo around the iPhone call demo
  const stippleDots = useMemo(() => {
    const dots: Array<{ cx: number; cy: number; r: number; o: number }> = [];
    for (let i = 0; i < 180; i++) {
      const angle = (i * 137.508 * Math.PI) / 180;
      const radius = 155 + ((i * 29) % 105);
      dots.push({
        cx: 260 + Math.cos(angle) * radius,
        cy: 260 + Math.sin(angle) * radius,
        r: i % 3 === 0 ? 2 : 1.3,
        o: 0.25 + ((i * 17) % 55) / 100,
      });
    }
    return dots;
  }, []);

  useEffect(() => {
    const url = createUdhaarDemoAudioUrl();
    const audio = new Audio(url);
    audioRef.current = audio;

    const onEnded = () => {
      setPlaying(false);
      setProgress(0);
    };
    const onTime = () => {
      if (audio.duration && Number.isFinite(audio.duration)) {
        setProgress(Math.min(100, (audio.currentTime / audio.duration) * 100));
      }
    };

    audio.addEventListener('ended', onEnded);
    audio.addEventListener('timeupdate', onTime);
    return () => {
      audio.pause();
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('timeupdate', onTime);
    };
  }, []);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      try {
        await audio.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  return (
    <section id="udhaar-recovery" style={{ padding: '4.5rem 0', overflow: 'hidden' }}>
      <div className="site-container">
        <h2 className="site-h2">
          Ab Mandi Ki Saalon Purani Udhaari
          <span className="site-h2-accent">Vasool Karegi Aapki Apni Machine!</span>
        </h2>

        <div
          style={{
            position: 'relative',
            marginTop: '3rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(295px, 1fr))',
            gap: '2.5rem',
            alignItems: 'center',
          }}
        >
          {/* Left: Authentic iPhone Frame with Dynamic Island & Radial Stipple Halo */}
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            <svg
              aria-hidden="true"
              viewBox="0 0 520 520"
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 470,
                height: 470,
                pointerEvents: 'none',
                zIndex: 0,
              }}
            >
              {stippleDots.map((d, i) => (
                <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={`rgba(26, 108, 240, ${d.o})`} />
              ))}
            </svg>

            <div
              style={{
                position: 'relative',
                zIndex: 1,
                width: 274,
                height: 510,
                borderRadius: 42,
                padding: 10,
                background: 'linear-gradient(145deg, #2b2d34 0%, #111216 100%)',
                boxShadow:
                  '0 28px 60px -16px rgba(8, 19, 48, 0.36), 0 0 0 2px rgba(255,255,255,0.22) inset',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 34,
                  background: 'linear-gradient(180deg, #f2f2f7 0%, #ffffff 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '12px 16px 10px',
                }}
              >
                {/* Status Bar + Dynamic Island */}
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      color: '#111b21',
                    }}
                  >
                    <span className="font-mono-num">11:20</span>
                    <span
                      style={{
                        width: 76,
                        height: 20,
                        borderRadius: 9999,
                        backgroundColor: '#000000',
                      }}
                    />
                    <span style={{ fontSize: '0.62rem' }}>5G · 92%</span>
                  </div>

                  <div
                    style={{
                      marginTop: 14,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 2,
                      color: 'var(--color-ios-blue)',
                      fontSize: '0.84rem',
                      fontWeight: 500,
                    }}
                  >
                    <CaretLeft size={15} weight="bold" />
                    <span>Recents</span>
                  </div>
                </div>

                {/* Contact Card */}
                <div style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      width: 74,
                      height: 74,
                      margin: '0 auto 0.75rem',
                      borderRadius: '50%',
                      background: 'linear-gradient(180deg, #a6acb8 0%, #868c98 100%)',
                      color: '#ffffff',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: '1.65rem',
                      fontWeight: 600,
                    }}
                  >
                    UC
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 600, color: '#111b21' }}>
                    Udhaar customer
                  </div>
                  <div
                    className="font-mono-num"
                    style={{ fontSize: '0.76rem', color: '#667781', marginTop: 4 }}
                  >
                    mobile +91 ••••• •••••
                  </div>
                </div>

                {/* Pulsing Green Call Button + Home Bar */}
                <div style={{ textAlign: 'center', paddingBottom: 6 }}>
                  <div className="listen-ring-wrap">
                    <span className="listen-ring" />
                    <span className="listen-ring is-delayed" />
                    <button
                      type="button"
                      aria-label="Call Udhaar customer"
                      onClick={togglePlay}
                      style={{
                        position: 'relative',
                        width: 58,
                        height: 58,
                        borderRadius: '50%',
                        border: 'none',
                        backgroundColor: 'var(--color-ios-green)',
                        color: '#ffffff',
                        display: 'grid',
                        placeItems: 'center',
                        boxShadow: '0 10px 24px rgba(52, 199, 89, 0.35)',
                      }}
                    >
                      {playing ? <Pause size={24} weight="fill" /> : <PhoneCall size={24} weight="fill" />}
                    </button>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#667781', marginTop: 8 }}>call</div>
                  <div
                    style={{
                      width: 96,
                      height: 4,
                      borderRadius: 9999,
                      backgroundColor: '#111b21',
                      margin: '18px auto 0',
                      opacity: 0.85,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Audio Player */}
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--color-ink)', marginBottom: '0.75rem' }}>
              How we get it back. Hear our AI call.
            </div>

            <div className="site-card" style={{ padding: '1.25rem 1.35rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="Play udhaar recovery call"
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    border: 'none',
                    backgroundColor: 'var(--color-brand-600)',
                    color: '#ffffff',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  {playing ? <Pause size={18} weight="fill" /> : <Play size={18} weight="fill" />}
                </button>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <strong style={{ fontSize: '0.95rem' }}>Udhaar recovery call</strong>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        padding: '0.18rem 0.6rem',
                        borderRadius: '9999px',
                        backgroundColor: 'var(--color-brand-50)',
                        color: 'var(--color-brand-600)',
                      }}
                    >
                      AI call
                    </span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)', marginTop: 2 }}>
                    Asked till there’s a day: “Sunday, pakka.”
                  </div>
                </div>
              </div>

              <div
                style={{
                  marginTop: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 24, flex: 1 }}>
                  {[10, 16, 20, 12, 18, 22, 14, 19, 11, 20, 15, 18, 10, 16, 21, 13, 17, 12, 15, 9, 16, 20, 12, 17].map(
                    (h, i) => (
                      <span
                        key={i}
                        className={playing ? 'voice-wave-bar' : ''}
                        style={{
                          width: 3,
                          height: h,
                          borderRadius: '9999px',
                          backgroundColor:
                            (i / 24) * 100 <= progress || playing
                              ? 'var(--color-brand-600)'
                              : 'var(--color-brand-300)',
                          animationDelay: `${i * 0.05}s`,
                        }}
                      />
                    )
                  )}
                </div>
                <span className="font-mono-num" style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>
                  1:19
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Borderless 3 Pillars matching original */}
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
            { icon: ChatText, title: 'In your own voice', sub: 'Texts, voice notes and calls, in Hindi' },
            { icon: Phone, title: 'No reply? AI calls', sub: 'Until it’s cleared' },
            { icon: CheckCircle, title: 'Every rupee marked', sub: 'Who paid, what, and when' },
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
      </div>
    </section>
  );
}
