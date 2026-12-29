import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Color, DoubleSide, type Group, ShaderMaterial } from 'three';
import { type Theme } from '../../lib/useTheme';

// Opposing colliding horizon plate shader (zero sun/orb motif)
const RIFT_PLATE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vViewPos;
  varying float vCrack;

  uniform float uSide;
  uniform float uShift;

  void main() {
    vUv = uv;
    vec3 p = position;

    // Jagged inner rift edge along the colliding seam
    float edgeMask = uSide < 0.0
      ? smoothstep(0.62, 1.0, uv.x)
      : smoothstep(0.38, 0.0, uv.x);

    float jag = sin(uv.y * 14.0 + uShift * 3.0) * 0.22 + cos(uv.y * 29.0) * 0.09;
    p.x += jag * edgeMask * (uSide < 0.0 ? 1.0 : -1.0);
    p.z += (1.0 - edgeMask) * sin(uv.x * 5.0 + uv.y * 4.0) * 0.16;

    vCrack = edgeMask;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const RIFT_PLATE_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vViewPos;
  varying float vCrack;

  uniform vec3 uPlateDark;
  uniform vec3 uPlateEdge;
  uniform vec3 uRiftGlow;
  uniform float uShift;

  void main() {
    vec3 N = normalize(cross(dFdx(vViewPos), dFdy(vViewPos)));
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);

    // Architectural lattice grid etched into each colliding plate
    float gx = smoothstep(0.95, 0.99, abs(sin(vUv.x * 26.0)));
    float gy = smoothstep(0.95, 0.99, abs(sin(vUv.y * 26.0)));
    float grid = max(gx, gy) * 0.18;

    vec3 col = mix(uPlateDark, uPlateEdge, vUv.y * 0.35 + fresnel * 0.45);
    col += uRiftGlow * grid * 0.5;

    // Sharp forged-emerald seam burning along the colliding inner edge
    float seam = pow(clamp(vCrack, 0.0, 1.0), 2.6);
    float pulse = 0.85 + 0.15 * sin(uShift * 7.0 + vUv.y * 12.0);
    col += uRiftGlow * seam * 1.35 * pulse;

    float fadeOut = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
    float alpha = clamp((0.68 * fadeOut + seam * 0.55), 0.0, 0.94);

    if (alpha < 0.03) discard;
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Low-poly fractured tectonic terrain beneath the colliding rift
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

    float canyon = abs(p.x * 0.22 + sin(p.y * 0.55) * 0.35);
    float seamMask = 1.0 - smoothstep(0.04, 0.26, canyon);
    float ridgeBase = smoothstep(0.18, 1.45, canyon) * 0.92;
    float crag = (sin(p.x * 1.15) * cos(p.y * 0.85) * 0.32) + (hash21(floor(p.xy * 1.4)) * 0.24);
    float backSlope = smoothstep(-2.4, 2.2, p.y) * 0.45;

    float h = ridgeBase + crag * (0.4 + 0.6 * smoothstep(0.12, 0.85, canyon)) + backSlope - seamMask * 0.42;
    p.z += h;

    float diag = abs((p.x * 0.18) - (p.y * 0.24) + sin(p.x * 0.6 + uShift * 2.5) * 0.18);
    float diagSeam = 1.0 - smoothstep(0.02, 0.11, diag);

    vElev = clamp(h * 0.65, 0.0, 1.0);
    vRift = max(seamMask * 0.95, diagSeam * 0.85);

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
  uniform float uShift;

  void main() {
    vec3 fdx = dFdx(vViewPos);
    vec3 fdy = dFdy(vViewPos);
    vec3 N = normalize(cross(fdx, fdy));
    vec3 V = normalize(vViewPos);

    vec3 keyDir = normalize(vec3(0.0, 0.55, -1.0));
    float diff = max(dot(N, normalize(vec3(0.25, 0.8, 0.6))), 0.0);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.4) * max(dot(N, keyDir) * 0.5 + 0.5, 0.0);

    vec3 col = mix(uRockDark, uRockRidge, vElev * 0.65 + diff * 0.35);

    float seamPulse = 0.82 + 0.18 * sin(uShift * 8.0 + vTerrainUv.y * 10.0);
    float riftEdge = smoothstep(0.32, 0.88, vRift) * seamPulse;
    col += uRiftGlow * (riftEdge * 1.15 + rim * 0.42);

    float edgeX = smoothstep(0.0, 0.18, vTerrainUv.x) * smoothstep(1.0, 0.82, vTerrainUv.x);
    float edgeY = smoothstep(0.0, 0.22, vTerrainUv.y) * smoothstep(1.0, 0.72, vTerrainUv.y);
    float alpha = clamp(edgeX * edgeY * 0.94, 0.0, 0.94);

    if (alpha < 0.03) discard;
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Colliding Horizons 3D Scene (zero sun/orb motif):
 * 1) Left fractured tectonic rift plate
 * 2) Right opposing rift plate separated by a glowing emerald seam
 * 3) Low-poly displaced horizon floor with glowing fault-line seams
 * Total: 3 draw calls, zero shadows, frameloop="demand", dpr={[1, 1.5]}.
 */
function CollidingHorizonsScene({ active, theme }: { active: boolean; theme: Theme }) {
  const groupRef = useRef<Group>(null);
  const dragging = useRef(false);
  const lastX = useRef(0);
  const { invalidate, gl, scene } = useThree();

  const leftPlateMat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: RIFT_PLATE_VERTEX,
        fragmentShader: RIFT_PLATE_FRAGMENT,
        transparent: true,
        side: DoubleSide,
        uniforms: {
          uSide: { value: -1.0 },
          uPlateDark: { value: new Color('#080d0b') },
          uPlateEdge: { value: new Color('#14241d') },
          uRiftGlow: { value: new Color('#2ee59d') },
          uShift: { value: 0.0 },
        },
      }),
    []
  );

  const rightPlateMat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: RIFT_PLATE_VERTEX,
        fragmentShader: RIFT_PLATE_FRAGMENT,
        transparent: true,
        side: DoubleSide,
        uniforms: {
          uSide: { value: 1.0 },
          uPlateDark: { value: new Color('#080d0b') },
          uPlateEdge: { value: new Color('#14241d') },
          uRiftGlow: { value: new Color('#2ee59d') },
          uShift: { value: 0.0 },
        },
      }),
    []
  );

  const terrainMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: TERRAIN_VERTEX,
        fragmentShader: TERRAIN_FRAGMENT,
        transparent: true,
        side: DoubleSide,
        uniforms: {
          uRockDark: { value: new Color('#070b09') },
          uRockRidge: { value: new Color('#17251f') },
          uRiftGlow: { value: new Color('#2ee59d') },
          uShift: { value: 0.0 },
        },
      }),
    []
  );

  useEffect(() => {
    const isLight = theme === 'light';
    for (const mat of [leftPlateMat, rightPlateMat]) {
      mat.uniforms.uPlateDark.value.set(isLight ? '#b7c6be' : '#080d0b');
      mat.uniforms.uPlateEdge.value.set(isLight ? '#7f9389' : '#14241d');
      mat.uniforms.uRiftGlow.value.set(isLight ? '#157347' : '#2ee59d');
    }
    terrainMaterial.uniforms.uRockDark.value.set(isLight ? '#b4c2bb' : '#070b09');
    terrainMaterial.uniforms.uRockRidge.value.set(isLight ? '#7a8c84' : '#17251f');
    terrainMaterial.uniforms.uRiftGlow.value.set(isLight ? '#157347' : '#2ee59d');
    if (scene.fog) {
      (scene.fog as { color: Color }).color.set(isLight ? '#dfe6e2' : '#090b0a');
    }
    invalidate();
  }, [theme, leftPlateMat, rightPlateMat, terrainMaterial, scene, invalidate]);

  useEffect(() => {
    return () => {
      leftPlateMat.dispose();
      rightPlateMat.dispose();
      terrainMaterial.dispose();
    };
  }, [leftPlateMat, rightPlateMat, terrainMaterial]);

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (!active) return;
      dragging.current = true;
      lastX.current = e.clientX;
      dom.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!active) return;
      const rect = dom.getBoundingClientRect();
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      leftPlateMat.uniforms.uShift.value = -ny * 0.4;
      rightPlateMat.uniforms.uShift.value = ny * 0.4;
      terrainMaterial.uniforms.uShift.value = -ny * 0.45;
      if (dragging.current && groupRef.current) {
        const dx = e.clientX - lastX.current;
        lastX.current = e.clientX;
        groupRef.current.rotation.y += dx * 0.004;
      }
      invalidate();
    };

    const onPointerUp = () => {
      dragging.current = false;
    };

    const onPointerLeave = () => {
      dragging.current = false;
      leftPlateMat.uniforms.uShift.value = 0;
      rightPlateMat.uniforms.uShift.value = 0;
      terrainMaterial.uniforms.uShift.value = 0;
      invalidate();
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('pointerleave', onPointerLeave);
    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [active, gl, invalidate, leftPlateMat, rightPlateMat, terrainMaterial]);

  useEffect(() => {
    invalidate();
  }, [invalidate]);

  return (
    <group ref={groupRef}>
      {/* Draw call 1: Left colliding horizon plate */}
      <mesh position={[-1.45, 0.52, -0.55]} rotation={[0.08, 0.36, -0.14]} material={leftPlateMat}>
        <planeGeometry args={[2.35, 3.2, 16, 20]} />
      </mesh>

      {/* Draw call 2: Right opposing horizon plate */}
      <mesh position={[1.45, 0.52, -0.55]} rotation={[0.08, -0.36, 0.14]} material={rightPlateMat}>
        <planeGeometry args={[2.35, 3.2, 16, 20]} />
      </mesh>

      {/* Draw call 3: Low-poly fractured tectonic floor */}
      <mesh position={[0, -1.35, -0.4]} rotation={[-Math.PI / 2 + 0.14, 0, 0]} material={terrainMaterial}>
        <planeGeometry args={[10.5, 5.8, 36, 18]} />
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
      camera={{ position: [0, 0.1, 5.2], fov: 42 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      style={{ width: '100%', height: '100%', cursor: 'grab' }}
      aria-label={theme === 'light' ? 'Interactive colliding horizons' : 'Interactive convergence rift scene'}
    >
      <fogExp2 attach="fog" args={[theme === 'light' ? '#dfe6e2' : '#090b0a', 0.12]} />
      <CollidingHorizonsScene active={active} theme={theme} />
    </Canvas>
  );
}
