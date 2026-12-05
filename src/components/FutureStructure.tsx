import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { random, useVideoConfig } from "remotion";
import * as THREE from "three";
import { COLORS } from "../lib/theme";
import { easeOut, hit, hits, lerp, mod } from "../lib/anim";

type Props = {
  frame: number;
  kicks: number[];
  climax: number;
  /** 0..1 implosion at the end of the scene */
  implode: number;
  /** 0..1 entrance */
  enter: number;
};

const makeCloud = (seed: string, n: number) => {
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const k = `${seed}-${i}`;
    if (random(`${k}t`) < 0.65) {
      // spiral galaxy disc
      const arm = Math.floor(random(`${k}a`) * 3);
      const r = 2.4 + Math.pow(random(`${k}r`), 0.7) * 6.5;
      const ang = arm * ((Math.PI * 2) / 3) + r * 0.55 + (random(`${k}j`) - 0.5) * 0.5;
      arr[i * 3] = Math.cos(ang) * r;
      arr[i * 3 + 1] = (random(`${k}y`) - 0.5) * 0.35 * (8 / r);
      arr[i * 3 + 2] = Math.sin(ang) * r;
    } else {
      // spherical shell
      const u = random(`${k}u`) * 2 - 1;
      const th = random(`${k}th`) * Math.PI * 2;
      const r = 3.2 + random(`${k}sr`) * 0.6;
      const s = Math.sqrt(1 - u * u);
      arr[i * 3] = Math.cos(th) * s * r;
      arr[i * 3 + 1] = u * r;
      arr[i * 3 + 2] = Math.sin(th) * s * r;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  return g;
};

/**
 * Climax structure rendered with Three.js: a wireframe geodesic core, orbiting
 * rings, a spiral particle galaxy and a warp tunnel. Everything is a pure
 * function of `frame` (no useFrame).
 */
export const FutureStructure: React.FC<Props> = ({ frame, kicks, climax, implode, enter }) => {
  const { width, height } = useVideoConfig();
  const redCloud = useMemo(() => makeCloud("cloud-red", 2200), []);
  const whiteCloud = useMemo(() => makeCloud("cloud-white", 1600), []);

  const kick = hits(frame, kicks, 5);
  const boom = hit(frame, climax, 14);
  const post = frame >= climax ? 1 : 0;
  const spin = frame * 0.014 + (frame > climax ? (frame - climax) * 0.02 : 0);
  const coreScale = (0.6 + easeOut(enter) * 0.4) * (1 + kick * 0.08 + boom * 0.35) * (1 - implode * 0.85);
  const cloudScale = (0.4 + easeOut(enter) * 0.6) * (1 + boom * 0.25 + post * 0.15) * (1 - implode * 0.9);
  const worldZ = lerp(-3, 0.8, Math.min(1, frame / 90)) + implode * -2;
  const shock = frame >= climax ? Math.min(1, (frame - climax) / 22) : 0;

  return (
    <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 9], fov: 50 }}>
      <color attach="background" args={["#000000"]} />
      <fog attach="fog" args={["#000000", 7, 26]} />
      <ambientLight intensity={0.25} />
      <pointLight position={[0, 0, 0]} intensity={30 + boom * 120} color={COLORS.red} />
      <directionalLight position={[5, 5, 5]} intensity={0.6} />

      <group position={[0, 0, worldZ]} rotation={[0.35 + Math.sin(frame * 0.02) * 0.1, spin * 0.6, 0.12]}>
        {/* geodesic core */}
        <group scale={coreScale} rotation={[spin, spin * 1.3, 0]}>
          <mesh>
            <icosahedronGeometry args={[1.25, 1]} />
            <meshBasicMaterial color={COLORS.red} wireframe transparent opacity={0.9} />
          </mesh>
          <mesh scale={0.82}>
            <dodecahedronGeometry args={[1.25, 0]} />
            <meshStandardMaterial color="#0a0a0a" emissive={COLORS.red} emissiveIntensity={0.25 + kick * 0.6 + boom} metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh rotation={[0, -spin * 2, 0]} scale={1.7}>
            <icosahedronGeometry args={[1.25, 2]} />
            <meshBasicMaterial color={COLORS.white} wireframe transparent opacity={0.12 + kick * 0.15} />
          </mesh>
        </group>

        {/* orbiting rings */}
        {[
          { r: 2.6, tilt: [1.2, 0, 0.3], c: COLORS.red, s: 1 },
          { r: 3.1, tilt: [0.4, 0.9, 0], c: COLORS.white, s: -1.4 },
          { r: 3.7, tilt: [-0.8, 0.2, 0.6], c: COLORS.red, s: 0.7 },
        ].map((ring, i) => (
          <group key={i} rotation={ring.tilt as [number, number, number]}>
            <mesh rotation={[0, 0, spin * ring.s * 2]} scale={(1 + boom * 0.3) * (1 - implode * 0.8)}>
              <torusGeometry args={[ring.r, 0.014, 6, 160, Math.PI * 1.6]} />
              <meshBasicMaterial color={ring.c} transparent opacity={0.85} />
            </mesh>
          </group>
        ))}

        {/* particle galaxy */}
        <group scale={cloudScale} rotation={[0, -spin * 0.5, 0]}>
          <points geometry={redCloud}>
            <pointsMaterial color={COLORS.red} size={0.05} sizeAttenuation transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} />
          </points>
          <points geometry={whiteCloud}>
            <pointsMaterial color={COLORS.white} size={0.03} sizeAttenuation transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
          </points>
        </group>

        {/* climax shockwave */}
        {shock > 0 && shock < 1 ? (
          <mesh scale={1 + easeOut(shock) * 9}>
            <sphereGeometry args={[1, 32, 16]} />
            <meshBasicMaterial color={COLORS.red} wireframe transparent opacity={(1 - shock) * 0.5} />
          </mesh>
        ) : null}
      </group>

      {/* warp tunnel of rings rushing toward camera */}
      {new Array(16).fill(0).map((_, i) => {
        const z = mod(i * 2 + frame * (0.22 + post * 0.25), 32) - 26;
        const o = Math.min(1, (z + 26) / 8) * Math.min(1, (8 - z) / 4);
        return (
          <mesh key={i} position={[0, 0, z]} rotation={[0, 0, i * 0.3 + frame * 0.01]}>
            <torusGeometry args={[6.5, 0.02, 4, 6]} />
            <meshBasicMaterial color={i % 3 === 0 ? COLORS.white : COLORS.red} transparent opacity={Math.max(0, o) * 0.55 * (1 - implode)} />
          </mesh>
        );
      })}
    </ThreeCanvas>
  );
};
