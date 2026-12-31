import { useEffect, useRef, useState } from 'react';
import type Phaser from 'phaser';
import { mountGame } from './game/Game';
import { subscribe, type Dialogue } from './game/events';
import { VirtualJoystick } from './game/input/VirtualJoystick';
import { CapitalScene } from './game/scenes/CapitalScene';
export default function App() {
  const container = useRef<HTMLDivElement>(null);
  const pad = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const game = useRef<Phaser.Game | null>(null);
  const stick = useRef<VirtualJoystick | null>(null);
  const [dialogue,setDialogue] = useState<Dialogue | null>(null);
  const [location,setLocation] = useState('Loading Capital...');
  useEffect(() => {
    const unsubs = [subscribe('dialogue',setDialogue),subscribe('location',setLocation)];
    if (pad.current && knob.current) stick.current = new VirtualJoystick(pad.current,knob.current);
    // Defer Phaser creation to the next frame so React StrictMode's
    // setup/cleanup/setup cycle cannot create two asynchronous canvases.
    const frame = window.requestAnimationFrame(() => {
      if (container.current) game.current = mountGame(container.current,()=>stick.current);
    });
    return () => {
      window.cancelAnimationFrame(frame);
      unsubs.forEach(fn=>fn());
      game.current?.destroy(true); game.current=null;
      stick.current?.destroy(); stick.current=null;
    };
  },[]);
  function scene(): CapitalScene | null {
    const s=game.current?.scene.getScene('Capital');
    return s instanceof CapitalScene && s.scene.isActive() ? s : null;
  }
  function close(): void { setDialogue(null); scene()?.setDialogueOpen(false); }
  return <main className="app">
    <div ref={container} className="game-canvas" aria-label="Aetheria Capital Town game"/>
    <header className="hud"><div className="brand"><span className="star">✦</span> AETHERIA <small>CHRONICLES</small></div><div className="place">{location}</div><div className="phase">P1 · CAPITAL PROTOTYPE</div></header>
    <div className="tip">WASD / arrows · Move &nbsp; E / Space · Talk</div>
    <div className="mobile-controls"><div className="joystick" ref={pad} aria-label="Movement joystick"><div className="joystick-knob" ref={knob}/></div><button className="interact" onClick={()=>scene()?.requestInteract()}>TALK</button></div>
    {dialogue && <div className="dialogue-backdrop"><section className="dialogue" role="dialog" aria-modal="true" aria-label={dialogue.name}><h2>{dialogue.name}</h2><p>{dialogue.message}</p><button onClick={close}>Continue ↗</button></section></div>}
    <footer className="footer">Original procedural placeholder art · No accounts, payments or multiplayer</footer>
  </main>;
}
