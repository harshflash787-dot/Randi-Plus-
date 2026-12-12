import { CaretDown, CheckCircle, EnvelopeSimple, PhoneCall, WhatsappLogo } from '@phosphor-icons/react';
import { FormEvent, useState } from 'react';
import { FAQS } from '../data/mandiData';
import { RiskAndCoverSection } from './RiskAndCoverSection';
import { UdhaarCallSection } from './UdhaarCallSection';
import { VoiceBillingSimulator } from './VoiceBillingSimulator';

interface SubPageProps {
  route: string;
  onNavigate: (path: string) => void;
}

function FaqAccordion({ items }: { items: Array<{ q: string; a: string }> }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className="site-card" style={{ padding: '0.5rem 1.5rem' }}>
      {items.map((item, idx) => {
        const open = openIdx === idx;
        return (
          <div
            key={item.q}
            style={{
              borderBottom: idx < items.length - 1 ? '1px solid var(--color-line)' : 'none',
            }}
          >
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpenIdx(open ? null : idx)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                padding: '1.15rem 0',
                border: 'none',
                background: 'transparent',
                textAlign: 'left',
                fontWeight: 600,
                fontSize: '1rem',
              }}
            >
              <span>{item.q}</span>
              <CaretDown
                size={16}
                weight="bold"
                style={{
                  transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                  flexShrink: 0,
                }}
              />
            </button>
            {open && (
              <p
                className="anim-screen-in"
                style={{
                  margin: '0 0 1.15rem',
                  color: 'var(--color-ink-muted)',
                  fontSize: '0.92rem',
                  lineHeight: 1.55,
                }}
              >
                {item.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

function LeadCaptureCard({
  heading,
  subcopy,
  ctaLabel,
  extraFields,
}: {
  heading: string;
  subcopy: string;
  ctaLabel: string;
  extraFields: Array<{ name: string; label: string; placeholder?: string }>;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (honeypot.trim().length > 0) return;
    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^\d{10}$/.test(phone.replace(/\D/g, ''))) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <section id="book" style={{ padding: '3.5rem 0 4.5rem' }}>
      <div className="site-container" style={{ maxWidth: 620 }}>
        <div className="site-card" style={{ padding: '2rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 650 }}>{heading}</h2>
          <p style={{ margin: '0.45rem 0 1.5rem', color: 'var(--color-ink-muted)' }}>{subcopy}</p>

          {submitted ? (
            <div
              className="anim-screen-in"
              style={{
                padding: '1.25rem',
                borderRadius: '16px',
                backgroundColor: 'var(--color-success-50)',
                color: 'var(--color-success-600)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                fontWeight: 600,
              }}
            >
              <CheckCircle size={22} weight="fill" />
              <span>Callback request recorded for {name} (+91 {phone}).</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.86rem', fontWeight: 600 }}>
                <span>Name</span>
                <input
                  className="input-box"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.86rem', fontWeight: 600 }}>
                <span>Phone</span>
                <input
                  className="input-box"
                  type="tel"
                  placeholder="10-digit mobile"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.86rem', fontWeight: 600 }}>
                <span>Email (optional)</span>
                <input
                  className="input-box"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>

              {extraFields.map((f) => (
                <label
                  key={f.name}
                  style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.86rem', fontWeight: 600 }}
                >
                  <span>{f.label}</span>
                  <input className="input-box" type="text" placeholder={f.placeholder || ''} />
                </label>
              ))}

              {/* Anti-spam honeypot */}
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                style={{ position: 'absolute', left: '-9999px', width: 1, height: 1 }}
                aria-hidden="true"
              />

              {error && (
                <div
                  style={{
                    padding: '0.6rem 0.85rem',
                    borderRadius: '10px',
                    backgroundColor: 'var(--color-danger-50)',
                    color: 'var(--color-danger-500)',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                  }}
                >
                  {error}
                </div>
              )}

              <p style={{ margin: '0.2rem 0', fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>
                We’ll only use this to get back to you.
              </p>

              <button type="submit" className="raise-pill raise-pill-brand">
                {ctaLabel}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export function SubPages({ route, onNavigate }: SubPageProps) {
  if (route === '/ai-billing-machine' || route === '/hi' || route === '/mr') {
    const isHi = route === '/hi';
    const isMr = route === '/mr';
    return (
      <>
        <section className="site-sub-hero">
          <div className="site-container">
            <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', opacity: 0.85 }}>
              {isHi || isMr ? 'AI बिलिंग मशीन' : 'AI BILLING MACHINE'}
            </div>
            <h1 className="site-h1 anim-rise" style={{ marginTop: '0.75rem' }}>
              {isHi
                ? 'बिल बोलिए। मशीन लिखेगी।'
                : isMr
                ? 'बिल बोला. मशीन लिहील.'
                : 'Say the bill. The machine writes it.'}
            </h1>
            <p className="anim-rise-delay-1" style={{ margin: '1rem auto 0', maxWidth: '52ch', opacity: 0.88 }}>
              {isHi
                ? 'जैसे मुनीम को बताते हैं, वैसे ही हिंदी में बोलिए। मशीन बिल लिखती है, प्रिंट करती है और हर खाता अपडेट रखती है।'
                : isMr
                ? 'मुनीमाला सांगता तसं मराठीत किंवा हिंदीत बोला. मशीन बिल लिहिते, प्रिंट करते आणि प्रत्येक खातं अद्ययावत ठेवते.'
                : 'Speak to it in Hindi or Marathi, the way you tell your munim. It writes the bill, prints it, and keeps every account up to date.'}
            </p>
            <div style={{ marginTop: '1.75rem', display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
              <a href="#book" className="raise-pill raise-pill-white">
                {isHi ? 'मशीन लीजिए' : isMr ? 'मशीन मिळवा' : 'Get a machine'}
              </a>
              <button type="button" onClick={() => onNavigate('/contact')} className="raise-pill raise-pill-glass">
                Call us
              </button>
            </div>
          </div>
        </section>

        <VoiceBillingSimulator />

        <section style={{ padding: '2rem 0 3.5rem' }}>
          <div className="site-container" style={{ maxWidth: 780 }}>
            <h2 className="site-h2" style={{ fontSize: '2rem', marginBottom: '1.75rem' }}>
              Questions traders ask
            </h2>
            <FaqAccordion items={FAQS.billing} />
          </div>
        </section>

        <LeadCaptureCard
          heading="Get a machine"
          subcopy="Tell us about your business. We’ll call you to set up a stall visit."
          ctaLabel="Call me back"
          extraFields={[
            { name: 'shop', label: 'Shop or business name (optional)' },
            { name: 'town', label: 'Town or mandi' },
            { name: 'machines', label: 'Machines you need (optional)' },
          ]}
        />
      </>
    );
  }

  if (route === '/credit-billing') {
    return (
      <>
        <section className="site-sub-hero">
          <div className="site-container">
            <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', opacity: 0.85 }}>
              CREDIT BILLING
            </div>
            <h1 className="site-h1 anim-rise" style={{ marginTop: '0.75rem' }}>
              Get back what the mandi owes you.
            </h1>
            <p className="anim-rise-delay-1" style={{ margin: '1rem auto 0', maxWidth: '52ch', opacity: 0.88 }}>
              Every sale on credit lands in the customer khata automatically. Reminders and polite AI calls follow up until paid.
            </p>
            <div style={{ marginTop: '1.75rem', display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
              <a href="#book" className="raise-pill raise-pill-white">
                Start with credit billing
              </a>
            </div>
          </div>
        </section>

        <UdhaarCallSection />

        <section style={{ padding: '2rem 0 3.5rem' }}>
          <div className="site-container" style={{ maxWidth: 780 }}>
            <h2 className="site-h2" style={{ fontSize: '2rem', marginBottom: '1.75rem' }}>
              Questions traders ask
            </h2>
            <FaqAccordion items={FAQS.credit} />
          </div>
        </section>

        <LeadCaptureCard
          heading="Start with credit billing"
          subcopy="Tell us about your business. We’ll call you to set it up."
          ctaLabel="Call me back"
          extraFields={[
            { name: 'shop', label: 'Shop or business name (optional)' },
            { name: 'town', label: 'Town or mandi' },
            { name: 'customers', label: 'Customers on credit (optional)' },
          ]}
        />
      </>
    );
  }

  if (route === '/insurance') {
    return (
      <>
        <section className="site-sub-hero">
          <div className="site-container">
            <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', opacity: 0.85 }}>
              MANDI INSURANCE
            </div>
            <h1 className="site-h1 anim-rise" style={{ marginTop: '0.75rem' }}>
              Cover for every load you send to the mandi.
            </h1>
            <p className="anim-rise-delay-1" style={{ margin: '1rem auto 0', maxWidth: '52ch', opacity: 0.88 }}>
              Truck insurance covers the truck. Mandi cover protects your produce from farm or godown to the mandi.
            </p>
            <div style={{ marginTop: '1.75rem', display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
              <a href="#book" className="raise-pill raise-pill-white">
                Get a quote
              </a>
            </div>
          </div>
        </section>

        <RiskAndCoverSection onNavigate={onNavigate} />

        <section style={{ padding: '2rem 0 3.5rem' }}>
          <div className="site-container" style={{ maxWidth: 780 }}>
            <h2 className="site-h2" style={{ fontSize: '2rem', marginBottom: '1.75rem' }}>
              Questions traders ask
            </h2>
            <FaqAccordion items={FAQS.insurance} />
          </div>
        </section>

        <LeadCaptureCard
          heading="Get a quote"
          subcopy="Tell us what you send. We’ll call you with a price for your loads."
          ctaLabel="Get a quote"
          extraFields={[
            { name: 'town', label: 'Town or mandi' },
            { name: 'produce', label: 'What you send' },
            { name: 'trucks', label: 'Trucks a month' },
          ]}
        />
      </>
    );
  }

  // Contact & general subpages (/contact, /franchise, /distribution, /channel-partner, /company, /careers, /privacy, /terms)
  const titleMap: Record<string, { eyebrow: string; h1: string; sub: string }> = {
    '/contact': {
      eyebrow: 'CONTACT',
      h1: 'Talk to our team.',
      sub: 'About voice billing, credit recovery, mandi cargo cover, or partnering with us.',
    },
    '/franchise': {
      eyebrow: 'FRANCHISE',
      h1: 'Run mandi billing in your local yard.',
      sub: 'Bring voice billing, automated khata recovery, and cargo cover to traders you already know.',
    },
    '/distribution': {
      eyebrow: 'DISTRIBUTION',
      h1: 'Bring billing terminals to your region.',
      sub: 'Stock and deliver voice billing machines to traders and franchises across your districts.',
    },
    '/channel-partner': {
      eyebrow: 'CHANNEL PARTNER',
      h1: 'Offer voice billing & cargo cover to your network.',
      sub: 'Partner with banks, FPOs, and mandi associations for verified trade ledgers.',
    },
    '/company': {
      eyebrow: 'COMPANY',
      h1: 'Bharat ki mandi, Bharat ka AI.',
      sub: 'Building software for people legacy tools forgot—in the trader’s own language.',
    },
    '/careers': {
      eyebrow: 'CAREERS',
      h1: 'Build the AI that runs India’s mandis.',
      sub: 'Small team, real field time at the stalls, and software shipped straight to traders.',
    },
    '/privacy': {
      eyebrow: 'LEGAL',
      h1: 'Privacy policy',
      sub: 'Aligned with India’s Digital Personal Data Protection Act, 2023 (DPDPA) for trader billing, khata, and claims data.',
    },
    '/terms': {
      eyebrow: 'LEGAL',
      h1: 'Terms of use',
      sub: 'Clean-room prototype environment built from functional behavior specs in REPORT.html.',
    },
  };

  const info = titleMap[route] ?? titleMap['/contact'];

  return (
    <>
      <section className="site-sub-hero">
        <div className="site-container">
          <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', opacity: 0.85 }}>
            {info.eyebrow}
          </div>
          <h1 className="site-h1 anim-rise" style={{ marginTop: '0.75rem' }}>
            {info.h1}
          </h1>
          <p className="anim-rise-delay-1" style={{ margin: '1rem auto 0', maxWidth: '52ch', opacity: 0.88 }}>
            {info.sub}
          </p>
        </div>
      </section>

      {route === '/contact' && (
        <section style={{ padding: '2.5rem 0 0' }}>
          <div
            className="site-container"
            style={{
              maxWidth: 820,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '1rem',
            }}
          >
            {[
              { icon: PhoneCall, label: 'Call us', value: '+91 00000 00000' },
              { icon: WhatsappLogo, label: 'WhatsApp', value: 'Trader Desk' },
              { icon: EnvelopeSimple, label: 'Email', value: 'hello@randiplus.local' },
            ].map((c) => (
              <div key={c.label} className="site-card" style={{ padding: '1.25rem' }}>
                <c.icon size={20} weight="fill" color="#1a6cf0" />
                <div style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)', marginTop: 8 }}>
                  {c.label}
                </div>
                <div style={{ fontWeight: 700, marginTop: 2 }}>{c.value}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <LeadCaptureCard
        heading="Book a call"
        subcopy="Leave your number and what it’s about. Someone from our team will call you."
        ctaLabel="Book a call"
        extraFields={[
          { name: 'topic', label: 'What it’s about', placeholder: 'AI Billing Machine' },
          { name: 'message', label: 'Message (optional)' },
        ]}
      />
    </>
  );
}
