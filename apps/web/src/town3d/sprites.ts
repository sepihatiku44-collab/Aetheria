// 2D characters drawn to canvas and placed in the 3D town. Same shapes and colours as the Phaser prototype.
import * as THREE from 'three';

const W = 128, H = 176, FOOT = 164;
const PX = 2.6; // canvas pixels per prototype pixel
const UNIT = 1.7 / 53; // metres per prototype pixel: the hero stands about 1.7 m tall
// An upright plane seen from above is foreshortened, so stretch it to keep the drawn proportions.
const STRETCH = 1 / Math.cos(Math.atan(Math.SQRT1_2));

function canvasTexture(draw: (g: CanvasRenderingContext2D) => void, width = W, height = H): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('2D canvas unavailable');
  draw(g);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function shapes(g: CanvasRenderingContext2D) {
  g.translate(W / 2, FOOT);
  g.scale(PX, PX);
  return {
    box(x: number, y: number, w: number, h: number, r: number, colour: string) {
      g.fillStyle = colour; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
    },
    oval(x: number, y: number, w: number, h: number, colour: string) {
      g.fillStyle = colour; g.beginPath(); g.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2); g.fill();
    },
  };
}

export function heroTexture(facing: number, bob: number): THREE.CanvasTexture {
  return canvasTexture((g) => {
    const { box, oval } = shapes(g);
    box(-12, -25 + bob, 24, 26, 7, '#27334e');
    box(-13, -28 + bob, 26, 23, 7, '#62c6df');
    oval(0, -36 + bob, 30, 30, '#f7d4b5');
    oval(0, -45 + bob, 30, 15, '#3e304c');
    box(-15, -48 + bob, 30, 9, 5, '#3e304c');
    if (facing >= 1 && facing <= 4) {
      oval(-5, -35 + bob, 3.2, 3.2, '#28243c');
      oval(5, -35 + bob, 3.2, 3.2, '#28243c');
    }
    box(-8, -8 + bob, 7, 9, 0, '#e6b968');
    box(2, -8 + bob, 7, 9, 0, '#e6b968');
    const theta = (facing * Math.PI) / 4;
    g.strokeStyle = '#f5e6c5'; g.lineWidth = 2; g.beginPath();
    g.moveTo(0, -23 + bob);
    g.lineTo(Math.cos(theta) * 17, -23 + bob + Math.sin(theta) * 10);
    g.stroke();
  });
}

export function npcTexture(colour: number): THREE.CanvasTexture {
  return canvasTexture((g) => {
    const { box, oval } = shapes(g);
    box(-13, -36, 26, 34, 7, `#${colour.toString(16).padStart(6, '0')}`);
    oval(0, -45, 28, 28, '#ffdbbd');
    oval(0, -54, 28, 13, '#4a3850');
  });
}

/** Upright quad with its origin at the feet, turned to face the isometric camera. */
export function billboard(texture: THREE.Texture): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> {
  const height = (H / PX) * UNIT * STRETCH;
  const geometry = new THREE.PlaneGeometry((W / PX) * UNIT, height);
  geometry.translate(0, height / 2 - ((H - FOOT) / PX) * UNIT * STRETCH, 0);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: texture, alphaTest: 0.5 }));
  mesh.rotation.y = Math.PI / 4;
  return mesh;
}

export function blobShadow(): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.45, 20),
    new THREE.MeshBasicMaterial({ color: 0x14263a, transparent: true, opacity: 0.35, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

export function nameLabel(text: string): THREE.Sprite {
  const texture = canvasTexture((g) => {
    g.font = 'bold 30px Arial';
    const width = g.measureText(text).width + 28;
    g.fillStyle = '#fff8e6'; g.beginPath(); g.roundRect((320 - width) / 2, 6, width, 44, 10); g.fill();
    g.fillStyle = '#182b42'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 160, 29);
  }, 320, 56);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false }));
  sprite.scale.set(3.2, 0.56, 1);
  sprite.renderOrder = 10;
  return sprite;
}
