import { useEffect, useRef, useState } from 'react';
import type { Dialogue } from '../game/events';
import { VirtualJoystick } from '../game/input/VirtualJoystick';
import { TownView, type TownStats } from './TownView';
import './town3d.css';

const MOVE_KEYS: Record<string, [number, number]> = {
  KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
};

export default function Town3D() {
  const host = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const pad = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const view = useRef<TownView | null>(null);
  const dialogueOpen = useRef(false);
  const [dialogue, setDialogue] = useState<Dialogue | null>(null);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState<number | null>(0);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<TownStats | null>(null);
  const query = new URLSearchParams(window.location.search);

  function interact(): void {
    if (dialogueOpen.current) return;
    const next = view.current?.talk() ?? null;
    if (next) { dialogueOpen.current = true; setDialogue(next); }
  }
  function close(): void { dialogueOpen.current = false; setDialogue(null); }

  useEffect(() => {
    const held = new Set<string>();
    const stick = pad.current && knob.current ? new VirtualJoystick(pad.current, knob.current) : null;
    const down = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.code in MOVE_KEYS) { held.add(event.code); event.preventDefault(); }
      else if ((event.code === 'KeyE' || event.code === 'Space') && !event.repeat && !dialogueOpen.current) {
        event.preventDefault();
        interact();
      }
    };
    const up = (event: KeyboardEvent) => { held.delete(event.code); };
    const release = () => held.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', release);

    const input = () => {
      if (dialogueOpen.current) return { x: 0, y: 0 };
      let { x, y } = stick?.read() ?? { x: 0, y: 0 };
      for (const code of held) { x += MOVE_KEYS[code][0]; y += MOVE_KEYS[code][1]; }
      return { x, y };
    };
    try {
      view.current = new TownView(host.current!, {
        url: `${import.meta.env.BASE_URL}models/capital-town.glb`,
        optimize: (['none', 'merge'] as const).find((mode) => mode === query.get('optimize')) ?? 'instance',
        input,
        onProgress: setProgress,
        onReady: () => setReady(true),
        onError: setError,
        onRestored: () => setError(null),
        onStats: (next) => {
          setStats(next);
          Object.assign(root.current!.dataset, {
            fps: next.fps, drawCalls: next.drawCalls, triangles: next.triangles, loadMs: next.loadMs,
          });
        },
        onMove: (p) => { Object.assign(root.current!.dataset, { x: p.x.toFixed(2), y: p.y.toFixed(2) }); },
      });
    } catch {
      setError('This browser could not start WebGL.');
    }
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', release);
      document.removeEventListener('visibilitychange', release);
      stick?.destroy();
      view.current?.dispose();
      view.current = null;
    };
  }, []);

  const percent = progress === null ? null : Math.round(progress * 100);
  return <main className="app town3d" ref={root} data-state={error ? 'error' : ready ? 'ready' : 'loading'}>
    <div ref={host} className="game-canvas" aria-label="Aetheria Capital Town 3D view"/>
    <header className="hud"><div className="brand"><span className="star">✦</span> AETHERIA <small>CHRONICLES</small></div><div className="place">{ready ? 'Aetheria Capital · Plaza' : 'Loading Capital...'}</div><div className="phase">P2 · 3D TOWN PREVIEW</div></header>
    <div className="tip">WASD / arrows · Move &nbsp; E / Space · Talk</div>
    <div className="mobile-controls"><div className="joystick" ref={pad} aria-label="Movement joystick"><div className="joystick-knob" ref={knob}/></div><button className="interact" onClick={interact}>TALK</button></div>
    {!ready && !error && <div className="town3d-overlay" role="status"><div>
      <p>Loading Capital Town{percent === null ? '…' : ` · ${percent}%`}</p>
      <progress max={100} value={percent ?? undefined} aria-label="Loading progress"/>
    </div></div>}
    {error && <div className="town3d-overlay" role="alert"><div>
      <p>{error}</p>
      <button onClick={() => window.location.reload()}>Reload</button>
      <a href={import.meta.env.BASE_URL}>Play the 2D town</a>
    </div></div>}
    {query.has('stats') && stats && <output className="town3d-stats">{stats.fps} FPS · {stats.drawCalls} draw calls · {stats.triangles.toLocaleString('en')} triangles · loaded in {stats.loadMs} ms</output>}
    {dialogue && <div className="dialogue-backdrop"><section className="dialogue" role="dialog" aria-modal="true" aria-label={dialogue.name}><h2>{dialogue.name}</h2><p>{dialogue.message}</p><button onClick={close}>Continue ↗</button></section></div>}
    <footer className="footer">Original Blender environment · No accounts, payments or multiplayer</footer>
  </main>;
}
