import {
  Buildings,
  CaretDown,
  List,
  Pause,
  PhoneCall,
  Plant,
  Play,
  Scales,
  SpeakerHigh,
  SpeakerSlash,
  Storefront,
  Truck,
  Waves,
  X,
} from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { IndiaMandiMap } from './components/IndiaMandiMap';
import { RiskAndCoverSection } from './components/RiskAndCoverSection';
import { SubPages } from './components/SubPages';
import { UdhaarCallSection } from './components/UdhaarCallSection';
import { VoiceBillingSimulator } from './components/VoiceBillingSimulator';
import { FEATURED_MANDIS } from './data/mandiData';

const BASE_PREFIX = import.meta.env.BASE_URL.replace(/\/$/, '');

function readRoute(): string {
  const path = window.location.pathname || '/';
  if (BASE_PREFIX && path.startsWith(BASE_PREFIX)) {
    return path.slice(BASE_PREFIX.length) || '/';
  }
  return path;
}

export function App() {
  const [route, setRoute] = useState<string>(readRoute);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [videoPaused, setVideoPaused] = useState(false);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);

  const handleWatchWithSound = () => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    vid.muted = false;
    vid.currentTime = 0;
    void vid.play();
    setSoundEnabled(true);
    setVideoPaused(false);
  };

  const toggleHeroPlay = () => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play();
      setVideoPaused(false);
    } else {
      vid.pause();
      setVideoPaused(true);
    }
  };

  const toggleHeroMute = () => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setSoundEnabled(!vid.muted);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const onPop = () => setRoute(readRoute());
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('popstate', onPop);
    };
  }, []);

  const navigate = (path: string) => {
    const target = BASE_PREFIX ? `${BASE_PREFIX}${path === '/' ? '/' : path}` : path;
    window.history.pushState({}, '', target);
    setRoute(path);
    setOpenDropdown(null);
    setMobileMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navMenus: Array<{
    key: string;
    label: string;
    items: Array<{ label: string; path: string }>;
  }> = [
    {
      key: 'products',
      label: 'Products',
      items: [
        { label: 'Insurance', path: '/insurance' },
        { label: 'Credit Billing', path: '/credit-billing' },
        { label: 'AI Billing Machine', path: '/ai-billing-machine' },
      ],
    },
    {
      key: 'join',
      label: 'Join us',
      items: [
        { label: 'Franchise', path: '/franchise' },
        { label: 'Distribution', path: '/distribution' },
        { label: 'Channel partner', path: '/channel-partner' },
      ],
    },
    {
      key: 'about',
      label: 'About',
      items: [
        { label: 'Company', path: '/company' },
        { label: 'Careers', path: '/careers' },
        { label: 'Contact', path: '/contact' },
      ],
    },
  ];

  return (
    <div style={{ minHeight: '100svh', backgroundColor: 'var(--color-canvas)', overflowX: 'clip' }}>
      {/* Sticky Liquid-Glass Header */}
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div
          className="site-container"
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <button
            type="button"
            onClick={() => navigate('/')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.55rem',
              border: 'none',
              background: 'transparent',
              color: '#ffffff',
              padding: 0,
            }}
          >
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #01a1fd, #1a6cf0)',
                display: 'grid',
                placeItems: 'center',
                boxShadow: '0 4px 14px rgba(1, 161, 253, 0.45)',
              }}
            >
              <Waves size={17} weight="bold" color="#ffffff" aria-hidden="true" />
            </span>
            <span style={{ fontSize: '1.15rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
              Randi Plus
            </span>
          </button>

          <nav
            aria-label="Site sections"
            className="hidden-mobile-nav"
            style={{ display: 'flex', alignItems: 'center', gap: '1.75rem', position: 'relative' }}
          >
            {navMenus.map((menu) => {
              const isOpen = openDropdown === menu.key;
              return (
                <div key={menu.key} style={{ position: 'relative' }}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenDropdown(isOpen ? null : menu.key)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      border: 'none',
                      background: 'transparent',
                      color: 'rgba(255,255,255,0.88)',
                      fontSize: '0.88rem',
                      fontWeight: 500,
                      padding: '0.35rem 0',
                    }}
                  >
                    <span>{menu.label}</span>
                    <CaretDown size={13} weight="bold" />
                  </button>

                  {isOpen && (
                    <div
                      className="anim-screen-in"
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 10px)',
                        left: 0,
                        minWidth: 195,
                        backgroundColor: '#ffffff',
                        borderRadius: '16px',
                        padding: '0.45rem',
                        boxShadow: '0 18px 40px rgba(8, 19, 48, 0.2)',
                        border: '1px solid var(--color-line)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.2rem',
                      }}
                    >
                      {menu.items.map((item) => (
                        <button
                          key={item.path}
                          type="button"
                          onClick={() => navigate(item.path)}
                          style={{
                            textAlign: 'left',
                            padding: '0.55rem 0.8rem',
                            borderRadius: '10px',
                            border: 'none',
                            background: route === item.path ? 'var(--color-brand-50)' : 'transparent',
                            color: 'var(--color-ink)',
                            fontWeight: 500,
                            fontSize: '0.86rem',
                          }}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="raise-pill raise-pill-white"
              style={{ padding: '0.52rem 1.1rem', fontSize: '0.86rem' }}
            >
              Book a call
            </button>
            <button
              type="button"
              aria-label={mobileMenu ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileMenu((v) => !v)}
              className="show-mobile-only"
              style={{
                width: 40,
                height: 40,
                borderRadius: '9999px',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(255,255,255,0.08)',
                color: '#ffffff',
                display: 'none',
                placeItems: 'center',
              }}
            >
              {mobileMenu ? <X size={18} /> : <List size={18} />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div
            style={{
              backgroundColor: 'rgba(8, 19, 48, 0.96)',
              backdropFilter: 'blur(16px)',
              padding: '1rem 1.25rem 1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.55rem',
            }}
          >
            {navMenus.flatMap((m) => m.items).map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                style={{
                  textAlign: 'left',
                  border: 'none',
                  background: 'transparent',
                  color: '#ffffff',
                  fontSize: '0.95rem',
                  padding: '0.4rem 0',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      <main>
        {route === '/' ? (
          <>
            {/* HERO */}
            <section className="site-hero">
              <div className="site-container" style={{ textAlign: 'center' }}>
                <h1 className="site-h1 anim-rise">
                  Bringing{' '}
                  <span
                    aria-label="India"
                    style={{
                      display: 'inline-flex',
                      flexDirection: 'column',
                      width: '1.35em',
                      height: '0.86em',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      verticalAlign: '-0.1em',
                      border: '2px solid rgba(255,255,255,0.35)',
                    }}
                  >
                    <span style={{ flex: 1, background: 'var(--color-flag-saffron)' }} />
                    <span
                      style={{
                        flex: 1,
                        background: 'var(--color-flag-white)',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          border: '1.5px solid var(--color-flag-chakra)',
                        }}
                      />
                    </span>
                    <span style={{ flex: 1, background: 'var(--color-flag-green)' }} />
                  </span>{' '}
                  100 years of mandi trade into the AI era.
                </h1>

                <p
                  className="anim-rise-delay-1"
                  style={{
                    margin: '1.35rem auto 0',
                    maxWidth: '58ch',
                    fontSize: '1.0625rem',
                    lineHeight: 1.55,
                    color: 'rgba(255, 255, 255, 0.85)',
                  }}
                >
                  Bill by voice, keep your accounts, recover dues and insure your business. Built
                  only for India’s mandi traders, transporters and farm businesses.
                </p>

                <div
                  className="anim-rise-delay-2"
                  style={{
                    marginTop: '2rem',
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '0.85rem',
                  }}
                >
                  <div className="beam-wrap">
                    <button
                      type="button"
                      onClick={() => navigate('/contact')}
                      className="raise-pill raise-pill-white"
                    >
                      <PhoneCall size={17} weight="fill" color="#1a6cf0" />
                      <span>Book a call</span>
                    </button>
                  </div>
                </div>

                {/* Hero Video Showcase */}
                <div
                  className="hero-video-frame anim-rise-delay-3"
                  style={{ backgroundColor: '#040c24' }}
                >
                  <video
                    ref={heroVideoRef}
                    src={`${import.meta.env.BASE_URL}media/founder-video.mp4`}
                    autoPlay
                    muted={!soundEnabled}
                    loop
                    playsInline
                    preload="auto"
                    onClick={soundEnabled ? toggleHeroPlay : handleWatchWithSound}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      display: 'block',
                      cursor: 'pointer',
                      backgroundColor: '#040c24',
                    }}
                  />

                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: soundEnabled
                        ? 'linear-gradient(to top, rgba(4,12,36,0.55) 0%, transparent 28%)'
                        : 'var(--gradient-video-scrim)',
                      pointerEvents: 'none',
                    }}
                  />

                  {!soundEnabled ? (
                    <button
                      type="button"
                      onClick={handleWatchWithSound}
                      className="hero-video-play-btn"
                      style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        padding: '0.85rem 1.5rem',
                        borderRadius: '9999px',
                        border: '1px solid rgba(255,255,255,0.28)',
                        background: 'rgba(255, 255, 255, 0.95)',
                        color: 'var(--color-ink)',
                        fontWeight: 600,
                        fontSize: '0.95rem',
                        boxShadow: '0 16px 36px rgba(4, 12, 36, 0.42)',
                      }}
                    >
                      <SpeakerHigh size={18} weight="fill" color="#1a6cf0" />
                      <span>Watch with sound</span>
                    </button>
                  ) : (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 16,
                        left: 16,
                        right: 16,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                      }}
                    >
                      <button
                        type="button"
                        onClick={toggleHeroPlay}
                        className="raise-pill raise-pill-glass"
                        style={{ padding: '0.5rem 0.95rem', fontSize: '0.84rem' }}
                      >
                        {videoPaused ? (
                          <>
                            <Play size={16} weight="fill" />
                            <span>Play</span>
                          </>
                        ) : (
                          <>
                            <Pause size={16} weight="fill" />
                            <span>Pause</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={toggleHeroMute}
                        className="raise-pill raise-pill-glass"
                        style={{ padding: '0.5rem 0.95rem', fontSize: '0.84rem' }}
                      >
                        {soundEnabled ? (
                          <>
                            <SpeakerHigh size={16} weight="fill" />
                            <span>Mute</span>
                          </>
                        ) : (
                          <>
                            <SpeakerSlash size={16} weight="fill" />
                            <span>Unmute</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* SECTION 1: VOICE BILLING SIMULATOR */}
            <VoiceBillingSimulator />

            {/* SECTION 2: MANDI RISK CALCULATOR + 3D CARD + MARQUEE */}
            <RiskAndCoverSection onNavigate={navigate} />

            {/* SECTION 3: INDIA 1,200+ MANDIS MAP */}
            <IndiaMandiMap />

            {/* SECTION 4: UDHAAR RECOVERY & CALL PLAYER */}
            <UdhaarCallSection />

            {/* SECTION 5: FEATURED MANDIS */}
            <section style={{ padding: '3rem 0 4.5rem' }}>
              <div className="site-container">
                <h2 className="site-h2" style={{ fontSize: '2.15rem' }}>
                  Made for India’s mandis
                </h2>
                <p
                  style={{
                    textAlign: 'center',
                    margin: '0.55rem 0 0',
                    color: 'var(--color-ink-muted)',
                  }}
                >
                  From Azadpur to Koyambedu, built around how each one trades
                </p>
                <div
                  style={{
                    marginTop: '2.25rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                    gap: '1rem',
                  }}
                >
                  {FEATURED_MANDIS.map((m, idx) => {
                    const icons = [Plant, Scales, Buildings, Storefront, Truck];
                    const colors = ['#12864a', '#0c1a3d', '#1a6cf0', '#0a47e8', '#a86400'];
                    const Icon = icons[idx % icons.length];
                    const accent = colors[idx % colors.length];
                    return (
                      <div
                        key={m.name}
                        className="site-card"
                        style={{
                          padding: '1.5rem 1.25rem',
                          textAlign: 'center',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.85rem',
                        }}
                      >
                        <div
                          style={{
                            width: 68,
                            height: 68,
                            borderRadius: '50%',
                            border: `2px solid ${accent}`,
                            backgroundColor: '#f5f8fd',
                            display: 'grid',
                            placeItems: 'center',
                            color: accent,
                          }}
                        >
                          <Icon size={30} weight="duotone" />
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{m.name}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)', marginTop: 2 }}>
                            {m.city}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </>
        ) : (
          <SubPages route={route} onNavigate={navigate} />
        )}
      </main>

      {/* FOOTER */}
      <footer className="site-footer-glow">
        <div className="site-container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '2rem',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '1.1rem' }}>
                <Waves size={18} weight="bold" color="#1a6cf0" />
                <span>Randi Plus</span>
              </div>
              <p style={{ margin: '0.6rem 0 0', fontSize: '0.84rem', color: 'var(--color-ink-muted)', lineHeight: 1.5 }}>
                AI billing, credit and insurance for India’s mandis, transporters and farm businesses
              </p>
            </div>

            {navMenus.map((col) => (
              <div key={col.key}>
                <h2 style={{ margin: '0 0 0.65rem', fontSize: '0.88rem', fontWeight: 700 }}>{col.label}</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {col.items.map((item) => (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => navigate(item.path)}
                      style={{
                        textAlign: 'left',
                        padding: 0,
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--color-ink-muted)',
                        fontSize: '0.86rem',
                      }}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: '2.5rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--color-line)',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
              fontSize: '0.8rem',
              color: 'var(--color-ink-muted)',
            }}
          >
            <span>Clean-room rebuild from study · Randi Plus</span>
            <div style={{ display: 'flex', gap: '1.25rem' }}>
              <button
                type="button"
                onClick={() => navigate('/privacy')}
                style={{ border: 'none', background: 'transparent', color: 'inherit', padding: 0 }}
              >
                Privacy policy
              </button>
              <button
                type="button"
                onClick={() => navigate('/terms')}
                style={{ border: 'none', background: 'transparent', color: 'inherit', padding: 0 }}
              >
                Terms of use
              </button>
              <button
                type="button"
                onClick={() => navigate('/hi')}
                style={{ border: 'none', background: 'transparent', color: 'inherit', padding: 0 }}
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => navigate('/mr')}
                style={{ border: 'none', background: 'transparent', color: 'inherit', padding: 0 }}
              >
                मराठी
              </button>
            </div>
          </div>

          <div
            style={{
              marginTop: '2rem',
              textAlign: 'center',
              fontSize: 'clamp(3.2rem, 12vw, 8.2rem)',
              fontWeight: 700,
              letterSpacing: '-0.04em',
              lineHeight: 0.9,
              background: 'linear-gradient(180deg, rgba(26,108,240,0.22) 0%, rgba(12,26,61,0.06) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              userSelect: 'none',
            }}
          >
            Randi Plus
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
