import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import { Color, type Group, type Mesh, type MeshStandardMaterial } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { type Theme } from '../../lib/useTheme';

const MODEL_URL = './models/convergence-hero.glb';

/**
 * Loads the original Blender 5.3 fractured landscape & containment monolith
 * (`public/models/convergence-hero.glb`, 164.7 kB, 3 meshes / 3 draw calls).
 * Renders with frameloop="demand", zero shadows, dpr={[1, 1.5]}, and subtle
 * pointer-driven camera/rig parallax.
 */
function ConvergenceModelScene({ active, theme }: { active: boolean; theme: Theme }) {
  const rigRef = useRef<Group>(null);
  const [modelRoot, setModelRoot] = useState<Group | null>(null);
  const { invalidate, gl, scene, camera } = useThree();

  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();

    loader.load(
      MODEL_URL,
      (gltf) => {
        if (cancelled) return;
        const root = gltf.scene;
        root.position.set(0, -0.35, -0.6);
        setModelRoot(root);
        invalidate();
      },
      undefined,
      () => {
        // Silent fail — outer WebGL fallback keeps SVG backdrop visible if model fails
      }
    );

    return () => {
      cancelled = true;
    };
  }, [invalidate]);

  // Sync PBR material colors & atmospheric FogExp2 between Dark and Light modes
  useEffect(() => {
    const isLight = theme === 'light';
    if (scene.fog) {
      (scene.fog as { color: Color }).color.set(isLight ? '#dfe6e2' : '#090b0a');
    }

    if (modelRoot) {
      modelRoot.traverse((obj) => {
        const mesh = obj as Mesh;
        if (!mesh.isMesh || !mesh.material) return;
        const mat = mesh.material as MeshStandardMaterial;
        if (mat.name === 'Mat_Obsidian_Terrain') {
          mat.color.set(isLight ? '#8ea097' : '#0b1410');
          mat.roughness = isLight ? 0.68 : 0.56;
          mat.metalness = isLight ? 0.25 : 0.42;
        } else if (mat.name === 'Mat_Emerald_Rift') {
          mat.color.set(isLight ? '#157347' : '#2ee59d');
          mat.emissive.set(isLight ? '#198754' : '#2ee59d');
          mat.emissiveIntensity = isLight ? 1.8 : 3.6;
        } else if (mat.name === 'Mat_Containment_Alloy') {
          mat.color.set(isLight ? '#4f6359' : '#13241c');
          mat.emissive.set(isLight ? '#157347' : '#2ee59d');
          mat.emissiveIntensity = isLight ? 0.35 : 0.72;
          mat.metalness = 0.82;
          mat.roughness = 0.28;
        }
        mat.needsUpdate = true;
      });
    }

    invalidate();
  }, [theme, modelRoot, scene, invalidate]);

  // Dispose loaded GPU geometries/materials cleanly on unmount
  useEffect(() => {
    return () => {
      if (!modelRoot) return;
      modelRoot.traverse((obj) => {
        const mesh = obj as Mesh;
        if (mesh.isMesh) {
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
    };
  }, [modelRoot]);

  useEffect(() => {
    camera.lookAt(0, 0.25, -2.0);
    invalidate();
  }, [camera, invalidate]);

  // Subtle interactive mouse parallax shifting rig angle (frameloop="demand")
  useEffect(() => {
    const dom = gl.domElement;

    const onPointerMove = (e: PointerEvent) => {
      if (!active || !rigRef.current) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      rigRef.current.rotation.y = nx * 0.26;
      rigRef.current.rotation.x = ny * 0.11;
      invalidate();
    };

    const onPointerLeave = () => {
      if (!rigRef.current) return;
      rigRef.current.rotation.y = 0;
      rigRef.current.rotation.x = 0;
      invalidate();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    dom.addEventListener('pointerleave', onPointerLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [active, gl, invalidate]);

  const isLight = theme === 'light';

  return (
    <group ref={rigRef}>
      {/* Strong forged-emerald rim lighting + balanced key fill (zero shadows) */}
      <hemisphereLight
        args={[isLight ? '#eef6f1' : '#3b6b56', isLight ? '#5c7067' : '#090b0a', isLight ? 1.4 : 0.95]}
      />
      <directionalLight
        position={[0, 5.5, -6.5]}
        intensity={isLight ? 1.8 : 3.2}
        color={isLight ? '#198754' : '#2ee59d'}
      />
      <directionalLight
        position={[5.0, 4.0, 5.5]}
        intensity={isLight ? 1.6 : 1.15}
        color={isLight ? '#ffffff' : '#b8ffde'}
      />

      {modelRoot && <primitive object={modelRoot} />}
    </group>
  );
}

export default function NeonSunScene({ active, theme }: { active: boolean; theme: Theme }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="demand"
      shadows={false}
      camera={{ position: [0, 1.65, 5.8], fov: 44 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      style={{ width: '100%', height: '100%' }}
      aria-label={theme === 'light' ? 'Interactive 3D fractured landscape' : 'Interactive 3D convergence monolith scene'}
    >
      <fogExp2 attach="fog" args={[theme === 'light' ? '#dfe6e2' : '#090b0a', 0.08]} />
      <ConvergenceModelScene active={active} theme={theme} />
    </Canvas>
  );
}
