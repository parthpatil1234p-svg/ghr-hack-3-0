import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { AdditiveBlending, Color, DoubleSide, type Group, ShaderMaterial } from 'three';
import { type Theme } from '../../lib/useTheme';

const SUN_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vPosLocal;

  void main() {
    vUv = uv;
    vPosLocal = position;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewDir = -mvPosition.xyz;
    vNormalView = normalMatrix * normal;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const SUN_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vPosLocal;

  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uLowColor;
  uniform vec3 uDeepColor;
  uniform vec3 uRimColor;
  uniform float uSliceShift;

  // Deterministic planetary fracture fissures (no sun slices)
  float crackLine(vec3 p, float freq, float width) {
    float n = sin(p.x * freq + sin(p.y * freq * 0.7)) * cos(p.y * freq * 0.85 - p.z * freq * 0.55);
    return 1.0 - smoothstep(0.0, width, abs(n));
  }

  void main() {
    float h = clamp(vPosLocal.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewDir);
    float ndv = max(dot(N, V), 0.0);

    // Dark obsidian/iron planetary shell lit from beneath by the tectonic rift
    vec3 col = mix(uDeepColor, uLowColor, smoothstep(0.0, 0.55, 1.0 - h));
    col = mix(col, uMidColor, smoothstep(0.35, 0.92, ndv) * 0.28);

    // Primary vertical convergence rift + branching crustal fractures
    float mainRift = 1.0 - smoothstep(0.015, 0.068, abs(vPosLocal.x + sin(vPosLocal.y * 3.1 + uSliceShift * 5.0) * 0.14));
    float branchA = crackLine(vPosLocal + vec3(uSliceShift * 0.4, 0.0, 0.0), 3.6, 0.08);
    float branchB = crackLine(vPosLocal * 1.45 - vec3(0.0, uSliceShift * 0.3, 0.0), 4.2, 0.065);
    float fissures = clamp(mainRift * 1.15 + branchA * 0.65 + branchB * 0.42, 0.0, 1.4);

    // Faint structural latitude lattice across the dark shell
    float lat = 1.0 - smoothstep(0.0, 0.045, abs(sin((vPosLocal.y + uSliceShift * 0.3) * 16.0)));
    col += uTopColor * lat * 0.09;

    // Forged-emerald energy bleeding through planetary fault lines
    col += uTopColor * fissures * 0.95;

    // Sharp metallic Fresnel rim glow (view-space consistent)
    float fresnel = pow(1.0 - ndv, 2.3);
    float sharpRim = pow(1.0 - ndv, 5.0);
    col += uRimColor * (fresnel * 0.52 + sharpRim * 0.78);

    float edgeFade = smoothstep(0.0, 0.12, ndv);
    float alpha = clamp(0.76 * edgeFade + fissures * 0.28 + sharpRim * 0.45, 0.0, 0.95);

    if (alpha < 0.04) discard;
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const HALO_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HALO_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  uniform vec3 uInner;
  uniform vec3 uOuter;

  void main() {
    float dist = length(vUv - vec2(0.5)) * 2.0;
    float glow = pow(clamp(1.0 - dist, 0.0, 1.0), 2.5);
    float ring = smoothstep(0.014, 0.002, abs(dist - 0.63));
    float outerRing = smoothstep(0.010, 0.002, abs(dist - 0.78));
    vec3 col = mix(uOuter, uInner, pow(clamp(1.0 - dist, 0.0, 1.0), 1.35));
    col += uInner * (ring * 0.92 + outerRing * 0.45);
    float alpha = clamp(glow * 0.56 + ring * 0.36 + outerRing * 0.18, 0.0, 0.86);
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Low-poly fractured tectonic terrain with forged-emerald rift seams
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

    // Angular ridges rising toward the left/right flanks with a fractured central canyon seam
    float canyon = abs(p.x * 0.22 + sin(p.y * 0.55) * 0.35);
    float seamMask = 1.0 - smoothstep(0.04, 0.26, canyon);
    float ridgeBase = smoothstep(0.18, 1.45, canyon) * 0.92;
    float crag = (sin(p.x * 1.15) * cos(p.y * 0.85) * 0.32) + (hash21(floor(p.xy * 1.4)) * 0.24);
    float backSlope = smoothstep(-2.4, 2.2, p.y) * 0.45;

    float h = ridgeBase + crag * (0.4 + 0.6 * smoothstep(0.12, 0.85, canyon)) + backSlope - seamMask * 0.42;
    p.z += h;

    // Diagonal tectonic fracture line across the terrain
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
    // Crisp faceted low-poly normal via screen-space derivatives (core in GLSL ES 3.00)
    vec3 fdx = dFdx(vViewPos);
    vec3 fdy = dFdy(vViewPos);
    vec3 N = normalize(cross(fdx, fdy));
    vec3 V = normalize(vViewPos);

    // Directional grazing rim light from the containment sun behind the ridge
    vec3 keyDir = normalize(vec3(0.0, 0.55, -1.0));
    float diff = max(dot(N, normalize(vec3(0.25, 0.8, 0.6))), 0.0);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.4) * max(dot(N, keyDir) * 0.5 + 0.5, 0.0);

    vec3 col = mix(uRockDark, uRockRidge, vElev * 0.65 + diff * 0.35);

    // Sharp forged-emerald energy glowing inside tectonic fault lines
    float seamPulse = 0.82 + 0.18 * sin(uShift * 8.0 + vTerrainUv.y * 10.0);
    float riftEdge = smoothstep(0.32, 0.88, vRift) * seamPulse;
    col += uRiftGlow * (riftEdge * 1.15 + rim * 0.42);

    // Subtle distance edge fade so terrain dissolves cleanly into the horizon sky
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
 * Custom GLSL "Fractured Convergence" hero scene:
 * 1) Dual-ring atmospheric containment halo
 * 2) Sliced emerald containment sun sphere
 * 3) Low-poly fractured tectonic horizon terrain with glowing fault-line seams
 * Total: 3 draw calls, zero shadows, frameloop="demand", dpr={[1, 1.5]}.
 */
function FracturedHorizonScene({ active, theme }: { active: boolean; theme: Theme }) {
  const groupRef = useRef<Group>(null);
  const dragging = useRef(false);
  const lastX = useRef(0);
  const { invalidate, gl, scene } = useThree();

  const sunMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: SUN_VERTEX,
        fragmentShader: SUN_FRAGMENT,
        transparent: true,
        uniforms: {
          uTopColor: { value: new Color('#b8ffde') },
          uMidColor: { value: new Color('#2ee59d') },
          uLowColor: { value: new Color('#1f8a5b') },
          uDeepColor: { value: new Color('#0b1f17') },
          uRimColor: { value: new Color('#6ee7b7') },
          uSliceShift: { value: 0.0 },
        },
      }),
    []
  );

  const haloMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: HALO_VERTEX,
        fragmentShader: HALO_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: {
          uInner: { value: new Color('#27b97a') },
          uOuter: { value: new Color('#0d3b29') },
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
          uRockDark: { value: new Color('#080d0b') },
          uRockRidge: { value: new Color('#182620') },
          uRiftGlow: { value: new Color('#2ee59d') },
          uShift: { value: 0.0 },
        },
      }),
    []
  );

  // Sync palette + atmospheric FogExp2 between Obsidian Emerald (dark) and Brushed Ash (light)
  useEffect(() => {
    if (theme === 'light') {
      sunMaterial.uniforms.uTopColor.value.set('#d1fae5');
      sunMaterial.uniforms.uMidColor.value.set('#34d399');
      sunMaterial.uniforms.uLowColor.value.set('#157347');
      sunMaterial.uniforms.uDeepColor.value.set('#0f3d2e');
      sunMaterial.uniforms.uRimColor.value.set('#a7f3d0');
      haloMaterial.uniforms.uInner.value.set('#34d399');
      haloMaterial.uniforms.uOuter.value.set('#157347');
      terrainMaterial.uniforms.uRockDark.value.set('#b4c2bb');
      terrainMaterial.uniforms.uRockRidge.value.set('#7a8c84');
      terrainMaterial.uniforms.uRiftGlow.value.set('#157347');
      if (scene.fog) {
        (scene.fog as { color: Color }).color.set('#dfe6e2');
      }
    } else {
      sunMaterial.uniforms.uTopColor.value.set('#b8ffde');
      sunMaterial.uniforms.uMidColor.value.set('#2ee59d');
      sunMaterial.uniforms.uLowColor.value.set('#1f8a5b');
      sunMaterial.uniforms.uDeepColor.value.set('#0b1f17');
      sunMaterial.uniforms.uRimColor.value.set('#6ee7b7');
      haloMaterial.uniforms.uInner.value.set('#27b97a');
      haloMaterial.uniforms.uOuter.value.set('#0d3b29');
      terrainMaterial.uniforms.uRockDark.value.set('#070b09');
      terrainMaterial.uniforms.uRockRidge.value.set('#17251f');
      terrainMaterial.uniforms.uRiftGlow.value.set('#2ee59d');
      if (scene.fog) {
        (scene.fog as { color: Color }).color.set('#090b0a');
      }
    }
    invalidate();
  }, [theme, sunMaterial, haloMaterial, terrainMaterial, scene, invalidate]);

  useEffect(() => {
    return () => {
      sunMaterial.dispose();
      haloMaterial.dispose();
      terrainMaterial.dispose();
    };
  }, [sunMaterial, haloMaterial, terrainMaterial]);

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
      sunMaterial.uniforms.uSliceShift.value = -ny * 0.045;
      terrainMaterial.uniforms.uShift.value = -ny * 0.45;
      if (dragging.current && groupRef.current) {
        const dx = e.clientX - lastX.current;
        lastX.current = e.clientX;
        groupRef.current.rotation.y += dx * 0.005;
      }
      invalidate();
    };

    const onPointerUp = () => {
      dragging.current = false;
    };

    const onPointerLeave = () => {
      dragging.current = false;
      sunMaterial.uniforms.uSliceShift.value = 0;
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
  }, [active, gl, invalidate, sunMaterial, terrainMaterial]);

  useEffect(() => {
    invalidate();
  }, [invalidate]);

  return (
    <group ref={groupRef}>
      {/* Draw call 1: Dual-ring atmospheric containment halo */}
      <mesh position={[0, 0.28, -0.9]} material={haloMaterial}>
        <planeGeometry args={[5.4, 5.4]} />
      </mesh>

      {/* Draw call 2: Sliced forged-emerald containment sun disc */}
      <mesh position={[0, 0.28, 0]} material={sunMaterial}>
        <sphereGeometry args={[1.32, 64, 64]} />
      </mesh>

      {/* Draw call 3: Low-poly fractured tectonic horizon terrain */}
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
      camera={{ position: [0, 0.1, 5.1], fov: 42 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      style={{ width: '100%', height: '100%', cursor: 'grab' }}
      aria-label={theme === 'light' ? 'Interactive fractured horizon shader' : 'Interactive convergence horizon shader'}
    >
      <fogExp2 attach="fog" args={[theme === 'light' ? '#dfe6e2' : '#090b0a', 0.12]} />
      <FracturedHorizonScene active={active} theme={theme} />
    </Canvas>
  );
}
