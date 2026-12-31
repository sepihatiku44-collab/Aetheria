// Three.js view of Capital Town: static 3D environment, 2D characters, isometric camera.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { direction8, normalize, npcs, type Point } from '../game/world';
import {
  moveWithCollisions, nearestInRange, propCollider, screenToGround,
  NPC_SPOTS, PLAYER_SPEED, SPAWN, STATIC_COLLIDERS, type Collider, type Vec,
} from './layout';
import { optimizeStatic } from './optimize';
import { billboard, blobShadow, heroTexture, nameLabel, npcTexture } from './sprites';

export type TownStats = { fps: number; drawCalls: number; triangles: number; loadMs: number };

export type TownOptions = {
  url: string;
  optimize: 'none' | 'instance' | 'merge';
  /** Screen-space movement wish (x right, y down). */
  input: () => Point;
  onProgress: (fraction: number | null) => void;
  onReady: () => void;
  onError: (message: string) => void;
  onRestored: () => void;
  onStats: (stats: TownStats) => void;
  onMove: (position: Vec) => void;
};

const GROUND = 0.08;
const VIEW_OFFSET = new THREE.Vector3(1, 1, 1).multiplyScalar(40); // true isometric direction

export class TownView {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200);
  private readonly colliders: Collider[] = [...STATIC_COLLIDERS];
  private readonly heroFrames = Array.from({ length: 8 }, (_, facing) => [heroTexture(facing, 0), heroTexture(facing, -2)]);
  private readonly hero = billboard(this.heroFrames[2][0]);
  /** Drawn only where the town hides the hero, so the player never gets lost behind a roof. */
  private readonly ghost: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly heroShadow = blobShadow();
  private readonly target = new THREE.Vector3();
  private readonly resizer: ResizeObserver;
  private position: Vec = { ...SPAWN };
  private facing = 2;
  private walkTime = 0;
  private last = 0;
  private frames = 0;
  private statsSince = 0;
  private loadMs = 0;
  private disposed = false;

  constructor(private readonly host: HTMLElement, private readonly options: TownOptions) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false; // the town never moves: render its shadows once
    host.appendChild(this.renderer.domElement);
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored);

    this.scene.background = new THREE.Color(0x8fb1d8);
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    this.scene.add(new THREE.HemisphereLight(0xcfe4ff, 0x6b7a4a, 0.9));
    const sun = new THREE.DirectionalLight(0xfff0d6, 2.1);
    sun.position.set(18, 42, 26);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 120 });
    sun.shadow.normalBias = 0.05;
    this.scene.add(sun);

    this.ghost = new THREE.Mesh(this.hero.geometry, this.hero.material.clone());
    Object.assign(this.ghost.material, {
      transparent: true, opacity: 0.4, alphaTest: 0.2, depthFunc: THREE.GreaterDepth, depthWrite: false,
    });
    this.ghost.rotation.copy(this.hero.rotation);
    this.ghost.renderOrder = 5;
    this.scene.add(this.hero, this.ghost, this.heroShadow);

    for (const npc of npcs) {
      const spot = NPC_SPOTS[npc.name];
      const sprite = billboard(npcTexture(npc.color));
      const shadow = blobShadow();
      const label = nameLabel(npc.name);
      sprite.position.set(spot.x, GROUND, -spot.y);
      shadow.position.set(spot.x, GROUND + 0.05, -spot.y);
      label.position.set(spot.x, 2.6, -spot.y);
      this.scene.add(sprite, shadow, label);
    }

    this.placeHero();
    this.target.copy(this.hero.position);
    this.resizer = new ResizeObserver(() => this.resize());
    this.resizer.observe(host);
    this.resize();
    this.load();
  }

  /** Dialogue of the NPC within reach, if any. */
  talk(): { name: string; message: string } | null {
    const near = nearestInRange(this.position, npcs.map((n) => ({ ...NPC_SPOTS[n.name], name: n.name, message: n.message })));
    return near && { name: near.name, message: near.message };
  }

  dispose(): void {
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    this.resizer.disconnect();
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.onContextRestored);
    this.release(this.scene);
    this.heroFrames.flat().forEach((t) => t.dispose());
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  private release(root: THREE.Object3D): void {
    root.traverse((node) => {
      if (node instanceof THREE.DirectionalLight) node.dispose();
      if (node instanceof THREE.InstancedMesh) node.dispose();
      if (!(node instanceof THREE.Mesh || node instanceof THREE.Sprite)) return;
      if (node instanceof THREE.Mesh) node.geometry.dispose();
      const material = node.material as THREE.MeshBasicMaterial;
      material.map?.dispose();
      material.dispose();
    });
  }

  private readonly onContextLost = (event: Event) => {
    event.preventDefault();
    this.renderer.setAnimationLoop(null);
    this.options.onError('The graphics context was lost. Waiting for the browser to restore it…');
  };

  // Three.js re-uploads geometry and textures itself; the one-off shadow map has to be drawn again.
  private readonly onContextRestored = () => {
    this.renderer.shadowMap.needsUpdate = true;
    this.last = this.statsSince = performance.now();
    this.frames = 0;
    if (this.loadMs) this.renderer.setAnimationLoop((time) => this.tick(time));
    this.options.onRestored();
  };

  private load(): void {
    const started = performance.now();
    new GLTFLoader().load(
      this.options.url,
      (gltf) => {
        if (this.disposed) { this.release(gltf.scene); return; }
        try {
          this.addTown(gltf.scene);
        } catch (error) {
          this.options.onError(error instanceof Error ? error.message : 'The town model could not be prepared.');
          return;
        }
        this.renderer.shadowMap.needsUpdate = true;
        this.renderer.render(this.scene, this.camera);
        this.loadMs = performance.now() - started;
        this.options.onReady();
        this.last = this.statsSince = performance.now();
        this.renderer.setAnimationLoop((time) => this.tick(time));
      },
      (event) => { if (!this.disposed) this.options.onProgress(event.lengthComputable ? event.loaded / event.total : null); },
      () => { if (!this.disposed) this.options.onError('The town model could not be downloaded or read.'); },
    );
  }

  private addTown(town: THREE.Object3D): void {
    const world = new THREE.Vector3();
    town.updateMatrixWorld(true);
    town.traverse((node) => {
      node.getWorldPosition(world);
      const collider = propCollider(node.name, world.x, -world.z);
      if (collider) this.colliders.push(collider);
      if (node instanceof THREE.Mesh) {
        const material = node.material as THREE.MeshStandardMaterial;
        const glows = material.emissive.getHex() !== 0;
        node.castShadow = !glows;
        node.receiveShadow = true;
      }
    });
    if (this.options.optimize === 'none') { this.scene.add(town); return; }
    const casts = new Map<THREE.Material, boolean>();
    town.traverse((node) => { if (node instanceof THREE.Mesh) casts.set(node.material as THREE.Material, node.castShadow); });
    const optimized = optimizeStatic(town, this.options.optimize === 'merge');
    optimized.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.castShadow = casts.get(node.material as THREE.Material) ?? true;
        node.receiveShadow = true;
      }
    });
    this.scene.add(optimized);
  }

  private resize(): void {
    const width = this.host.clientWidth || 1, height = this.host.clientHeight || 1;
    this.renderer.setSize(width, height);
    const aspect = width / height;
    const viewHeight = Math.max(17, 13 / aspect); // keep enough of the town visible in portrait
    this.camera.top = viewHeight / 2;
    this.camera.bottom = -viewHeight / 2;
    this.camera.left = (-viewHeight * aspect) / 2;
    this.camera.right = (viewHeight * aspect) / 2;
    this.camera.updateProjectionMatrix();
  }

  private placeHero(): void {
    const { x, y } = this.position;
    this.hero.position.set(x, GROUND, -y);
    this.ghost.position.copy(this.hero.position);
    this.heroShadow.position.set(x, GROUND + 0.05, -y);
  }

  private tick(time: number): void {
    const dt = Math.min(Math.max(time - this.last, 0), 50) / 1000;
    this.last = time;

    const raw = this.options.input();
    const input = normalize(raw.x, raw.y);
    const moving = Math.hypot(input.x, input.y) > 0.08;
    if (moving) {
      const direction = screenToGround(input);
      const step = PLAYER_SPEED * dt;
      this.position = moveWithCollisions(this.position, { x: direction.x * step, y: direction.y * step }, this.colliders);
      this.facing = direction8(input.x, input.y);
      this.walkTime += dt * 1000;
      this.options.onMove(this.position);
    } else {
      this.walkTime = 0;
    }
    const frame = this.heroFrames[this.facing][Math.sin(this.walkTime / 75) > 0.3 ? 1 : 0];
    this.hero.material.map = this.ghost.material.map = frame;
    this.placeHero();

    this.target.lerp(this.hero.position, 1 - Math.pow(0.87, dt * 60));
    this.camera.position.copy(this.target).add(VIEW_OFFSET);
    this.camera.lookAt(this.target);
    this.renderer.render(this.scene, this.camera);

    this.frames++;
    if (time - this.statsSince >= 1000) {
      const { calls, triangles } = this.renderer.info.render;
      this.options.onStats({
        fps: Math.round((this.frames * 1000) / (time - this.statsSince)),
        drawCalls: calls, triangles, loadMs: Math.round(this.loadMs),
      });
      this.frames = 0;
      this.statsSince = time;
    }
  }
}
