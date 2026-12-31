import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { CapitalScene } from './scenes/CapitalScene';
import type { VirtualJoystick } from './input/VirtualJoystick';
export function mountGame(parent: HTMLElement, joystick: () => VirtualJoystick | null): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO, parent, width: 960, height: 540,
    backgroundColor: '#8cbd9a',
    scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
    render: { pixelArt: false, antialias: true },
    physics: { default: 'arcade', arcade: { debug: false } },
    scene: [new BootScene(), new CapitalScene(joystick)]
  });
}
