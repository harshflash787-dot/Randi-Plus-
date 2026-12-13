import { CaretLeft, CheckCircle, ChatText, Pause, Phone, PhoneCall, Play } from '@phosphor-icons/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createUdhaarDemoAudioUrl, getUdhaarDemoLevel } from '../utils/audio';
import { ParticleHaloCanvas } from './ParticleHaloCanvas';

export function UdhaarCallSection() {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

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

  const getPlaybackTime = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audio.paused || audio.ended) return null;
    return audio.currentTime;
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
    <section id="udhaar-recovery" style={{ padding: '5rem 0 6.5rem', overflowX: 'clip' }}>
      <div className="site-container">
        <h2 className="site-h2">
          Ab Mandi Ki Saalon Purani Udhaari
          <span className="site-h2-accent">Vasool Karegi Aapki Apni Machine!</span>
        </h2>

        <div className="udhaar-stage">
          <ParticleHaloCanvas getPlaybackTime={getPlaybackTime} getVoiceLevel={getUdhaarDemoLevel} />

          {/* Left: Authentic iPhone Frame with Dynamic Island */}
          <div className="udhaar-phone">
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: 35,
                background: 'linear-gradient(180deg, #f2f2f7 0%, #f5f5fa 100%)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '10px 16px 10px',
                overflow: 'hidden',
              }}
            >
              {/* Status Bar + Dynamic Island */}
              <div>
                <div
                  style={{
                    position: 'relative',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    color: '#111b21',
                    paddingInline: 4,
                  }}
                >
                  <span className="font-mono-num">11:20</span>
                  <span
                    style={{
                      width: 78,
                      height: 22,
                      borderRadius: 9999,
                      backgroundColor: '#000000',
                    }}
                  />
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <svg width="14" height="10" viewBox="0 0 18 12" fill="currentColor" aria-hidden="true">
                      <rect x="0" y="8" width="3" height="4" rx="1" />
                      <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
                      <rect x="10" y="3" width="3" height="9" rx="1" />
                      <rect x="15" y="0" width="3" height="12" rx="1" />
                    </svg>
                    <svg width="13" height="10" viewBox="0 0 17 12" fill="currentColor" aria-hidden="true">
                      <path d="M8.5 2.4c2.3 0 4.4.9 6 2.4.2.2.5.2.7 0l1.1-1.1c.2-.2.2-.5 0-.7A11.6 11.6 0 0 0 .7 3c-.2.2-.2.5 0 .7l1.1 1.1c.2.2.5.2.7 0a8.7 8.7 0 0 1 6-2.4Zm0 3.6c1.3 0 2.5.5 3.4 1.3.2.2.5.2.7 0l1.1-1.1c.2-.2.2-.5 0-.7a7.5 7.5 0 0 0-10.4 0c-.2.2-.2.5 0 .7l1.1 1.1c.2.2.5.2.7 0 .9-.8 2.1-1.3 3.4-1.3Zm2.3 2.9c.2-.2.2-.5 0-.7a3.4 3.4 0 0 0-4.6 0c-.2.2-.2.5 0 .7l1.9 1.9c.2.2.5.2.7 0l2-1.9Z" />
                    </svg>
                    <svg width="20" height="10" viewBox="0 0 27 13" fill="none" aria-hidden="true">
                      <rect x="0.5" y="0.5" width="22" height="12" rx="3.5" stroke="currentColor" opacity="0.4" />
                      <rect x="2" y="2" width="16" height="9" rx="2.2" fill="currentColor" />
                      <path d="M24 4.5v4c.8-.3 1.5-1.1 1.5-2s-.7-1.7-1.5-2z" fill="currentColor" opacity="0.45" />
                    </svg>
                  </span>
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
                    width: 72,
                    height: 72,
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
              <div style={{ textAlign: 'center', paddingBottom: 4 }}>
                <div className="listen-ring-wrap">
                  <span className="listen-ring" />
                  <span className="listen-ring is-delayed" />
                  <button
                    type="button"
                    aria-label="Call Udhaar customer"
                    onClick={togglePlay}
                    style={{
                      position: 'relative',
                      width: 60,
                      height: 60,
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

          {/* Right: Audio Player */}
          <div className="udhaar-player-col">
            <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-ink)' }}>
              How we get it back. Hear our AI call.
            </div>

            <div className="site-card" style={{ padding: '1.15rem 1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="Play udhaar recovery call"
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    border: 'none',
                    backgroundColor: 'var(--color-brand-100)',
                    color: 'var(--color-brand-600)',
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
            marginTop: '4.5rem',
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
