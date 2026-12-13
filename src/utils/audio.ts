export function createUdhaarDemoAudioUrl(): string {
  const sampleRate = 8000;
  const durationSec = 10;
  const numSamples = sampleRate * durationSec;
  const bytes = new Uint8Array(44 + numSamples);
  const view = new DataView(bytes.buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const phrase = Math.sin(t * 2.2) > -0.25 ? 1 : 0.15;
    const freq = 185 + 35 * Math.sin(t * 3.1) + 18 * Math.cos(t * 7.4);
    const wave =
      (Math.sin(2 * Math.PI * freq * t) * 0.55 + Math.sin(2 * Math.PI * freq * 2 * t) * 0.2) *
      phrase;
    view.setUint8(44 + i, Math.max(0, Math.min(255, Math.round(128 + wave * 64))));
  }

  let binary = '';
  const chunk = 8192;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

/** Envelope level (0..1) synchronized with the synthesized udhaar call demo. */
export function getUdhaarDemoLevel(timeSec: number): number {
  const phrase = Math.sin(timeSec * 2.2) > -0.25 ? 1 : 0.15;
  const modulation = 0.55 + 0.3 * Math.sin(timeSec * 5.7) + 0.15 * Math.cos(timeSec * 11.3);
  return Math.max(0, Math.min(1, phrase * modulation));
}
