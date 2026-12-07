import { currentSettings } from '../storage';

/**
 * Sounds, read-aloud and celebrations. Everything is generated on the device:
 * sounds are synthesised (no audio files) and speech uses Chrome's built-in voices.
 * All of it respects the parent's "Sounds" setting.
 */

let audio: AudioContext | null = null;

function ctx(): AudioContext | null {
  if (!currentSettings().soundOn) return null;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') void audio.resume();
  return audio;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.18) {
  const a = ctx();
  if (!a) return;
  const t = a.currentTime + start;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export type SoundName = 'tap' | 'pop' | 'splash' | 'cheer' | 'undo' | 'flip' | 'oops';

export function playSound(name: SoundName) {
  switch (name) {
    case 'tap':
      tone(660, 0, 0.08, 'triangle', 0.12);
      break;
    case 'pop':
      tone(520, 0, 0.06, 'sine');
      tone(880, 0.04, 0.08, 'sine');
      break;
    case 'splash':
      tone(300, 0, 0.12, 'triangle');
      tone(450, 0.05, 0.12, 'triangle');
      tone(600, 0.1, 0.15, 'triangle');
      break;
    case 'undo':
      tone(500, 0, 0.08, 'triangle', 0.12);
      tone(380, 0.06, 0.1, 'triangle', 0.12);
      break;
    case 'flip':
      tone(420, 0, 0.05, 'triangle', 0.1);
      tone(620, 0.03, 0.06, 'triangle', 0.1);
      break;
    case 'oops':
      // Gentle, not a buzzer: a soft falling "hmm".
      tone(330, 0, 0.14, 'sine', 0.12);
      tone(262, 0.1, 0.18, 'sine', 0.12);
      break;
    case 'cheer':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.25, 'triangle', 0.16));
      break;
  }
}

/** Read a word or phrase aloud (for children who can't read yet). */
export function speak(text: string) {
  if (!currentSettings().soundOn || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.9;
  u.pitch = 1.1;
  speechSynthesis.speak(u);
}

const CONFETTI_COLORS = ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#6A4C93', '#FF8A3D'];

/** A burst of confetti over the whole screen. */
export function confetti(count = 90) {
  const layer = document.createElement('div');
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:1000;overflow:hidden';
  document.body.appendChild(layer);
  const { innerWidth: W, innerHeight: H } = window;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    const size = 8 + Math.random() * 10;
    piece.style.cssText = `position:absolute;left:${W / 2}px;top:${H * 0.45}px;width:${size}px;height:${size * 0.6}px;background:${CONFETTI_COLORS[i % CONFETTI_COLORS.length]};border-radius:2px`;
    layer.appendChild(piece);
    const angle = Math.random() * Math.PI * 2;
    const dist = 200 + Math.random() * Math.max(W, H) * 0.5;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist * 0.6 + H * 0.4;
    piece.animate(
      [
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
      ],
      { duration: 1400 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' },
    );
  }
  setTimeout(() => layer.remove(), 2600);
}
