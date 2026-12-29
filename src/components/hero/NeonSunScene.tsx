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
        root.position.set(0, -0.55, -1.0);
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
          mat.color.set(isLight ? '#8ea097' : '#0d1712');
          mat.roughness = isLight ? 0.65 : 0.50;
          mat.metalness = isLight ? 0.28 : 0.48;
        } else if (mat.name === 'Mat_Emerald_Rift') {
          mat.color.set(isLight ? '#157347' : '#2ee59d');
          mat.emissive.set(isLight ? '#198754' : '#2ee59d');
          mat.emissiveIntensity = isLight ? 1.5 : 3.2;
        } else if (mat.name === 'Mat_Containment_Alloy') {
          mat.color.set(isLight ? '#4a5e55' : '#1a2d24');
          mat.emissive.set(isLight ? '#157347' : '#2ee59d');
          mat.emissiveIntensity = isLight ? 0.06 : 0.14;
          mat.metalness = 0.88;
          mat.roughness = 0.26;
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
      {/* Dramatic 3-point faceted rim lighting (zero shadows) */}
      <hemisphereLight
        args={[isLight ? '#eef6f1' : '#325a48', isLight ? '#5c7067' : '#050706', isLight ? 1.25 : 0.72]}
      />
      <directionalLight
        position={[0, 4.5, -7.5]}
        intensity={isLight ? 2.1 : 4.2}
        color={isLight ? '#198754' : '#2ee59d'}
      />
      <directionalLight
        position={[7.5, 3.8, 4.2]}
        intensity={isLight ? 1.9 : 2.1}
        color={isLight ? '#ffffff' : '#d2ffeb'}
      />
      <directionalLight
        position={[-6.5, 1.8, 3.0]}
        intensity={isLight ? 0.7 : 0.85}
        color={isLight ? '#b4c4bc' : '#1f8a5b'}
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
      camera={{ position: [0, 1.95, 8.6], fov: 42 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      style={{ width: '100%', height: '100%' }}
      aria-label={theme === 'light' ? 'Interactive 3D fractured landscape' : 'Interactive 3D convergence monolith scene'}
    >
      <fogExp2 attach="fog" args={[theme === 'light' ? '#dfe6e2' : '#090b0a', 0.055]} />
      <ConvergenceModelScene active={active} theme={theme} />
    </Canvas>
  );
}
