import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { AdditiveBlending, Color, type Group, ShaderMaterial } from 'three';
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

  void main() {
    // Vertical gradient normalized across sphere height (-1..1 -> 0..1)
    float h = clamp(vPosLocal.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewDir);
    float ndv = max(dot(N, V), 0.0);

    vec3 col = mix(uDeepColor, uLowColor, smoothstep(0.0, 0.34, h));
    col = mix(col, uMidColor, smoothstep(0.32, 0.68, h));
    col = mix(col, uTopColor, smoothstep(0.65, 1.0, h));

    // Machined micro-scanlines + forged energy contour sheen
    float scan = 0.90 + 0.10 * sin((vPosLocal.y + uSliceShift * 0.8) * 96.0);
    float corePulse = smoothstep(0.55, 0.96, sin((vPosLocal.x * 2.4 - vPosLocal.y * 1.6) + uSliceShift * 6.0));
    col *= scan;
    col += uRimColor * corePulse * 0.14;

    // Sharp metallic Fresnel rim glow (containment-field edge, consistent view space)
    float fresnel = pow(1.0 - ndv, 2.2);
    float sharpRim = pow(1.0 - ndv, 4.8);
    col += uRimColor * (fresnel * 0.50 + sharpRim * 0.72);

    // Precision-cut horizon aperture slices on lower half
    float yShift = h + uSliceShift;
    float s1 = smoothstep(0.008, 0.017, abs(yShift - 0.42));
    float s2 = smoothstep(0.012, 0.023, abs(yShift - 0.34));
    float s3 = smoothstep(0.018, 0.031, abs(yShift - 0.25));
    float s4 = smoothstep(0.025, 0.041, abs(yShift - 0.14));
    float bandAlpha = min(min(s1, s2), min(s3, s4));

    // Smooth edge feathering so sphere blends into twilight sky
    float edgeFade = smoothstep(0.0, 0.14, ndv);
    float alpha = bandAlpha * (0.86 + 0.14 * edgeFade);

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
    // Razor-thin orbital containment ring etched into the halo plane (0 extra draw calls)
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

/**
 * Custom GLSL sunset sun shader + soft additive corona plane.
 * Only 2 draw calls total, zero shadows, frameloop="demand".
 * Subtle interactive sheen shifts smoothly when dragged or hovered.
 */
function CoastalSunShader({ active, theme }: { active: boolean; theme: Theme }) {
  const groupRef = useRef<Group>(null);
  const dragging = useRef(false);
  const lastX = useRef(0);
  const { invalidate, gl } = useThree();

  const sunMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: SUN_VERTEX,
        fragmentShader: SUN_FRAGMENT,
        transparent: true,
        uniforms: {
          uTopColor: { value: new Color('#fff3b0') },
          uMidColor: { value: new Color('#ff9e3d') },
          uLowColor: { value: new Color('#ff477e') },
          uDeepColor: { value: new Color('#b51773') },
          uRimColor: { value: new Color('#ffd97d') },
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
          uInner: { value: new Color('#ff8552') },
          uOuter: { value: new Color('#d62872') },
        },
      }),
    []
  );

  // Sync GLSL palette between Obsidian Emerald (dark) and Brushed Ash (light)
  useEffect(() => {
    if (theme === 'light') {
      sunMaterial.uniforms.uTopColor.value.set('#d1fae5');
      sunMaterial.uniforms.uMidColor.value.set('#34d399');
      sunMaterial.uniforms.uLowColor.value.set('#157347');
      sunMaterial.uniforms.uDeepColor.value.set('#0f3d2e');
      sunMaterial.uniforms.uRimColor.value.set('#a7f3d0');
      haloMaterial.uniforms.uInner.value.set('#34d399');
      haloMaterial.uniforms.uOuter.value.set('#157347');
    } else {
      sunMaterial.uniforms.uTopColor.value.set('#b8ffde');
      sunMaterial.uniforms.uMidColor.value.set('#2ee59d');
      sunMaterial.uniforms.uLowColor.value.set('#1f8a5b');
      sunMaterial.uniforms.uDeepColor.value.set('#0b1f17');
      sunMaterial.uniforms.uRimColor.value.set('#6ee7b7');
      haloMaterial.uniforms.uInner.value.set('#27b97a');
      haloMaterial.uniforms.uOuter.value.set('#0d3b29');
    }
    invalidate();
  }, [theme, sunMaterial, haloMaterial, invalidate]);

  useEffect(() => {
    return () => {
      sunMaterial.dispose();
      haloMaterial.dispose();
    };
  }, [sunMaterial, haloMaterial]);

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
      if (dragging.current && groupRef.current) {
        const dx = e.clientX - lastX.current;
        lastX.current = e.clientX;
        groupRef.current.rotation.y += dx * 0.006;
      }
      invalidate();
    };

    const onPointerUp = () => {
      dragging.current = false;
    };

    const onPointerLeave = () => {
      dragging.current = false;
      sunMaterial.uniforms.uSliceShift.value = 0;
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
  }, [active, gl, invalidate, sunMaterial]);

  useEffect(() => {
    invalidate();
  }, [invalidate]);

  return (
    <group ref={groupRef}>
      {/* Soft additive outer atmospheric corona */}
      <mesh position={[0, 0, -0.8]} material={haloMaterial}>
        <planeGeometry args={[5.4, 5.4]} />
      </mesh>

      {/* Smooth GLSL sliced coastal sun disc */}
      <mesh material={sunMaterial}>
        <sphereGeometry args={[1.38, 64, 64]} />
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
      camera={{ position: [0, 0, 4.9], fov: 42 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      style={{ width: '100%', height: '100%', cursor: 'grab' }}
      aria-label={theme === 'light' ? 'Interactive warm ash sun shader' : 'Interactive last light sun shader'}
    >
      <CoastalSunShader active={active} theme={theme} />
    </Canvas>
  );
}
