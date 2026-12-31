import Phaser from 'phaser';
import { canOccupy, direction8, type Point } from '../world';
export class Player {
  readonly view: Phaser.GameObjects.Container;
  private readonly body: Phaser.GameObjects.Graphics;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private facing = 2;
  private walkTime = 0;
  private readonly speed = 205;
  constructor(private readonly scene: Phaser.Scene, x: number, y: number) {
    this.view = scene.add.container(x, y).setDepth(y + 20);
    this.shadow = scene.add.ellipse(0, 1, 33, 13, 0x14263a, .36);
    this.body = scene.add.graphics();
    this.view.add([this.shadow, this.body]);
    this.paint(0);
  }
  private paint(bob: number): void {
    this.body.clear();
    const g = this.body;
    g.fillStyle(0x27334e).fillRoundedRect(-12, -25 + bob, 24, 26, 7);
    g.fillStyle(0x62c6df).fillRoundedRect(-13, -28 + bob, 26, 23, 7);
    g.fillStyle(0xf7d4b5).fillCircle(0, -36 + bob, 15);
    g.fillStyle(0x3e304c).fillEllipse(0, -45 + bob, 30, 15);
    g.fillStyle(0x3e304c).fillRoundedRect(-15, -48 + bob, 30, 9, 5);
    const front = [1,2,3,4].includes(this.facing);
    if (front) {
      g.fillStyle(0x28243c).fillCircle(-5, -35 + bob, 1.6).fillCircle(5, -35 + bob, 1.6);
    }
    g.fillStyle(0xe6b968).fillRect(-8, -8 + bob, 7, 9).fillRect(2, -8 + bob, 7, 9);
    g.lineStyle(2, 0xf5e6c5, .9);
    const theta = this.facing * Math.PI / 4;
    g.lineBetween(0, -23 + bob, Math.cos(theta) * 17, -23 + bob + Math.sin(theta) * 10);
  }
  move(input: Point, dt: number): void {
    const step = Math.min(dt, 50) / 1000 * this.speed;
    const dx = input.x * step, dy = input.y * step;
    if (canOccupy(this.view.x + dx, this.view.y)) this.view.x += dx;
    if (canOccupy(this.view.x, this.view.y + dy)) this.view.y += dy;
    const moving = Math.hypot(input.x, input.y) > .08;
    if (moving) { this.facing = direction8(input.x, input.y); this.walkTime += dt; }
    else this.walkTime = 0;
    this.paint(moving ? Math.sin(this.walkTime / 75) * 2 : 0);
    this.view.setDepth(this.view.y + 20);
  }
  position(): Point { return { x: this.view.x, y: this.view.y }; }
}
