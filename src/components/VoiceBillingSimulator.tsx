import { Microphone, Printer, SpeakerHigh, WifiHigh } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { VOICE_BILL_PRESETS } from '../data/mandiData';

export function VoiceBillingSimulator() {
  const [presetIdx, setPresetIdx] = useState(0);
  const [receiptPhase, setReceiptPhase] = useState<'printing' | 'retracting' | 'reprinting'>('printing');
  const [printKey, setPrintKey] = useState(0);
  const [screenStage, setScreenStage] = useState<'listening' | 'bill'>('bill');
  const [micListening, setMicListening] = useState(false);

  const bill = VOICE_BILL_PRESETS[presetIdx];
  const words = bill.spokenHindi.split(' ');

  const triggerBill = (nextIdx: number, mode: 'print' | 'reprint' = 'print') => {
    setScreenStage('listening');
    setReceiptPhase('retracting');
    window.setTimeout(() => {
      setPresetIdx(nextIdx);
      setPrintKey((k) => k + 1);
      setScreenStage('bill');
      setReceiptPhase(mode === 'reprint' ? 'reprinting' : 'printing');
    }, 520);
  };

  useEffect(() => {
    if (!micListening) return;
    const timer = window.setTimeout(() => setMicListening(false), 3200);
    return () => window.clearTimeout(timer);
  }, [micListening]);

  return (
    <section id="voice-billing" style={{ padding: '4.5rem 0', overflow: 'hidden' }}>
      <div className="site-container">
        <h2 className="site-h2">
          Bharat ki mandi, Bharat ka AI.
          <span className="site-h2-accent">Ek machine. Poori mandi ka hisaab.</span>
        </h2>

        <div
          style={{
            marginTop: '3.5rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: '3rem',
            alignItems: 'center',
          }}
        >
          {/* Left: Clean Borderless Speaker Dialogue + Chips (matching original layout) */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1.75rem',
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: '50%',
                    background: 'linear-gradient(145deg, #dbe8fd, #eef4fe)',
                    border: '2px solid #ffffff',
                    boxShadow: '0 8px 20px rgba(11, 27, 63, 0.08)',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 700,
                    fontSize: '1.15rem',
                    color: '#0c2d8a',
                  }}
                >
                  राजू
                </div>
                <div style={{ marginTop: 8, fontSize: '0.84rem', fontWeight: 600 }}>राजू भाई</div>
              </div>

              <button
                type="button"
                aria-label="आवाज़ चालू करें"
                onClick={() => {
                  setMicListening((m) => !m);
                  triggerBill((presetIdx + 1) % VOICE_BILL_PRESETS.length, 'print');
                }}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  border: '1px solid var(--color-line)',
                  backgroundColor: micListening ? 'var(--color-brand-600)' : '#ffffff',
                  color: micListening ? '#ffffff' : 'var(--color-brand-600)',
                  boxShadow: '0 8px 22px rgba(11, 27, 63, 0.08)',
                  display: 'grid',
                  placeItems: 'center',
                  transition: 'all 0.2s ease',
                }}
              >
                <SpeakerHigh size={20} weight="fill" />
              </button>

              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: '50%',
                    background: 'linear-gradient(145deg, #1a6cf0, #01a1fd)',
                    border: '2px solid #ffffff',
                    boxShadow: '0 8px 20px rgba(26, 108, 240, 0.22)',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 700,
                    fontSize: '1.15rem',
                    color: '#ffffff',
                  }}
                >
                  आप
                </div>
                <div style={{ marginTop: 8, fontSize: '0.84rem', fontWeight: 600 }}>आप</div>
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 0.9rem', fontSize: '1rem', fontWeight: 600 }}>
                खुद बोलकर देखिए
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.65rem' }}>
                {VOICE_BILL_PRESETS.map((preset, idx) => {
                  const active = idx === presetIdx;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => triggerBill(idx, 'print')}
                      className="raise-pill"
                      style={{
                        padding: '0.58rem 1.05rem',
                        borderRadius: '9999px',
                        border: active
                          ? '1.5px solid var(--color-brand-600)'
                          : '1px solid var(--color-line)',
                        backgroundColor: active ? 'var(--color-brand-600)' : '#ffffff',
                        color: active ? '#ffffff' : 'var(--color-ink)',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        boxShadow: '0 6px 18px rgba(11, 27, 63, 0.06)',
                      }}
                    >
                      <Microphone
                        size={14}
                        weight="fill"
                        color={active ? '#ffffff' : '#1a6cf0'}
                      />
                      <span>{preset.chipLabel}</span>
                    </button>
                  );
                })}
              </div>
              <p
                style={{
                  margin: '1rem auto 0',
                  maxWidth: '34ch',
                  fontSize: '0.8rem',
                  color: 'var(--color-ink-muted)',
                }}
              >
                Click any commodity or tap the machine to speak & print the bill.
              </p>
            </div>
          </div>

          {/* Right: Handheld POS Hardware Machine + Hand Illustration + Stacked Thermal Receipts */}
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', paddingBottom: '2.5rem' }}>
            {/* Clean-room stylized hand holding the POS machine from bottom-right */}
            <svg
              aria-hidden="true"
              viewBox="0 0 420 460"
              style={{
                position: 'absolute',
                right: 'calc(50% - 240px)',
                bottom: -18,
                width: 390,
                height: 'auto',
                pointerEvents: 'none',
                zIndex: 1,
                opacity: 0.92,
              }}
            >
              <defs>
                <linearGradient id="handSkin" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#e8b89a" />
                  <stop offset="100%" stopColor="#cf9472" />
                </linearGradient>
              </defs>
              {/* Left gripping fingers */}
              <rect x="64" y="250" width="38" height="24" rx="12" fill="url(#handSkin)" />
              <rect x="62" y="282" width="40" height="24" rx="12" fill="url(#handSkin)" />
              <rect x="68" y="314" width="36" height="22" rx="11" fill="url(#handSkin)" />
              {/* Right palm & wrist */}
              <path
                d="M275 235 C315 245 342 285 360 355 L415 455 L260 455 C215 415 190 385 170 365 L275 235 Z"
                fill="url(#handSkin)"
              />
              {/* Thumb resting on right bezel */}
              <path
                d="M270 250 C295 246 312 272 298 302 C286 324 268 318 265 292 Z"
                fill="#dfb091"
              />
            </svg>

            <div className="receipt-slot-stage" style={{ zIndex: 2 }}>
              {/* Stacked Thermal Receipt Slot (2 background ghost receipts + live printing receipt) */}
              <div className="receipt-slot-clip">
                {/* Background stacked paper sheets for physical depth */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    bottom: 6,
                    width: 214,
                    height: 185,
                    background: '#f7f7f2',
                    border: '1px solid rgba(11,27,63,0.08)',
                    transform: 'translateX(-7px) rotate(-1.5deg)',
                    boxShadow: '0 4px 12px rgba(11,27,63,0.08)',
                    zIndex: 0,
                  }}
                />
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    bottom: 6,
                    width: 214,
                    height: 185,
                    background: '#fafaf6',
                    border: '1px solid rgba(11,27,63,0.08)',
                    transform: 'translateX(6px) rotate(1.2deg)',
                    boxShadow: '0 4px 12px rgba(11,27,63,0.08)',
                    zIndex: 0,
                  }}
                />

                {/* Active Printed Receipt */}
                <div
                  key={printKey}
                  style={{ zIndex: 1 }}
                  className={`receipt-stub ${
                    receiptPhase === 'retracting'
                      ? 'is-retracting'
                      : receiptPhase === 'reprinting'
                      ? 'is-reprinting'
                      : 'is-printing'
                  }`}
                >
                  <div style={{ textAlign: 'center', fontWeight: 700, letterSpacing: '0.04em' }}>
                    {bill.shopName.toUpperCase()}
                  </div>
                  <div
                    style={{
                      textAlign: 'center',
                      fontSize: '0.58rem',
                      color: 'var(--color-receipt-print-faded)',
                      marginBottom: '0.4rem',
                    }}
                  >
                    {bill.mandiName.toUpperCase()}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      borderTop: '1px dashed rgba(28,31,38,0.28)',
                      borderBottom: '1px dashed rgba(28,31,38,0.28)',
                      padding: '0.26rem 0',
                      marginBottom: '0.35rem',
                    }}
                  >
                    <span>{bill.billNumber}</span>
                    <span>{bill.timestamp}</span>
                  </div>

                  <div style={{ fontWeight: 600, marginBottom: '0.2rem' }}>
                    TO {bill.customerName.toUpperCase()}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem' }}>
                    <span>{bill.itemName}</span>
                    <span style={{ whiteSpace: 'nowrap' }}>{bill.subtotalInr}</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      color: 'var(--color-receipt-print-faded)',
                    }}
                  >
                    <span>Mandi fee ({bill.mandiFeePct})</span>
                    <span>{bill.mandiFeeInr}</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontWeight: 700,
                      fontSize: '0.76rem',
                      borderTop: '1px dashed rgba(28,31,38,0.28)',
                      marginTop: '0.35rem',
                      paddingTop: '0.3rem',
                    }}
                  >
                    <span>TOTAL</span>
                    <span>{bill.totalInr}</span>
                  </div>

                  <div
                    style={{
                      textAlign: 'center',
                      fontSize: '0.58rem',
                      fontWeight: 700,
                      marginTop: '0.22rem',
                    }}
                  >
                    {bill.paymentMode.toUpperCase()}
                  </div>

                  <div className="receipt-barcode" />
                  <div
                    style={{
                      textAlign: 'center',
                      fontSize: '0.55rem',
                      color: 'var(--color-receipt-print-faded)',
                      marginTop: '0.28rem',
                      letterSpacing: '0.05em',
                    }}
                  >
                    BILLED ON RANDI PLUS
                  </div>
                </div>
              </div>

              {/* Realistic A920-style POS Hardware Body */}
              <div
                className="terminal-frame"
                style={{
                  borderRadius: '28px 28px 34px 34px',
                  padding: '10px 12px 14px',
                  background: 'linear-gradient(180deg, #ffffff 0%, #f1f5fc 72%, #e2ebf8 100%)',
                  border: '1.5px solid rgba(11, 27, 63, 0.14)',
                  boxShadow:
                    '0 28px 54px -16px rgba(8, 19, 48, 0.34), 0 0 0 1px rgba(255,255,255,0.8) inset',
                }}
              >
                {/* Printer head lip + NFC tap icon */}
                <div className="terminal-slot-lip" />
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '2px 6px 8px',
                  }}
                >
                  <span style={{ fontSize: '0.62rem', color: 'var(--color-ink-muted)', opacity: 0.7 }}>
                    ((•))
                  </span>
                  {/* Brand Emboss on Hardware Bezel */}
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #01a1fd, #1a6cf0)',
                        display: 'inline-block',
                      }}
                    />
                    <span
                      style={{
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        letterSpacing: '-0.02em',
                        color: '#0b1b3f',
                      }}
                    >
                      Randi Plus
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      color: 'var(--color-ink-muted)',
                      letterSpacing: '0.04em',
                    }}
                  >
                    A920
                  </span>
                </div>

                {/* Camera dot */}
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    backgroundColor: '#1c2438',
                    margin: '0 auto 6px',
                  }}
                />

                {/* Touchable Machine Screen */}
                <div
                  role="region"
                  aria-label="Randi Plus billing machine screen"
                  onClick={() => triggerBill((presetIdx + 1) % VOICE_BILL_PRESETS.length, 'print')}
                  style={{
                    borderRadius: '18px',
                    backgroundColor: '#ffffff',
                    border: '1px solid rgba(11,27,63,0.1)',
                    padding: '0.75rem',
                    boxShadow: '0 2px 8px rgba(11, 27, 63, 0.05) inset',
                    cursor: 'pointer',
                  }}
                >
                  {/* POS Android Status Bar */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.64rem',
                      color: 'var(--color-ink-muted)',
                      marginBottom: '0.4rem',
                    }}
                  >
                    <span className="font-mono-num">11:05</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <WifiHigh size={11} weight="bold" />
                      <span>4G</span>
                    </span>
                  </div>

                  {/* Screen Header */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.72rem',
                      color: 'var(--color-ink-muted)',
                      marginBottom: '0.45rem',
                    }}
                  >
                    <span>
                      <strong style={{ color: 'var(--color-ink)' }}>New bill</strong> · {bill.shopName}
                    </span>
                    <span
                      style={{
                        backgroundColor: 'var(--color-brand-50)',
                        color: 'var(--color-brand-700)',
                        padding: '0.12rem 0.45rem',
                        borderRadius: '9999px',
                        fontWeight: 600,
                        fontSize: '0.64rem',
                      }}
                    >
                      {bill.langLabel}
                    </span>
                  </div>

                  {screenStage === 'listening' ? (
                    <div
                      style={{
                        padding: '1.75rem 0.5rem',
                        textAlign: 'center',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.75rem',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 22 }}>
                        {[10, 18, 22, 14, 20, 16, 12, 19, 11].map((h, i) => (
                          <span
                            key={i}
                            className="voice-wave-bar"
                            style={{ height: h, animationDelay: `${i * 0.08}s` }}
                          />
                        ))}
                      </div>
                      <div style={{ fontSize: '0.74rem', fontWeight: 600, color: '#1a6cf0' }}>
                        Listening & writing bill…
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Word-by-word animated Hindi transcription */}
                      <p
                        key={`spoken-${printKey}`}
                        style={{
                          margin: 0,
                          padding: '0.55rem 0.65rem',
                          borderRadius: '11px',
                          backgroundColor: 'var(--color-brand-50)',
                          fontSize: '0.74rem',
                          lineHeight: 1.45,
                          color: 'var(--color-ink)',
                          fontWeight: 500,
                        }}
                      >
                        {words.map((w, wi) => (
                          <span
                            key={wi}
                            className="anim-word-in"
                            style={{ animationDelay: `${wi * 45}ms`, marginRight: '0.28em' }}
                          >
                            {w}
                          </span>
                        ))}
                      </p>

                      {/* Credit Ledger Flash */}
                      <div
                        style={{
                          marginTop: '0.5rem',
                          padding: '0.48rem 0.65rem',
                          borderRadius: '10px',
                          backgroundColor: '#f5f8fd',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '0.68rem',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700 }}>{bill.customerName}</div>
                          <div style={{ color: 'var(--color-ink-muted)', fontSize: '0.62rem' }}>
                            Credit due {bill.creditDueBefore}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ color: 'var(--color-success-600)', fontWeight: 700 }} className="font-mono-num">
                            {bill.cashReceivedNote}
                          </div>
                          <div style={{ color: 'var(--color-ink-muted)', fontSize: '0.6rem' }}>
                            Cash received
                          </div>
                        </div>
                      </div>

                      {/* Bill Preview + Reprint / New Bill */}
                      <div
                        style={{
                          marginTop: '0.5rem',
                          padding: '0.5rem 0.65rem',
                          borderRadius: '10px',
                          border: '1px solid var(--color-line)',
                          fontSize: '0.7rem',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                          <span>{bill.itemName}</span>
                          <span className="font-mono-num">{bill.subtotalInr}</span>
                        </div>
                        <div style={{ color: 'var(--color-ink-muted)', fontSize: '0.62rem' }}>
                          {bill.itemDetail} · Mandi fee {bill.mandiFeePct} ({bill.mandiFeeInr})
                        </div>
                        <div
                          style={{
                            marginTop: '0.32rem',
                            paddingTop: '0.32rem',
                            borderTop: '1px solid var(--color-line)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontWeight: 700,
                          }}
                        >
                          <span>Total · {bill.paymentMode}</span>
                          <span className="font-mono-num" style={{ color: 'var(--color-brand-600)' }}>
                            {bill.totalInr}
                          </span>
                        </div>
                      </div>

                      <div
                        style={{
                          marginTop: '0.65rem',
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '0.45rem',
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => triggerBill(presetIdx, 'reprint')}
                          style={{
                            padding: '0.44rem',
                            borderRadius: '9999px',
                            border: '1px solid var(--color-line-strong)',
                            backgroundColor: '#ffffff',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.3rem',
                          }}
                        >
                          <Printer size={13} />
                          <span>Reprint</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerBill((presetIdx + 1) % VOICE_BILL_PRESETS.length, 'print')}
                          style={{
                            padding: '0.44rem',
                            borderRadius: '9999px',
                            border: 'none',
                            backgroundColor: 'var(--color-brand-600)',
                            color: '#ffffff',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                          }}
                        >
                          New bill
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* Blue hardware chin bar (like Pine Labs A920 bottom accent) */}
                <div
                  style={{
                    height: 5,
                    width: '86%',
                    margin: '10px auto 0',
                    borderRadius: '9999px',
                    background: 'linear-gradient(90deg, #4ab0fc, #01a1fd, #1a6cf0)',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
