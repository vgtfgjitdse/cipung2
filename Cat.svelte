<script>
  import { onMount } from 'svelte';
  import { getCurrentWindow, cursorPosition, monitorFromPoint, PhysicalPosition } from '@tauri-apps/api/window';
  import { load, resolve } from './store.js';

  const win = getCurrentWindow();
  let pose = $state('sit-front'), walking = $state(false);
  let ringing = $state(null), urgent = $state(false);
  let since = 0, lastMeow = 0, target = null, audio;

  function meow() {
    audio ??= new AudioContext();
    audio.resume();
    const t = audio.currentTime, o = audio.createOscillator(), f = audio.createBiquadFilter(), g = audio.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(520, t);
    o.frequency.linearRampToValueAtTime(820, t + 0.18);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.7);
    f.type = 'bandpass'; f.Q.value = 3;
    f.frequency.setValueAtTime(900, t);
    f.frequency.linearRampToValueAtTime(1800, t + 0.25);
    f.frequency.linearRampToValueAtTime(800, t + 0.7);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(urgent ? 0.7 : 0.4, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
    o.connect(f).connect(g).connect(audio.destination);
    o.start(t); o.stop(t + 0.8);
  }

  async function check() {
    const now = Date.now();
    const list = load();
    if (ringing && !list.some((r) => r.id === ringing.id)) await stop(); // dihapus dari panel
    if (!ringing) {
      const due = list.find((r) => (r.snooze ?? r.next) <= now);
      if (!due) return;
      ringing = due; since = now; lastMeow = 0; target = null;
      await win.setIgnoreCursorEvents(false);
    }
    urgent = now - since > 30000;
    if (now - lastMeow > (urgent ? 2000 : 4000)) { lastMeow = now; meow(); }
  }

  async function stop() {
    ringing = null; urgent = false; target = null;
    await win.setIgnoreCursorEvents(true);
  }
  async function done(min) { resolve(ringing.id, min); await stop(); }

  async function step() {
    const [c, p, size, s] = await Promise.all([cursorPosition(), win.outerPosition(), win.outerSize(), win.scaleFactor()]);
    const cx = p.x + size.width / 2;
    const far = Math.hypot(c.x - cx, c.y - (p.y + size.height / 2)) > 450 * s;
    if (!ringing || !target || far) {
      let x = c.x + (cx < c.x ? -130 : 130) * s - size.width / 2;
      let y = c.y - size.height * 0.6;
      const m = await monitorFromPoint(c.x, c.y);
      if (m) {
        x = Math.min(Math.max(x, m.position.x), m.position.x + m.size.width - size.width);
        y = Math.min(Math.max(y, m.position.y), m.position.y + m.size.height - size.height);
      }
      target = { x, y };
    }
    const dx = target.x - p.x, dy = target.y - p.y, d = Math.hypot(dx, dy);
    walking = d > (walking ? 6 : 40) * s; // histeresis biar nggak gemeteran
    if (!walking) { pose = 'sit-front'; return; }
    pose = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'stand-right' : 'stand-left') : (dy < 0 ? 'stand-back' : 'stand-front');
    const k = Math.min(d * 0.15, 24 * s) / d;
    await win.setPosition(new PhysicalPosition(Math.round(p.x + dx * k), Math.round(p.y + dy * k)));
  }

  onMount(() => {
    win.setIgnoreCursorEvents(true); // tembus klik kalau lagi santai
    let alive = true;
    (async function loop() {
      try { await step(); } catch (e) { console.error(e); }
      if (alive) setTimeout(loop, 30);
    })();
    const timer = setInterval(check, 500);
    return () => { alive = false; clearInterval(timer); };
  });
</script>

<main>
  {#if ringing}
    <div class="bubble">
      <b>{ringing.text}</b>
      <button onclick={() => done(0)}>Udah</button>
      <button onclick={() => done(5)}>Tunda 5 menit</button>
    </div>
  {/if}
  <img src="/{pose}.png" alt="Cipung" draggable="false" class:walking class:ringing class:urgent />
</main>

<style>
  :global(html), :global(body) { margin: 0; background: transparent; overflow: hidden; user-select: none; }
  main { height: 100vh; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; font: 13px 'Segoe UI', sans-serif; }
  img { height: 170px; max-width: 100%; object-fit: contain; transform-origin: bottom; animation: breathe 3s ease-in-out infinite; }
  .walking { animation: hop 0.3s infinite alternate; }
  .ringing { animation: wiggle 0.45s infinite; }
  .urgent { animation: panic 0.6s infinite; }
  .bubble { background: #fffdfc; color: #4a3336; border: 2px solid #e9a7ad; border-radius: 18px; padding: 8px; text-align: center; max-width: 196px; }
  b { display: block; margin-bottom: 6px; max-height: 36px; overflow: auto; overflow-wrap: anywhere; }
  button { border: 0; border-radius: 9px; padding: 4px 8px; background: #ffdfe0; color: #4a3336; cursor: pointer; }
  @keyframes breathe { 50% { transform: scaleY(1.02); } }
  @keyframes hop { to { transform: translateY(-7px) rotate(2deg); } }
  @keyframes wiggle { 25% { transform: rotate(-9deg); } 75% { transform: rotate(9deg); } }
  @keyframes panic { 25% { transform: translateY(-16px) rotate(-14deg); } 50% { transform: scale(1.06, 0.9); } 75% { transform: translateY(-16px) rotate(14deg); } }
</style>
