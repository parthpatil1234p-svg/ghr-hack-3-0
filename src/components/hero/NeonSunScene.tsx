import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Color, DoubleSide, type Group, ShaderMaterial } from 'three';
import { type Theme } from '../../lib/useTheme';

// Faceted 3D displaced tectonic terrain with forged-emerald wireframe & rift cracks
const TERRAIN_VERTEX = /* glsl */ `
  varying vec3 vViewPos;
  varying vec2 vTerrainUv;
  varying float vElev;
  varying float vRift;

  uniform float uShift;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vTerrainUv = uv;
    vec3 p = position;

    // Dramatic flanking jagged mountains with a bright central canyon fault seam
    float canyon = abs(p.x * 0.16 + sin(p.y * 0.45 + uShift * 0.4) * 0.30);
    float seamMask = 1.0 - smoothstep(0.03, 0.24, canyon);
    float ridge = smoothstep(0.18, 1.35, canyon) * 1.95;
    float crag = sin(p.x * 0.95) * cos(p.y * 0.72) * 0.55 + hash21(floor(p.xy * 0.9)) * 0.35;
    float slope = smoothstep(-4.0, 4.0, p.y) * 0.75;

    float h = ridge + crag * smoothstep(0.12, 0.85, canyon) + slope - seamMask * 0.55;
    p.z += h;

    // Secondary diagonal tectonic fracture crack
    float diag = abs((p.x * 0.14) - (p.y * 0.22) + sin(p.x * 0.45) * 0.22);
    float diagCrack = 1.0 - smoothstep(0.02, 0.10, diag);

    vElev = clamp(h * 0.42, 0.0, 1.0);
    vRift = max(seamMask, diagCrack * 0.82);

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const TERRAIN_FRAGMENT = /* glsl */ `
  varying vec3 vViewPos;
  varying vec2 vTerrainUv;
  varying float vElev;
  varying float vRift;

  uniform vec3 uRockDark;
  uniform vec3 uRockRidge;
  uniform vec3 uRiftGlow;
  uniform vec3 uWireColor;

  void main() {
    // Crisp faceted low-poly normals
    vec3 N = normalize(cross(dFdx(vViewPos), dFdy(vViewPos)));
    vec3 V = normalize(vViewPos);

    float diff = max(dot(N, normalize(vec3(0.15, 0.75, 0.65))), 0.0);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.1);

    // Subtle glowing wireframe topology grid etched across terrain facets
    float gx = smoothstep(0.92, 0.985, abs(sin(vTerrainUv.x * 110.0)));
    float gy = smoothstep(0.92, 0.985, abs(sin(vTerrainUv.y * 70.0)));
    float wire = max(gx, gy);

    vec3 col = mix(uRockDark, uRockRidge, vElev * 0.65 + diff * 0.45);
    col += uWireColor * wire * 0.28;

    // Bright forged-emerald glowing rift fault cracks
    float riftCore = smoothstep(0.32, 0.90, vRift);
    col += uRiftGlow * (riftCore * 1.45 + rim * 0.52);

    float edgeX = smoothstep(0.0, 0.14, vTerrainUv.x) * smoothstep(1.0, 0.86, vTerrainUv.x);
    float edgeY = smoothstep(0.0, 0.16, vTerrainUv.y) * smoothstep(1.0, 0.76, vTerrainUv.y);
    float alpha = clamp(edgeX * edgeY * 0.98, 0.0, 0.98);

    if (alpha < 0.03) discard;
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Metallic rim-lit containment ring shader
const RING_VERTEX = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = -mvPos.xyz;
    vNormalView = normalMatrix * normal;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const RING_FRAGMENT = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec2 vUv;

  uniform vec3 uBase;
  uniform vec3 uGlow;

  void main() {
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewDir);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 1.8);
    float seg = smoothstep(0.25, 0.75, abs(sin(vUv.x * 24.0)));
    vec3 col = mix(uBase, uGlow, fresnel * 0.82 + seg * 0.25);
    gl_FragColor = vec4(col, 0.88);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Unmistakably 3D Fractured Convergence Hero Scene:
 * 1) Full-width displaced low-poly tectonic terrain with wireframe + bright rift cracks
 * 2) Outer tilted 3D containment ring (metallic emerald rim)
 * 3) Counter-tilted inner 3D containment ring
 * 4) Hovering faceted obsidian/emerald monolith shard at center convergence
 * Total: 4 draw calls, zero shadows, frameloop="demand", dpr={[1, 1.5]}.
 */
function FracturedWorld3D({ active, theme }: { active: boolean; theme: Theme }) {
  const rigRef = useRef<Group>(null);
  const { invalidate, gl, scene, camera } = useThree();

  const terrainMat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: TERRAIN_VERTEX,
        fragmentShader: TERRAIN_FRAGMENT,
        transparent: true,
        side: DoubleSide,
        uniforms: {
          uRockDark: { value: new Color('#09110d') },
          uRockRidge: { value: new Color('#1d3328') },
          uRiftGlow: { value: new Color('#2ee59d') },
          uWireColor: { value: new Color('#2ee59d') },
          uShift: { value: 0.0 },
        },
      }),
    []
  );

  const ringMat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: RING_VERTEX,
        fragmentShader: RING_FRAGMENT,
        transparent: true,
        uniforms: {
          uBase: { value: new Color('#10231b') },
          uGlow: { value: new Color('#2ee59d') },
        },
      }),
    []
  );

  const shardMat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: RING_VERTEX,
        fragmentShader: RING_FRAGMENT,
        transparent: true,
        uniforms: {
          uBase: { value: new Color('#0b1611') },
          uGlow: { value: new Color('#6ee7b7') },
        },
      }),
    []
  );

  useEffect(() => {
    const isLight = theme === 'light';
    terrainMat.uniforms.uRockDark.value.set(isLight ? '#b4c4bc' : '#09110d');
    terrainMat.uniforms.uRockRidge.value.set(isLight ? '#72877d' : '#1d3328');
    terrainMat.uniforms.uRiftGlow.value.set(isLight ? '#157347' : '#2ee59d');
    terrainMat.uniforms.uWireColor.value.set(isLight ? '#157347' : '#2ee59d');
    ringMat.uniforms.uBase.value.set(isLight ? '#657a70' : '#10231b');
    ringMat.uniforms.uGlow.value.set(isLight ? '#157347' : '#2ee59d');
    shardMat.uniforms.uBase.value.set(isLight ? '#4f6359' : '#0b1611');
    shardMat.uniforms.uGlow.value.set(isLight ? '#198754' : '#6ee7b7');
    if (scene.fog) {
      (scene.fog as { color: Color }).color.set(isLight ? '#dfe6e2' : '#090b0a');
    }
    invalidate();
  }, [theme, terrainMat, ringMat, shardMat, scene, invalidate]);

  useEffect(() => {
    return () => {
      terrainMat.dispose();
      ringMat.dispose();
      shardMat.dispose();
    };
  }, [terrainMat, ringMat, shardMat]);

  useEffect(() => {
    camera.lookAt(0, -0.3, 0);
    invalidate();
  }, [camera, invalidate]);

  // Subtle interactive mouse parallax shifting camera angle (frameloop="demand")
  useEffect(() => {
    const dom = gl.domElement;

    const onPointerMove = (e: PointerEvent) => {
      if (!active || !rigRef.current) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      rigRef.current.rotation.y = nx * 0.24;
      rigRef.current.rotation.x = ny * 0.12;
      terrainMat.uniforms.uShift.value = nx * 0.5;
      invalidate();
    };

    const onPointerLeave = () => {
      if (!rigRef.current) return;
      rigRef.current.rotation.y = 0;
      rigRef.current.rotation.x = 0;
      terrainMat.uniforms.uShift.value = 0;
      invalidate();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    dom.addEventListener('pointerleave', onPointerLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [active, gl, invalidate, terrainMat]);

  return (
    <group ref={rigRef}>
      {/* Draw call 1: Full-width displaced low-poly tectonic landscape */}
      <mesh position={[0, -1.65, -0.8]} rotation={[-Math.PI / 2 + 0.18, 0, 0]} material={terrainMat}>
        <planeGeometry args={[18, 10, 48, 24]} />
      </mesh>

      {/* Draw call 2: Outer tilted 3D containment ring */}
      <mesh position={[0, 0.55, -2.4]} rotation={[Math.PI * 0.41, -0.22, 0.18]} material={ringMat}>
        <torusGeometry args={[2.9, 0.055, 14, 96]} />
      </mesh>

      {/* Draw call 3: Counter-tilted inner 3D containment ring */}
      <mesh position={[0, 0.55, -2.4]} rotation={[Math.PI * 0.36, 0.32, -0.24]} material={ringMat}>
        <torusGeometry args={[2.2, 0.04, 12, 80]} />
      </mesh>

      {/* Draw call 4: Hovering angular fractured monolith shard */}
      <mesh position={[0, 0.65, -2.5]} rotation={[0.45, 0.6, 0.2]} scale={[0.72, 1.35, 0.72]} material={shardMat}>
        <octahedronGeometry args={[0.92, 0]} />
      </mesh>
    </group>
  );
}

export default function NeonSunScene({ active, theme }: { active: boolean; theme: Theme }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="demand"
      shadows={false}
      camera={{ position: [0, 1.35, 6.2], fov: 46 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      style={{ width: '100%', height: '100%' }}
      aria-label={theme === 'light' ? 'Interactive 3D fractured terrain' : 'Interactive 3D convergence landscape'}
    >
      <fogExp2 attach="fog" args={[theme === 'light' ? '#dfe6e2' : '#090b0a', 0.085]} />
      <FracturedWorld3D active={active} theme={theme} />
    </Canvas>
  );
}
