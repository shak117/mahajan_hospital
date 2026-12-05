import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  RepeatWrapping,
  SRGBColorSpace,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three';

interface MedicalSceneObjectsProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isActive: boolean;
}

function createBoneTextures(): { map: CanvasTexture; bumpMap: CanvasTexture } {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = '#EFE6D5';
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);

  // Subtle longitudinal cortical striations
  for (let i = 0; i < 160; i += 1) {
    const x = (i * 37) % size;
    const h = 30 + ((i * 53) % 120);
    const y = (i * 29) % size;
    cCtx.fillStyle = i % 2 === 0 ? 'rgba(216, 198, 168, 0.22)' : 'rgba(255, 250, 240, 0.22)';
    cCtx.fillRect(x, y, 2, h);

    bCtx.fillStyle = i % 2 === 0 ? 'rgba(110, 110, 110, 0.28)' : 'rgba(165, 165, 165, 0.25)';
    bCtx.fillRect(x, y, 2, h);
  }

  // Fine trabecular pores
  for (let i = 0; i < 600; i += 1) {
    const x = (i * 73 + 11) % size;
    const y = (i * 137 + 19) % size;
    const r = (i % 3 === 0 ? 1.4 : 0.9);
    cCtx.fillStyle = 'rgba(190, 168, 138, 0.28)';
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    bCtx.fillStyle = 'rgba(70, 70, 70, 0.35)';
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  const map = new CanvasTexture(colorCanvas);
  map.wrapS = RepeatWrapping;
  map.wrapT = RepeatWrapping;
  map.colorSpace = SRGBColorSpace;

  const bumpMap = new CanvasTexture(bumpCanvas);
  bumpMap.wrapS = RepeatWrapping;
  bumpMap.wrapT = RepeatWrapping;

  return { map, bumpMap };
}

function createFibrousTextures(): { map: CanvasTexture; bumpMap: CanvasTexture } {
  const w = 128;
  const h = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = '#F2F6FA';
  cCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  // Longitudinal collagen fiber striations along U (TubeGeometry length)
  for (let i = 0; i < 64; i += 1) {
    const y = (i / 64) * h;
    cCtx.fillStyle = i % 2 === 0 ? 'rgba(205, 220, 236, 0.48)' : 'rgba(255, 255, 255, 0.55)';
    cCtx.fillRect(0, y, w, 2);

    bCtx.fillStyle = i % 2 === 0 ? '#555555' : '#C8C8C8';
    bCtx.fillRect(0, y, w, 2);
  }

  const map = new CanvasTexture(colorCanvas);
  map.wrapS = RepeatWrapping;
  map.wrapT = RepeatWrapping;
  map.repeat.set(3, 2);
  map.colorSpace = SRGBColorSpace;

  const bumpMap = new CanvasTexture(bumpCanvas);
  bumpMap.wrapS = RepeatWrapping;
  bumpMap.wrapT = RepeatWrapping;
  bumpMap.repeat.set(3, 2);

  return { map, bumpMap };
}

/**
 * Generates an organically sculpted distal femur mesh with flared metaphysis,
 * medial/lateral condyles, anterior trochlear groove, and intercondylar notch.
 */
function createSculptedFemurGeometry(): BufferGeometry {
  const geo = new CylinderGeometry(0.4, 0.4, 2.35, 52, 42, false);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    let x = pos.getX(i);
    let y = pos.getY(i); // -1.175 .. +1.175
    let z = pos.getZ(i);

    const t = (1.175 - y) / 2.35; // 0 = top shaft, 1 = bottom condyle surface
    const angle = Math.atan2(z, x);
    const radius = Math.hypot(x, z);
    const nx = radius > 0.0001 ? x / radius : 0;
    const nz = radius > 0.0001 ? z / radius : 0;

    // Gentle anatomical valgus slant toward hip
    const shaftTiltX = (1 - t) * 0.16;

    // Flare profile from cylindrical shaft down to broad bicondylar end, rounding inward at distal tip
    const flare =
      t < 0.42
        ? 0.92 + t * 0.16
        : t < 0.84
          ? 0.99 + Math.pow((t - 0.42) / 0.42, 1.35) * 0.95
          : 1.94 - Math.pow((t - 0.84) / 0.16, 1.7) * 0.62;

    // Bicondylar lateral/medial bulge + intercondylar notch indentation at bottom
    const condyleWeight = Math.max(0, (t - 0.56) / 0.44);
    const bilobe = 1 + condyleWeight * 0.24 * Math.cos(2 * angle);

    // Anterior trochlear groove (z > 0) and posterior intercondylar notch (z < 0)
    const centerFactor = Math.exp(-Math.pow(nx * 2.2, 2));
    const notchDepth = condyleWeight * centerFactor * (nz < 0 ? 0.38 : 0.18);

    const targetR = radius * flare * bilobe;
    x = nx * targetR + shaftTiltX;
    z = nz * targetR * (0.76 + condyleWeight * 0.14);

    // Smooth rounded inferior condyle curve
    const endCurve = condyleWeight * (1 - Math.abs(nx) * 0.35) * 0.08;
    y = y + 1.52 + notchDepth * 0.55 - endCurve;

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an organically sculpted proximal tibia with broad medial/lateral
 * tibial plateau, anterior tibial tuberosity, and tapered three-sided shaft.
 */
function createSculptedTibiaGeometry(): BufferGeometry {
  const geo = new CylinderGeometry(0.42, 0.34, 2.35, 52, 42, false);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    let x = pos.getX(i);
    let y = pos.getY(i); // +1.175 (plateau) .. -1.175 (shaft bottom)
    let z = pos.getZ(i);

    const t = (1.175 - y) / 2.35; // 0 = top plateau, 1 = bottom shaft
    const radius = Math.hypot(x, z);
    const nx = radius > 0.0001 ? x / radius : 0;
    const nz = radius > 0.0001 ? z / radius : 0;

    // Broad proximal plateau tapering smoothly down into shaft
    const plateauFlare = t < 0.38 ? 1.98 - Math.pow(t / 0.38, 1.35) * 0.92 : 1.06 - (t - 0.38) * 0.24;

    // Anterior tibial tuberosity crest below plateau
    const tuberosityBand = Math.exp(-Math.pow((t - 0.22) * 8.0, 2));
    const anteriorCrest = nz > 0 ? nz * tuberosityBand * 0.22 : 0;

    // Slight medial/lateral plateau widening
    const plateauOvalX = 1 + (t < 0.25 ? (1 - t / 0.25) * 0.14 : 0);
    const plateauOvalZ = 0.72 + (t < 0.25 ? (1 - t / 0.25) * 0.06 : 0);

    x = nx * radius * plateauFlare * plateauOvalX;
    z = nz * radius * plateauFlare * plateauOvalZ + anteriorCrest;

    // Subtle concave medial/lateral tibial plateau facets
    if (y > 1.1) {
      const facetDip = Math.sin(Math.abs(nx) * Math.PI) * 0.04;
      y -= facetDip;
    }

    y = y - 1.32;
    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an anatomical C-shaped wedge meniscus (thick peripheral rim tapering
 * cleanly to a thin inner concave articular edge).
 */
function createWedgeMeniscusGeometry(isLateral: boolean): BufferGeometry {
  const arcSteps = 34;
  const crossSteps = 12;
  const startAngle = isLateral ? -Math.PI * 0.72 : -Math.PI * 0.78;
  const endAngle = isLateral ? Math.PI * 0.72 : Math.PI * 0.78;

  const positions: number[] = [];
  const indices: number[] = [];

  const R = 0.34;
  const crossProfile: Array<[number, number]> = [
    [-0.14, 0.0], // inner thin edge
    [0.06, 0.075], // top sloped articular surface
    [0.14, 0.052], // outer superior rim
    [0.14, -0.052], // outer inferior rim
    [0.04, -0.062], // bottom flat surface
  ];

  for (let i = 0; i <= arcSteps; i += 1) {
    const u = i / arcSteps;
    const theta = startAngle + u * (endAngle - startAngle);
    const taper = Math.sin(u * Math.PI) * 0.35 + 0.65;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    for (let j = 0; j < crossSteps; j += 1) {
      const v = j / crossSteps;
      const idxFloat = v * crossProfile.length;
      const idxA = Math.floor(idxFloat) % crossProfile.length;
      const idxB = (idxA + 1) % crossProfile.length;
      const frac = idxFloat - Math.floor(idxFloat);

      const dr = (crossProfile[idxA][0] * (1 - frac) + crossProfile[idxB][0] * frac) * taper;
      const dy = (crossProfile[idxA][1] * (1 - frac) + crossProfile[idxB][1] * frac) * taper;

      const rad = R + dr;
      positions.push(rad * cosT, dy, rad * sinT);
    }
  }

  for (let i = 0; i < arcSteps; i += 1) {
    for (let j = 0; j < crossSteps; j += 1) {
      const nextJ = (j + 1) % crossSteps;
      const a = i * crossSteps + j;
      const b = (i + 1) * crossSteps + j;
      const c = (i + 1) * crossSteps + nextJ;
      const d = i * crossSteps + nextJ;
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an anatomical contoured cartilage cap covering both femoral condyles
 * and bridging anteriorly into the patellofemoral trochlear groove.
 */
function createFemoralCartilageGeometry(): BufferGeometry {
  const geo = new SphereGeometry(0.58, 44, 30, 0, Math.PI * 2, Math.PI * 0.24, Math.PI * 0.68);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / 0.58;
    const ny = y / 0.58;
    const nz = z / 0.58;

    // Shape into bicondylar saddle with trochlear groove
    x *= 1.18;
    z *= 0.84;
    if (ny < 0.05) {
      const notchIndent = Math.exp(-Math.pow(nx * 2.4, 2)) * 0.24;
      y += notchIndent;
    } else if (nz > 0.15) {
      y += 0.14 * nz;
    }

    pos.setXYZ(i, x, y + 0.44, z + 0.05);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Refined 3D Anatomical Knee Joint for Mahajan Multispecialist Hospital.
 * Visual composition mirrors the reference layout:
 * - Sculpted femur + bicondylar ice-blue articular cartilage
 * - Tibia + lateral fibula
 * - Beveled C-shaped medial & lateral menisci
 * - Crossed ACL/PCL cruciate ligaments + lateral/medial collateral ligaments
 * - Patella with quadriceps & patellar tendons on the anterior-lateral side
 * - Subtle technical alignment arcs with measurement ticks
 */
export const MedicalSceneObjects: React.FC<MedicalSceneObjectsProps> = ({
  scrollProgressRef,
  pointerRef,
  isActive,
}) => {
  const { width: viewportWidth, height: viewportHeight } = useThree((state) => state.size);
  const camera = useThree((state) => state.camera);

  const rootGroupRef = useRef<Group>(null);
  const kneeGroupRef = useRef<Group>(null);
  const arcARef = useRef<Group>(null);
  const arcBRef = useRef<Group>(null);
  const entranceStartRef = useRef<number | null>(null);

  const layout = useMemo(() => {
    const aspect = viewportHeight > 0 ? viewportWidth / viewportHeight : 1.6;
    if (viewportWidth < 480) {
      return {
        x: 0.24,
        y: 0.04,
        scale: viewportWidth <= 360 ? 0.56 : 0.62,
        fov: 48,
        cameraZ: 8.15,
        isMobile: true,
      };
    }
    if (viewportWidth < 768) {
      return {
        x: aspect > 1.1 ? 1.45 : 0.34,
        y: 0.02,
        scale: 0.68,
        fov: 46,
        cameraZ: 7.8,
        isMobile: true,
      };
    }
    if (viewportWidth < 1024) {
      return {
        x: aspect < 0.85 ? 1.44 : 1.52,
        y: -0.04,
        scale: aspect < 0.85 ? 0.6 : 0.76,
        fov: 44,
        cameraZ: 7.45,
        isMobile: false,
      };
    }
    if (viewportWidth < 1380) {
      return { x: 1.88, y: -0.05, scale: 0.94, fov: 42, cameraZ: 7.1, isMobile: false };
    }
    return { x: 2.08, y: -0.04, scale: 1.02, fov: 42, cameraZ: 7.1, isMobile: false };
  }, [viewportWidth, viewportHeight]);

  // Synchronize camera FOV & projection matrix immediately when responsive layout changes
  useEffect(() => {
    if (camera instanceof PerspectiveCamera && Math.abs(camera.fov - layout.fov) > 0.05) {
      camera.fov = layout.fov;
      camera.updateProjectionMatrix();
    }
  }, [camera, layout.fov]);

  const assets = useMemo(() => {
    const boneTextures = createBoneTextures();
    const fibrousTextures = createFibrousTextures();

    const femurGeo = createSculptedFemurGeometry();
    const tibiaGeo = createSculptedTibiaGeometry();
    const cartilageGeo = createFemoralCartilageGeometry();
    const tibialCartilageGeo = new CylinderGeometry(0.32, 0.34, 0.05, 28);
    const patellaGeo = new SphereGeometry(0.31, 28, 22);

    const fibulaShaftGeo = new CylinderGeometry(0.11, 0.095, 1.95, 20);
    const fibulaHeadGeo = new SphereGeometry(0.17, 20, 16);

    const meniscusMedialGeo = createWedgeMeniscusGeometry(false);
    const meniscusLateralGeo = createWedgeMeniscusGeometry(true);

    // Crossed ACL & PCL ligaments in intercondylar notch
    const aclGeo = new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(0.22, 0.42, -0.14),
        new Vector3(0.04, 0.16, 0.04),
        new Vector3(-0.14, -0.12, 0.2),
      ]),
      24,
      0.062,
      14,
      false
    );

    const pclGeo = new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(-0.2, 0.42, 0.08),
        new Vector3(-0.03, 0.16, -0.06),
        new Vector3(0.14, -0.12, -0.2),
      ]),
      24,
      0.064,
      14,
      false
    );

    // Supporting collateral ligaments (lateral side x < 0, medial side x > 0)
    const lclGeo = new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(-0.76, 0.68, -0.02),
        new Vector3(-0.84, 0.22, -0.06),
        new Vector3(-0.79, -0.24, -0.1),
        new Vector3(-0.7, -0.66, -0.12),
      ]),
      24,
      0.068,
      14,
      false
    );

    const mclGeo = new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(0.76, 0.66, 0.02),
        new Vector3(0.84, 0.2, 0.04),
        new Vector3(0.76, -0.28, 0.02),
        new Vector3(0.6, -0.78, 0.0),
      ]),
      24,
      0.056,
      14,
      false
    );

    // Quadriceps & patellar tendons connecting patella cleanly along right-anterior ridge
    const quadTendonGeo = new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(0.46, 2.35, 0.26),
        new Vector3(0.48, 1.5, 0.44),
        new Vector3(0.46, 0.72, 0.56),
      ]),
      24,
      0.115,
      16,
      false
    );

    const patellarTendonGeo = new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(0.44, 0.34, 0.56),
        new Vector3(0.36, -0.16, 0.52),
        new Vector3(0.24, -0.78, 0.42),
      ]),
      24,
      0.088,
      16,
      false
    );

    // Thin precision alignment arcs & measurement ticks
    const arcGeoA = new TorusGeometry(1.56, 0.008, 10, 96, Math.PI * 0.72);
    const arcGeoB = new TorusGeometry(1.76, 0.006, 10, 96, Math.PI * 0.55);
    const tickGeo = new CylinderGeometry(0.005, 0.005, 0.09, 6);

    // Realistic medical studio materials
    const boneMat = new MeshStandardMaterial({
      color: '#FFFFFF',
      map: boneTextures.map,
      bumpMap: boneTextures.bumpMap,
      bumpScale: 0.014,
      roughness: 0.56,
      metalness: 0.03,
    });

    const cartilageMat = new MeshStandardMaterial({
      color: '#C9EAF7',
      emissive: '#43B9E8',
      emissiveIntensity: 0.16,
      roughness: 0.15,
      metalness: 0.08,
      transparent: true,
      opacity: 0.94,
    });

    const meniscusMat = new MeshStandardMaterial({
      color: '#DDB4C0',
      emissive: '#75349A',
      emissiveIntensity: 0.06,
      roughness: 0.36,
      metalness: 0.04,
    });

    const ligamentMat = new MeshStandardMaterial({
      color: '#FFFFFF',
      map: fibrousTextures.map,
      bumpMap: fibrousTextures.bumpMap,
      bumpScale: 0.01,
      emissive: '#43B9E8',
      emissiveIntensity: 0.1,
      roughness: 0.38,
      metalness: 0.04,
    });

    const precisionMatA = new MeshStandardMaterial({
      color: '#008EDB',
      emissive: '#008EDB',
      emissiveIntensity: 0.62,
      transparent: true,
      opacity: 0.65,
    });

    const precisionMatB = new MeshStandardMaterial({
      color: '#C9EAF7',
      emissive: '#008EDB',
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.44,
    });

    return {
      boneTextures,
      fibrousTextures,
      femurGeo,
      tibiaGeo,
      cartilageGeo,
      tibialCartilageGeo,
      patellaGeo,
      fibulaShaftGeo,
      fibulaHeadGeo,
      meniscusMedialGeo,
      meniscusLateralGeo,
      aclGeo,
      pclGeo,
      lclGeo,
      mclGeo,
      quadTendonGeo,
      patellarTendonGeo,
      arcGeoA,
      arcGeoB,
      tickGeo,
      boneMat,
      cartilageMat,
      meniscusMat,
      ligamentMat,
      precisionMatA,
      precisionMatB,
    };
  }, []);

  useEffect(() => {
    return () => {
      assets.boneTextures.map.dispose();
      assets.boneTextures.bumpMap.dispose();
      assets.fibrousTextures.map.dispose();
      assets.fibrousTextures.bumpMap.dispose();
      assets.femurGeo.dispose();
      assets.tibiaGeo.dispose();
      assets.cartilageGeo.dispose();
      assets.tibialCartilageGeo.dispose();
      assets.patellaGeo.dispose();
      assets.fibulaShaftGeo.dispose();
      assets.fibulaHeadGeo.dispose();
      assets.meniscusMedialGeo.dispose();
      assets.meniscusLateralGeo.dispose();
      assets.aclGeo.dispose();
      assets.pclGeo.dispose();
      assets.lclGeo.dispose();
      assets.mclGeo.dispose();
      assets.quadTendonGeo.dispose();
      assets.patellarTendonGeo.dispose();
      assets.arcGeoA.dispose();
      assets.arcGeoB.dispose();
      assets.tickGeo.dispose();

      assets.boneMat.dispose();
      assets.cartilageMat.dispose();
      assets.meniscusMat.dispose();
      assets.ligamentMat.dispose();
      assets.precisionMatA.dispose();
      assets.precisionMatB.dispose();
    };
  }, [assets]);

  useFrame((state, delta) => {
    if (!isActive) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const scroll = scrollProgressRef.current;

    if (entranceStartRef.current === null) {
      entranceStartRef.current = t;
    }
    const entranceProgress = Math.min(1, (t - entranceStartRef.current) / 0.95);
    const targetScale = layout.scale * (0.9 + 0.1 * (1 - Math.pow(1 - entranceProgress, 3)));

    if (rootGroupRef.current) {
      const currentScale = rootGroupRef.current.scale.x || targetScale;
      rootGroupRef.current.scale.setScalar(
        MathUtils.lerp(currentScale, targetScale, Math.min(1, dt * 8))
      );

      const targetRotY = pointerRef.current.x * 0.06 + scroll * 0.14;
      const targetRotX = -pointerRef.current.y * 0.04 - scroll * 0.08;
      rootGroupRef.current.rotation.y = MathUtils.lerp(
        rootGroupRef.current.rotation.y,
        targetRotY,
        dt * 2.5
      );
      rootGroupRef.current.rotation.x = MathUtils.lerp(
        rootGroupRef.current.rotation.x,
        targetRotX,
        dt * 2.5
      );
      rootGroupRef.current.position.x = MathUtils.lerp(
        rootGroupRef.current.position.x,
        layout.x,
        Math.min(1, dt * 8)
      );
      rootGroupRef.current.position.y = MathUtils.lerp(
        rootGroupRef.current.position.y,
        layout.y + scroll * 0.35,
        Math.min(1, dt * 5)
      );
    }

    if (kneeGroupRef.current) {
      // Calm ~7.5 degree continuous anatomical oscillation so joint stays forward-facing
      kneeGroupRef.current.rotation.y = Math.sin(t * 0.42) * 0.13 - 0.12;
      kneeGroupRef.current.position.y = Math.sin(t * 0.58) * 0.035;
    }

    if (arcARef.current) {
      arcARef.current.rotation.z = 2.05 + Math.sin(t * 0.35) * 0.08;
    }
    if (arcBRef.current) {
      arcBRef.current.rotation.z = -1.05 + Math.cos(t * 0.3) * 0.08;
    }

    // Restrained highlight pulse on hyaline cartilage & ligaments
    assets.cartilageMat.emissiveIntensity =
      (layout.isMobile ? 0.2 : 0.14) + Math.sin(t * 1.2) * 0.06;
    assets.ligamentMat.emissiveIntensity =
      (layout.isMobile ? 0.14 : 0.09) + Math.cos(t * 1.2) * 0.04;

    const targetZ = layout.cameraZ - scroll * 0.75;
    state.camera.position.z = MathUtils.lerp(
      state.camera.position.z,
      targetZ,
      Math.min(1, dt * 6)
    );
  });

  const tickAnglesA = [0.28, 0.72, 1.15, 1.58, 2.02];
  const tickAnglesB = [0.22, 0.65, 1.1, 1.52];

  return (
    <>
      <fog attach="fog" args={['#061D38', 10.5, 20]} />

      {/* Soft Medical Studio Lighting */}
      <ambientLight color="#C9EAF7" intensity={layout.isMobile ? 0.95 : 0.72} />
      <directionalLight
        position={[4.5, 5.5, 6.5]}
        color="#FFF9EE"
        intensity={layout.isMobile ? 1.95 : 1.75}
      />
      <directionalLight
        position={[-5.5, 1.5, 4.0]}
        color="#008EDB"
        intensity={layout.isMobile ? 1.25 : 1.1}
      />
      <directionalLight position={[0, -4.5, -3.5]} color="#75349A" intensity={0.65} />
      <pointLight
        position={[layout.isMobile ? 0.3 : 2.2, 0.2, 3.2]}
        color="#C9EAF7"
        intensity={layout.isMobile ? 1.25 : 0.95}
        distance={9}
      />

      <group ref={rootGroupRef} position={[layout.x, layout.y, 0]}>
        {/* Sculpted Anatomical Knee Joint */}
        <group ref={kneeGroupRef}>
          {/* Sculpted Femur & Bicondylar Articular Cartilage */}
          <mesh geometry={assets.femurGeo} material={assets.boneMat} />
          <mesh geometry={assets.cartilageGeo} material={assets.cartilageMat} />

          {/* Sculpted Tibia & Plateau Cartilage Facets */}
          <mesh geometry={assets.tibiaGeo} material={assets.boneMat} />
          <mesh
            geometry={assets.tibialCartilageGeo}
            material={assets.cartilageMat}
            position={[-0.38, -0.1, 0.03]}
          />
          <mesh
            geometry={assets.tibialCartilageGeo}
            material={assets.cartilageMat}
            position={[0.38, -0.1, 0.03]}
          />

          {/* Lateral Fibula */}
          <mesh
            geometry={assets.fibulaHeadGeo}
            material={assets.boneMat}
            position={[-0.68, -0.7, -0.16]}
            scale={[0.92, 1.12, 0.9]}
          />
          <mesh
            geometry={assets.fibulaShaftGeo}
            material={assets.boneMat}
            position={[-0.68, -1.66, -0.2]}
            rotation={[0.02, 0, 0.03]}
          />

          {/* Medial & Lateral Wedge Menisci */}
          <mesh
            geometry={assets.meniscusLateralGeo}
            material={assets.meniscusMat}
            position={[-0.38, 0.02, 0.04]}
            rotation={[0, -Math.PI * 0.88, 0]}
          />
          <mesh
            geometry={assets.meniscusMedialGeo}
            material={assets.meniscusMat}
            position={[0.38, 0.02, 0.04]}
            rotation={[0, Math.PI * 0.12, 0]}
          />

          {/* Crossed ACL & PCL Ligaments */}
          <mesh geometry={assets.aclGeo} material={assets.ligamentMat} />
          <mesh geometry={assets.pclGeo} material={assets.ligamentMat} />

          {/* Collateral Ligaments (LCL & MCL) */}
          <mesh geometry={assets.lclGeo} material={assets.ligamentMat} />
          <mesh geometry={assets.mclGeo} material={assets.ligamentMat} />

          {/* Patella & Quadriceps / Patellar Tendons */}
          <mesh
            geometry={assets.patellaGeo}
            material={assets.boneMat}
            position={[0.46, 0.56, 0.56]}
            scale={[0.88, 1.14, 0.54]}
          />
          <mesh geometry={assets.quadTendonGeo} material={assets.ligamentMat} />
          <mesh geometry={assets.patellarTendonGeo} material={assets.ligamentMat} />
        </group>

        {/* Subtle Blue Technical Alignment Arcs & Measurement Marks */}
        <group ref={arcARef} position={[0.05, 0.25, -0.15]} rotation={[0.06, -0.15, 2.05]}>
          <mesh geometry={assets.arcGeoA} material={assets.precisionMatA} />
          {tickAnglesA.map((a, idx) => (
            <mesh
              key={`ta-${idx}`}
              geometry={assets.tickGeo}
              material={assets.precisionMatA}
              position={[Math.cos(a) * 1.56, Math.sin(a) * 1.56, 0]}
              rotation={[0, 0, a + Math.PI / 2]}
            />
          ))}
        </group>

        <group ref={arcBRef} position={[0.05, 0.05, -0.18]} rotation={[-0.08, 0.12, -1.05]}>
          <mesh geometry={assets.arcGeoB} material={assets.precisionMatB} />
          {tickAnglesB.map((a, idx) => (
            <mesh
              key={`tb-${idx}`}
              geometry={assets.tickGeo}
              material={assets.precisionMatB}
              position={[Math.cos(a) * 1.76, Math.sin(a) * 1.76, 0]}
              rotation={[0, 0, a + Math.PI / 2]}
            />
          ))}
        </group>
      </group>
    </>
  );
};
