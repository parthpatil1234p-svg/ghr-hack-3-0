import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { Group } from 'three';

/**
 * Single low-poly coastal sunset sculpture: 3 meshes total (<< 50 draw calls),
 * zero shadows, 2 lightweight lights, frameloop="demand" (renders only on
 * drag/pointer interaction — never drains mobile battery at 60 fps idle).
 */
function SunsetSculpture({ active }: { active: boolean }) {
  const groupRef = useRef<Group>(null);
  const dragging = useRef(false);
  const lastX = useRef(0);
  const { invalidate, gl } = useThree();

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (!active) return;
      dragging.current = true;
      lastX.current = e.clientX;
      dom.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!active || !dragging.current || !groupRef.current) return;
      const dx = e.clientX - lastX.current;
      lastX.current = e.clientX;
      groupRef.current.rotation.y += dx * 0.008;
      groupRef.current.rotation.x = Math.max(-0.5, Math.min(0.5, groupRef.current.rotation.x + dx * 0.0015));
      invalidate();
    };

    const onPointerUp = () => {
      dragging.current = false;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);
    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
    };
  }, [active, gl, invalidate]);

  useEffect(() => {
    invalidate();
  }, [invalidate]);

  return (
    <group ref={groupRef} rotation={[0.24, -0.35, 0.08]}>
      {/* Low-poly warm amber sunset core (1 draw call) */}
      <mesh>
        <icosahedronGeometry args={[1.18, 1]} />
        <meshStandardMaterial
          color="#ff9944"
          emissive="#ff4d8d"
          emissiveIntensity={0.42}
          roughness={0.42}
          metalness={0.18}
          flatShading
        />
      </mesh>

      {/* Outer tilted coral orbit ring (1 draw call) */}
      <mesh rotation={[1.28, 0.18, 0]}>
        <torusGeometry args={[1.68, 0.045, 10, 48]} />
        <meshStandardMaterial
          color="#ff5e7e"
          emissive="#ff5e7e"
          emissiveIntensity={0.55}
          roughness={0.3}
          metalness={0.4}
        />
      </mesh>

      {/* Secondary aqua horizon ring (1 draw call) */}
      <mesh rotation={[1.42, -0.22, 0.1]}>
        <torusGeometry args={[1.95, 0.028, 8, 48]} />
        <meshStandardMaterial
          color="#28e0d8"
          emissive="#28e0d8"
          emissiveIntensity={0.5}
          roughness={0.25}
          metalness={0.5}
        />
      </mesh>
    </group>
  );
}

export default function NeonSunScene({ active }: { active: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="demand"
      shadows={false}
      camera={{ position: [0, 0, 5.2], fov: 42 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      style={{ width: '100%', height: '100%', cursor: 'grab' }}
      aria-label="Interactive low-poly coastal sunset object"
    >
      <ambientLight intensity={0.8} color="#ffd8bd" />
      <directionalLight position={[4, 3, 5]} intensity={1.35} color="#fff0c8" />
      <SunsetSculpture active={active} />
    </Canvas>
  );
}
