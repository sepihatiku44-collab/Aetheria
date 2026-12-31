import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { InputController } from '../input/InputController';
import type { VirtualJoystick } from '../input/VirtualJoystick';
import { publish } from '../events';
import { TILE, COLS, ROWS, WORLD_W, WORLD_H, plaza, buildings, npcs } from '../world';
export class CapitalScene extends Phaser.Scene {
  private hero!: Player;
  private controls!: InputController;
  private interactPending = false;
  private dialogOpen = false;
  constructor(private readonly getJoystick: () => VirtualJoystick | null) { super('Capital'); }
  create(): void {
    this.cameras.main.setBackgroundColor('#90bda1');
    const ground = this.add.graphics().setDepth(-1000);
    ground.fillStyle(0x8cbd9a).fillRect(0, 0, WORLD_W, WORLD_H);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if ((x * 17 + y * 11) % 7 === 0) ground.fillStyle(0x7fb38f, .32).fillCircle(x*TILE+14, y*TILE+18, 8);
    }
    const road = this.add.graphics().setDepth(-500);
    road.fillStyle(0xd8c7a3).fillRoundedRect(plaza.x, plaza.y, plaza.w, plaza.h, 30);
    road.fillStyle(0xc6b391).fillRect(0, 14*TILE, WORLD_W, 2*TILE);
    road.fillRect(20*TILE, 0, 2*TILE, WORLD_H);
    road.lineStyle(2, 0xf4e7c9, .65);
    for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) {
      if (x >= 16 && x <= 26 && y >= 10 && y <= 20 && (x+y)%2===0) road.strokeRect(x*TILE, y*TILE, TILE, TILE);
    }
    const deco = this.add.graphics().setDepth(12*TILE);
    deco.fillStyle(0x7b9eb2).fillCircle(21*TILE, 15*TILE, 56);
    deco.fillStyle(0x5e7d9c).fillCircle(21*TILE, 15*TILE, 45);
    deco.fillStyle(0x9be2ec).fillCircle(21*TILE, 15*TILE, 35);
    deco.fillStyle(0xf7f4d7).fillCircle(21*TILE, 15*TILE, 12);
    buildings.forEach((b,i) => {
      const house = this.add.graphics().setDepth(b.y + b.h);
      house.fillStyle(0xe9d6ad).fillRoundedRect(b.x, b.y+30, b.w, b.h-30, 12);
      house.fillStyle([0x9c6674,0x5d829a,0x886d9f,0xb07e56][i]).fillRoundedRect(b.x-12,b.y,b.w+24,95,18);
      house.fillStyle(0xf1d9a0).fillRect(b.x+b.w/2-25,b.y+b.h-80,50,80);
      house.fillStyle(0x3c5366).fillRect(b.x+60,b.y+125,40,50).fillRect(b.x+b.w-100,b.y+125,40,50);
    });
    for (const npc of npcs) {
      const sprite = this.add.container(npc.x,npc.y).setDepth(npc.y+15);
      const g = this.add.graphics();
      g.fillStyle(0x29394c,.3).fillEllipse(0,0,30,10);
      g.fillStyle(npc.color).fillRoundedRect(-13,-36,26,34,7);
      g.fillStyle(0xffdbbd).fillCircle(0,-45,14);
      g.fillStyle(0x4a3850).fillEllipse(0,-54,28,13);
      sprite.add(g);
      this.add.text(npc.x,npc.y-80,npc.name,{fontFamily:'Arial',fontSize:'13px',color:'#182b42',backgroundColor:'#fff8e6',padding:{x:7,y:4}}).setOrigin(.5).setDepth(npc.y+80);
    }
    this.hero = new Player(this, 21*TILE, 19*TILE);
    this.controls = new InputController(this, this.getJoystick());
    this.cameras.main.setBounds(0,0,WORLD_W,WORLD_H);
    this.cameras.main.startFollow(this.hero.view,true,.13,.13);
    this.cameras.main.setZoom(1);
    this.physics.world.setBounds(0,0,WORLD_W,WORLD_H);
    publish('location','Aetheria Capital · Plaza');
    this.events.once('shutdown', () => { publish('dialogue',null); });
  }
  requestInteract(): void { this.interactPending = true; }
  setDialogueOpen(open: boolean): void { this.dialogOpen = open; }
  update(_time: number, delta: number): void {
    this.hero.move(this.dialogOpen ? {x:0,y:0} : this.controls.movement(),delta);
    const p = this.hero.position();
    if ((this.controls.interact() || this.interactPending) && !this.dialogOpen) {
      const nearest = npcs.map(n => ({ n, dist: Math.hypot(n.x-p.x,n.y-p.y) })).sort((a,b)=>a.dist-b.dist)[0];
      if (nearest?.dist < 115) { this.dialogOpen=true; publish('dialogue',{name:nearest.n.name,message:nearest.n.message}); }
    }
    this.interactPending=false;
  }
}
