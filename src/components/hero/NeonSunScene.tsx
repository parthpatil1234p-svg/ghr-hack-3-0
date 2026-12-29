import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { AdditiveBlending, Color, type Group, ShaderMaterial } from 'three';
import { type Theme } from '../../lib/useTheme';

const SUN_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vPosLocal;

  void main() {
    vUv = uv;
    vPosLocal = position;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SUN_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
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

    vec3 col = mix(uDeepColor, uLowColor, smoothstep(0.0, 0.34, h));
    col = mix(col, uMidColor, smoothstep(0.32, 0.68, h));
    col = mix(col, uTopColor, smoothstep(0.65, 1.0, h));

    // Soft atmospheric Fresnel rim glow
    float fresnel = pow(1.0 - max(dot(normalize(vNormalView), vec3(0.0, 0.0, 1.0)), 0.0), 2.4);
    col += uRimColor * fresnel * 0.55;

    // Subtle crisp feathered horizon slices on lower half
    float bandAlpha = 1.0;
    float yShift = h + uSliceShift;
    float s1 = smoothstep(0.008, 0.018, abs(yShift - 0.42));
    float s2 = smoothstep(0.012, 0.024, abs(yShift - 0.34));
    float s3 = smoothstep(0.018, 0.032, abs(yShift - 0.25));
    float s4 = smoothstep(0.026, 0.042, abs(yShift - 0.14));
    bandAlpha = min(min(s1, s2), min(s3, s4));

    // Smooth edge feathering so sphere blends into twilight sky
    float edgeFade = smoothstep(0.0, 0.16, max(dot(normalize(vNormalView), vec3(0.0, 0.0, 1.0)), 0.0));
    float alpha = bandAlpha * (0.85 + 0.15 * edgeFade);

    if (alpha < 0.04) discard;
    gl_FragColor = vec4(col, alpha);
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
    float glow = pow(clamp(1.0 - dist, 0.0, 1.0), 2.6);
    vec3 col = mix(uOuter, uInner, pow(clamp(1.0 - dist, 0.0, 1.0), 1.4));
    gl_FragColor = vec4(col, glow * 0.58);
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

  // Sync GLSL palette between Doomsday Night (dark) and Overcast Fallout (light)
  useEffect(() => {
    if (theme === 'light') {
      sunMaterial.uniforms.uTopColor.value.set('#fde68a');
      sunMaterial.uniforms.uMidColor.value.set('#f59e0b');
      sunMaterial.uniforms.uLowColor.value.set('#d9480f');
      sunMaterial.uniforms.uDeepColor.value.set('#7f1d1d');
      sunMaterial.uniforms.uRimColor.value.set('#fed7aa');
      haloMaterial.uniforms.uInner.value.set('#f59e0b');
      haloMaterial.uniforms.uOuter.value.set('#c2410c');
    } else {
      sunMaterial.uniforms.uTopColor.value.set('#ffd166');
      sunMaterial.uniforms.uMidColor.value.set('#ff6b2b');
      sunMaterial.uniforms.uLowColor.value.set('#cc2318');
      sunMaterial.uniforms.uDeepColor.value.set('#2a0808');
      sunMaterial.uniforms.uRimColor.value.set('#ff7a2e');
      haloMaterial.uniforms.uInner.value.set('#ff4d2e');
      haloMaterial.uniforms.uOuter.value.set('#8f1515');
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
      aria-label={theme === 'light' ? 'Interactive overcast sun shader' : 'Interactive doomsday eclipse shader'}
    >
      <CoastalSunShader active={active} theme={theme} />
    </Canvas>
  );
}
