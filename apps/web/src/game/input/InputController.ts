import Phaser from 'phaser';
import { normalize, type Point } from '../world';
import type { VirtualJoystick } from './VirtualJoystick';
export class InputController {
  private keys: Record<string, Phaser.Input.Keyboard.Key>;
  constructor(scene: Phaser.Scene, private joystick: VirtualJoystick | null) {
    const keyboard = scene.input.keyboard;
    if (!keyboard) throw new Error('Keyboard input unavailable');
    this.keys = keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,SPACE') as Record<string, Phaser.Input.Keyboard.Key>;
  }
  movement(): Point {
    const k = this.keys;
    const x = Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown);
    const y = Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown);
    const stick = this.joystick?.read() ?? { x: 0, y: 0 };
    return normalize(x + stick.x, y + stick.y);
  }
  interact(): boolean { return Phaser.Input.Keyboard.JustDown(this.keys.E) || Phaser.Input.Keyboard.JustDown(this.keys.SPACE); }
}
