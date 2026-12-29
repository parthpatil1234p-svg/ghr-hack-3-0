import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimationMixer,
  CanvasTexture,
  Color,
  Euler,
  type Group,
  InstancedMesh,
  Matrix4,
  type Mesh,
  type MeshStandardMaterial,
  OctahedronGeometry,
  PCFSoftShadowMap,
  RepeatWrapping,
  Vector2,
  Vector3,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { type Theme } from '../../lib/useTheme';

const MODEL_URL = './models/convergence-hero.glb';
const SHARD_COUNT = 220;

/**
 * Generates compact procedural Voronoi/value-noise bump + roughness maps
 * on an offscreen 128x128 canvas (zero external texture downloads).
 */
function createProceduralSurfaceTextures(): { bumpMap: CanvasTexture; roughnessMap: CanvasTexture } {
  const size = 128;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (bCtx && rCtx) {
    const bImg = bCtx.createImageData(size, size);
    const rImg = rCtx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // Multi-frequency deterministic rock/brushed micro-grain
        const n1 = Math.sin(x * 0.21 + Math.cos(y * 0.17) * 2.4) * 0.5 + 0.5;
        const n2 = Math.sin(x * 0.53 - y * 0.41) * 0.5 + 0.5;
        const n3 = Math.sin((x * 1.3 + y * 0.9) * 0.65) * 0.5 + 0.5;
        const bumpVal = Math.floor((n1 * 0.5 + n2 * 0.35 + n3 * 0.15) * 255);
        const roughVal = Math.floor((0.45 + (n1 * 0.4 + n2 * 0.6) * 0.5) * 255);
        const idx = (y * size + x) * 4;
        bImg.data[idx] = bumpVal;
        bImg.data[idx + 1] = bumpVal;
        bImg.data[idx + 2] = bumpVal;
        bImg.data[idx + 3] = 255;
        rImg.data[idx] = roughVal;
        rImg.data[idx + 1] = roughVal;
        rImg.data[idx + 2] = roughVal;
        rImg.data[idx + 3] = 255;
      }
    }
    bCtx.putImageData(bImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
  }

  const bumpMap = new CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  const roughnessMap = new CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = RepeatWrapping;
  roughnessMap.repeat.set(3, 3);

  return { bumpMap, roughnessMap };
}

/**
 * 1 InstancedMesh draw call rendering 220 floating fractured obsidian/emerald
 * micro-shards arcing between the twin coder monoliths.
 */
function InstancedEnergyArc({ theme }: { theme: Theme }) {
  const meshRef = useRef<InstancedMesh>(null);
  const geo = useMemo(() => new OctahedronGeometry(0.085, 0), []);
  const colorObj = useMemo(() => new Color(), []);

  useFrame((_, delta) => {
    const inst = meshRef.current;
    if (!inst) return;
    inst.rotation.y += delta * 0.08;
    inst.rotation.z = Math.sin(performance.now() * 0.0005) * 0.04;
  });

  useEffect(() => {
    const inst = meshRef.current;
    if (!inst) return;
    const dummy = new Matrix4();
    const pos = new Vector3();
    const scale = new Vector3();
    const rot = new Euler();
    const isLight = theme === 'light';

    for (let i = 0; i < SHARD_COUNT; i++) {
      // Deterministic parabolic bridge + scattered field shards
      const t = i / SHARD_COUNT;
      const spread = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const spread2 = (Math.sin(i * 78.233) * 43758.5453) % 1;
      const r1 = Math.abs(spread);
      const r2 = Math.abs(spread2);

      const x = -3.4 + t * 6.8 + (r1 - 0.5) * 0.85;
      const arch = Math.sin(t * Math.PI) * 1.65;
      const y = 0.65 + arch + (r2 - 0.5) * 1.2;
      const z = (r1 - 0.5) * 2.1;
      const s = 0.45 + r2 * 1.45;

      pos.set(x, y, z);
      scale.set(s * 0.7, s * 1.4, s * 0.7);
      rot.set(r1 * Math.PI, r2 * Math.PI, t * Math.PI);
      dummy.makeRotationFromEuler(rot);
      dummy.scale(scale);
      dummy.setPosition(pos);
      inst.setMatrixAt(i, dummy);

      if (i % 3 === 0) {
        colorObj.set(isLight ? '#157347' : '#2ee59d');
      } else if (i % 7 === 0) {
        colorObj.set(isLight ? '#34d399' : '#d2ffeb');
      } else {
        colorObj.set(isLight ? '#4f6359' : '#182b22');
      }
      inst.setColorAt(i, colorObj);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  }, [theme, colorObj]);

  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <instancedMesh ref={meshRef} args={[geo, undefined, SHARD_COUNT]} castShadow>
      <meshStandardMaterial
        metalness={0.78}
        roughness={0.3}
        emissive={theme === 'light' ? '#157347' : '#10b981'}
        emissiveIntensity={theme === 'light' ? 0.25 : 0.9}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

/**
 * Post-processing pipeline: RenderPass + controlled HDR UnrealBloomPass + subtle BokehPass (DoF).
 */
function PostEffects({ theme }: { theme: Theme }) {
  const { gl, scene, camera, size } = useThree();
  const composer = useMemo(() => {
    const ec = new EffectComposer(gl);
    ec.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(
      new Vector2(size.width, size.height),
      theme === 'light' ? 0.14 : 0.34,
      0.42,
      0.86
    );
    ec.addPass(bloom);
    const bokeh = new BokehPass(scene, camera, {
      focus: 8.6,
      aperture: 0.00014,
      maxblur: 0.0038,
    });
    ec.addPass(bokeh);
    return ec;
  }, [gl, scene, camera, size.width, size.height, theme]);

  useEffect(() => {
    composer.setSize(size.width, size.height);
  }, [composer, size]);

  useEffect(() => () => composer.dispose(), [composer]);

  useFrame(() => {
    composer.render();
  }, 1);

  return null;
}

function UpgradedConvergenceScene({ active, theme }: { active: boolean; theme: Theme }) {
  const rigRef = useRef<Group>(null);
  const mixerRef = useRef<AnimationMixer | null>(null);
  const [modelRoot, setModelRoot] = useState<Group | null>(null);
  const { invalidate, gl, scene, camera } = useThree();

  const surfaceMaps = useMemo(() => createProceduralSurfaceTextures(), []);

  useEffect(() => {
    return () => {
      surfaceMaps.bumpMap.dispose();
      surfaceMaps.roughnessMap.dispose();
    };
  }, [surfaceMaps]);

  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (cancelled) return;
        const root = gltf.scene;
        // Rotate Blender Z-up arena front cleanly toward the camera
        root.position.set(0, -0.55, -0.6);
        root.scale.set(0.88, 0.88, 0.88);
        root.traverse((obj) => {
          const mesh = obj as Mesh;
          if (!mesh.isMesh) return;
          const mat = mesh.material as MeshStandardMaterial;
          if (mat.name === 'Mat_Obsidian_Terrain' || mat.name === 'PBR_Obsidian_Ground') {
            mesh.receiveShadow = true;
            mesh.castShadow = false;
          } else {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
          }
        });
        setModelRoot(root);
        // Play all baked Blender 8-second loop animation tracks
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new AnimationMixer(root);
          gltf.animations.forEach((clip) => {
            const action = mixer.clipAction(clip);
            action.play();
          });
          mixerRef.current = mixer;
        }
        invalidate();
      },
      undefined,
      () => {
        // Silent fail — outer fallback covers load errors
      }
    );
    return () => {
      cancelled = true;
      mixerRef.current?.stopAllAction();
      mixerRef.current = null;
    };
  }, [invalidate]);

  useFrame((_, delta) => {
    if (active && mixerRef.current) {
      mixerRef.current.update(Math.min(delta, 0.05));
    }
  });

  useEffect(() => {
    const isLight = theme === 'light';
    scene.background = new Color(isLight ? '#e8efeb' : '#090b0a');
    if (scene.fog) {
      (scene.fog as { color: Color }).color.set(isLight ? '#e8efeb' : '#090b0a');
    }

    if (modelRoot) {
      modelRoot.traverse((obj) => {
        const mesh = obj as Mesh;
        if (!mesh.isMesh || !mesh.material) return;
        const mat = mesh.material as MeshStandardMaterial;
        if (mat.name === 'Mat_Obsidian_Terrain' || mat.name === 'PBR_Obsidian_Ground') {
          mat.color.set(isLight ? '#8ea097' : '#0d1512');
          mat.metalness = isLight ? 0.12 : 0.16;
          mat.roughness = 0.80;
          mat.bumpMap = surfaceMaps.bumpMap;
          mat.bumpScale = 0.045;
          mat.roughnessMap = surfaceMaps.roughnessMap;
          mat.toneMapped = true;
        } else if (mat.name === 'Mat_Containment_Alloy' || mat.name === 'PBR_Brushed_Iron') {
          mat.color.set(isLight ? '#4f6359' : '#1b2e26');
          mat.metalness = 0.86;
          mat.roughness = 0.28;
          mat.bumpMap = surfaceMaps.bumpMap;
          mat.bumpScale = 0.02;
          mat.emissive.set(isLight ? '#157347' : '#2ee59d');
          mat.emissiveIntensity = isLight ? 0.06 : 0.18;
          mat.toneMapped = true;
        } else if (mat.name === 'Mat_Emerald_Rift' || mat.name === 'HDR_Emerald_Beam') {
          mat.color.set(isLight ? '#157347' : '#10b981');
          mat.emissive.set(isLight ? '#198754' : '#10b981');
          mat.emissiveIntensity = isLight ? 0.95 : 1.75;
          mat.toneMapped = false;
        } else if (mat.name === 'HDR_Silver_Beam') {
          mat.color.set(isLight ? '#d8e3de' : '#e8f5ef');
          mat.emissive.set(isLight ? '#cfdcd6' : '#e8f5ef');
          mat.emissiveIntensity = isLight ? 0.75 : 1.65;
          mat.toneMapped = false;
        }
        mat.needsUpdate = true;
      });
    }
    invalidate();
  }, [theme, modelRoot, surfaceMaps, scene, invalidate]);

  useEffect(() => {
    camera.lookAt(0, 0.35, -1.2);
    invalidate();
  }, [camera, invalidate]);

  // Pointer parallax tilt (frameloop="demand")
  useEffect(() => {
    const dom = gl.domElement;
    const onMove = (e: PointerEvent) => {
      if (!active || !rigRef.current) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      rigRef.current.rotation.y = nx * 0.22;
      rigRef.current.rotation.x = ny * 0.09;
      invalidate();
    };
    const onLeave = () => {
      if (!rigRef.current) return;
      rigRef.current.rotation.y = 0;
      rigRef.current.rotation.x = 0;
      invalidate();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    dom.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      dom.removeEventListener('pointerleave', onLeave);
    };
  }, [active, gl, invalidate]);

  const isLight = theme === 'light';

  return (
    <>
      <group ref={rigRef}>
        <hemisphereLight
          args={[isLight ? '#eef6f1' : '#2f5a47', isLight ? '#5c7067' : '#060807', isLight ? 1.15 : 0.72]}
        />
        {/* Shadow-casting key directional light */}
        <directionalLight
          position={[7.5, 6.2, 5.2]}
          intensity={isLight ? 2.2 : 2.5}
          color={isLight ? '#ffffff' : '#d2ffeb'}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0005}
          shadow-normalBias={0.03}
          shadow-camera-near={1}
          shadow-camera-far={24}
          shadow-camera-left={-7}
          shadow-camera-right={7}
          shadow-camera-top={6}
          shadow-camera-bottom={-6}
        />
        {/* Forged-emerald upper rim light separating monolith edges from sky */}
        <directionalLight
          position={[0, 7.2, -6.2]}
          intensity={isLight ? 1.8 : 4.4}
          color={isLight ? '#198754' : '#2ee59d'}
        />

        {modelRoot && <primitive object={modelRoot} />}
        <InstancedEnergyArc theme={theme} />
      </group>
      <PostEffects theme={theme} />
    </>
  );
}

export default function NeonSunScene({ active, theme }: { active: boolean; theme: Theme }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'demand'}
      shadows={{ type: PCFSoftShadowMap }}
      camera={{ position: [0, 2.25, 9.2], fov: 42 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      style={{ width: '100%', height: '100%' }}
      aria-label={theme === 'light' ? 'Interactive 3D fractured monolith arena' : 'Interactive 3D Coders vs Coders arena'}
    >
      <fogExp2 attach="fog" args={[theme === 'light' ? '#dfe6e2' : '#090b0a', 0.052]} />
      <UpgradedConvergenceScene active={active} theme={theme} />
    </Canvas>
  );
}
