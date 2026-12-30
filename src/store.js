import { useReducer, useEffect } from 'preact/hooks';
import { Capacitor } from '@capacitor/core'; import { App } from '@capacitor/app'; import { Preferences } from '@capacitor/preferences'; import { TextToSpeech } from '@capacitor-community/text-to-speech';
export const native = Capacitor.isNativePlatform(), KEY = 'polyanka';
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fresh = () => ({ v: 1, lang: null, sound: true, voice: true, limit: 0, time: { day: '', sec: 0, extra: 0 }, games: {}, stickers: [], premium: { trialStart: null, key: null, seen: null } });
export let S = fresh(); const subs = new Set(); let timer, dirty = false;
const put = async v => native ? Preferences.set({ key: KEY, value: v }) : localStorage.setItem(KEY, v);
export async function load() { try { const t = native ? (await Preferences.get({ key: KEY })).value : localStorage.getItem(KEY); if (t) { const o = JSON.parse(t), e = fresh(); S = { ...e, ...o, time: { ...e.time, ...o.time }, premium: { ...e.premium, ...o.premium } }; } } catch (e) { console.warn('read', e); } }
export async function save() { clearTimeout(timer); if (!dirty) return; dirty = false; try { await put(JSON.stringify(S)); } catch (e) { dirty = true; console.warn('save', e); } }
export function update(p) { S = { ...S, ...(typeof p === 'function' ? p(S) : p) }; dirty = true; clearTimeout(timer); timer = setTimeout(save, 200); subs.forEach(f => f()); }
export function useStore() { const [, f] = useReducer(x => x + 1, 0); useEffect(() => { subs.add(f); return () => subs.delete(f); }, []); return S; }
document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); hush(); } });
export const onBack = f => native && App.addListener('backButton', () => { if (!f()) App.minimizeApp(); });
export const openUrl = u => { if (native || !/^https?:/.test(u)) location.href = u; else window.open(u, '_blank', 'noopener'); };
export const lang = () => S.lang || (/^(ru|be|kk|uk|ky|uz|tg|hy|az|ce|inh)/.test((navigator.language || 'ru').toLowerCase()) ? 'ru' : 'en');
export const L = (ru, en) => (lang() === 'ru' ? ru : en);
// ---------- voice and sounds ----------
let said = 0;
export async function say(text) {
  if (!S.voice || !text) return; const id = ++said, code = lang() === 'ru' ? 'ru-RU' : 'en-US';
  try { if (native) { await TextToSpeech.stop().catch(() => {}); if (id === said) await TextToSpeech.speak({ text, lang: code, rate: .9, pitch: 1.1 }); } else if (window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = code; u.rate = .9; speechSynthesis.speak(u); } } catch { /* The phone has no voice for this language: the text stays on the screen. */ }
}
export function hush() { said++; try { if (native) TextToSpeech.stop().catch(() => {}); else window.speechSynthesis?.cancel(); } catch {} }
export async function hasVoice() { if (!native) return true; try { return (await TextToSpeech.isLanguageSupported({ lang: lang() === 'ru' ? 'ru-RU' : 'en-US' })).supported; } catch { return false; } }
export const addVoice = () => TextToSpeech.openInstall().catch(() => {});
let ctx; const note = (f, at, len, type = 'sine', vol = .22) => { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .05); };
export const TONES = [523.25, 659.25, 783.99, 1046.5];
export function sound(kind, n = 0) { if (!S.sound) return; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); if (kind === 'yes') { note(659, 0, .18); note(988, .09, .3); } else if (kind === 'no') { note(247, 0, .22, 'triangle', .16); note(208, .12, .26, 'triangle', .14); } else if (kind === 'win') [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * .1, .4)); else if (kind === 'tap') note(880, 0, .06, 'sine', .08); else if (kind === 'tone') { note(TONES[n], 0, .5, 'triangle', .3); note(TONES[n] * 2, 0, .3, 'sine', .07); } } catch {} }
