"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { NiNiPose } from "./NiNiAvatar";

export interface NiNiMascotCanvasProps {
  /** Active mascot pose matching the 6 Ni-Ni brand poses */
  pose: NiNiPose;
  /** Optional className for sizing the transparent 3D stage */
  className?: string;
  /** Allow horizontal drag-to-rotate 360° */
  interactive?: boolean;
  /** Show subtle drag hint pill until user interacts */
  showHint?: boolean;
  /** Optional tap/click handler (ignores drags so orbit + tap coexist cleanly) */
  onTap?: () => void;
  /** Accessible label */
  ariaLabel?: string;
}

/** Generate a soft procedural felt/plush bump texture so Ni-Ni looks velvety, not plastic */
function createPlushBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      // Fine warm organic grain
      const v = 112 + Math.floor(Math.random() * 44);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

/** Radial soft blush texture for Ni-Ni's peachy cheeks */
function createBlushTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, "rgba(244, 146, 112, 0.72)");
    grad.addColorStop(0.55, "rgba(246, 165, 130, 0.32)");
    grad.addColorStop(1, "rgba(246, 165, 130, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft grounded contact shadow texture */
function createShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, "rgba(122, 74, 34, 0.28)");
    grad.addColorStop(0.55, "rgba(122, 74, 34, 0.11)");
    grad.addColorStop(1, "rgba(122, 74, 34, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Soft glowing sunrise mote particle texture */
function createMoteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
    grad.addColorStop(0, "rgba(255, 248, 212, 1)");
    grad.addColorStop(0.45, "rgba(255, 184, 56, 0.75)");
    grad.addColorStop(1, "rgba(255, 184, 56, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Build a sculpted 3-feather plush wing matching Ni-Ni's silhouette */
function buildWing(
  side: -1 | 1,
  plushMat: THREE.Material
): THREE.Group {
  const wing = new THREE.Group();

  // Main plump palm/shoulder of the wing
  const baseGeo = new THREE.SphereGeometry(0.28, 24, 20);
  baseGeo.scale(1.15, 0.88, 0.56);
  const baseMesh = new THREE.Mesh(baseGeo, plushMat);
  baseMesh.position.set(side * 0.22, -0.02, 0);
  wing.add(baseMesh);

  // 3 soft scalloped feather lobes along the outer edge
  const lobes = [
    { x: 0.44, y: 0.14, sx: 0.22, sy: 0.12, sz: 0.11, rz: 0.42 },
    { x: 0.50, y: -0.02, sx: 0.23, sy: 0.125, sz: 0.11, rz: 0.04 },
    { x: 0.41, y: -0.17, sx: 0.20, sy: 0.115, sz: 0.105, rz: -0.34 },
  ];

  for (const lobe of lobes) {
    const lGeo = new THREE.SphereGeometry(1, 20, 16);
    lGeo.scale(lobe.sx, lobe.sy, lobe.sz);
    const lMesh = new THREE.Mesh(lGeo, plushMat);
    lMesh.position.set(side * lobe.x, lobe.y, 0.01);
    lMesh.rotation.z = side * lobe.rz;
    wing.add(lMesh);
  }

  return wing;
}

/** Build a chunky 3-toed golden foot */
function buildFoot(footMat: THREE.Material): THREE.Group {
  const foot = new THREE.Group();

  // Plump heel pad
  const padGeo = new THREE.SphereGeometry(0.18, 20, 16);
  padGeo.scale(1.1, 0.62, 1.25);
  const pad = new THREE.Mesh(padGeo, footMat);
  pad.position.set(0, 0, 0.03);
  foot.add(pad);

  // 3 chubby toes
  const toeOffsets = [
    { x: -0.12, z: 0.17, ry: 0.26, s: 0.92 },
    { x: 0, z: 0.21, ry: 0, s: 1.04 },
    { x: 0.12, z: 0.17, ry: -0.26, s: 0.92 },
  ];
  for (const t of toeOffsets) {
    const toeGeo = new THREE.SphereGeometry(0.095 * t.s, 16, 14);
    toeGeo.scale(0.88, 0.65, 1.35);
    const toe = new THREE.Mesh(toeGeo, footMat);
    toe.position.set(t.x, -0.015, t.z);
    toe.rotation.y = t.ry;
    foot.add(toe);
  }

  return foot;
}

/** Build a curved dark-brown eyebrow / closed-eye arc */
function buildArcTube(
  points: THREE.Vector3[],
  radius: number,
  mat: THREE.Material
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 18, radius, 10, false);
  return new THREE.Mesh(geo, mat);
}

/** Build the extruded plush 3D heart prop */
function buildHeartProp(heartMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.34);
  shape.bezierCurveTo(0.06, -0.28, 0.42, -0.04, 0.42, 0.2);
  shape.bezierCurveTo(0.42, 0.42, 0.18, 0.46, 0, 0.26);
  shape.bezierCurveTo(-0.18, 0.46, -0.42, 0.42, -0.42, 0.2);
  shape.bezierCurveTo(-0.42, -0.04, -0.06, -0.28, 0, -0.34);

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.11,
    bevelSize: 0.08,
    bevelSegments: 8,
    curveSegments: 24,
  });
  extrudeGeo.center();
  const mesh = new THREE.Mesh(extrudeGeo, heartMat);
  group.add(mesh);
  return group;
}

/** Build the potted green sprout prop (matches 04-Ni-Ni-Sprout.png) */
function buildSproutProp(plushBump: THREE.Texture): {
  group: THREE.Group;
  leavesGroup: THREE.Group;
} {
  const group = new THREE.Group();

  const potMat = new THREE.MeshStandardMaterial({
    color: 0xf4eee4,
    roughness: 0.72,
    metalness: 0.02,
    bumpMap: plushBump,
    bumpScale: 0.005,
  });
  const potGeo = new THREE.CylinderGeometry(0.26, 0.20, 0.36, 28);
  const pot = new THREE.Mesh(potGeo, potMat);
  group.add(pot);

  // Rounded lip on the pot
  const rimGeo = new THREE.TorusGeometry(0.255, 0.026, 12, 28);
  const rim = new THREE.Mesh(rimGeo, potMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.175;
  group.add(rim);

  // Soil dome
  const soilMat = new THREE.MeshStandardMaterial({
    color: 0x7b5336,
    roughness: 0.95,
    bumpMap: plushBump,
    bumpScale: 0.025,
  });
  const soilGeo = new THREE.SphereGeometry(0.235, 20, 12);
  soilGeo.scale(1, 0.24, 1);
  const soil = new THREE.Mesh(soilGeo, soilMat);
  soil.position.y = 0.16;
  group.add(soil);

  // Stem & twin leaves
  const leavesGroup = new THREE.Group();
  leavesGroup.position.y = 0.17;
  group.add(leavesGroup);

  const greenMat = new THREE.MeshStandardMaterial({
    color: 0x7ec22e,
    roughness: 0.45,
    metalness: 0.02,
  });

  const stemGeo = new THREE.CylinderGeometry(0.024, 0.032, 0.24, 12);
  const stem = new THREE.Mesh(stemGeo, greenMat);
  stem.position.y = 0.11;
  leavesGroup.add(stem);

  const makeLeaf = (dir: -1 | 1) => {
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.12, 0.08, 0.28, 0.02);
    leafShape.quadraticCurveTo(0.14, -0.1, 0, 0);
    const lGeo = new THREE.ExtrudeGeometry(leafShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 4,
    });
    const leaf = new THREE.Mesh(lGeo, greenMat);
    leaf.position.set(0, 0.21, -0.01);
    if (dir === -1) {
      leaf.scale.x = -1;
      leaf.rotation.z = -0.35;
    } else {
      leaf.rotation.z = 0.42;
    }
    leaf.rotation.x = 0.2;
    return leaf;
  };

  leavesGroup.add(makeLeaf(-1));
  leavesGroup.add(makeLeaf(1));

  return { group, leavesGroup };
}

/** Build the open golden book prop with green bookmark & mini sunrise (05-Ni-Ni-Reading.png) */
function buildBookProp(sunMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();

  const coverMat = new THREE.MeshStandardMaterial({
    color: 0xe3a022,
    roughness: 0.55,
    metalness: 0.06,
  });
  const pageMat = new THREE.MeshStandardMaterial({
    color: 0xfdf6e7,
    roughness: 0.85,
  });
  const bookmarkMat = new THREE.MeshStandardMaterial({
    color: 0x7ab832,
    roughness: 0.6,
  });

  // Spine
  const spine = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.44, 0.07),
    coverMat
  );
  spine.position.set(0, 0, -0.02);
  group.add(spine);

  // Left & Right covers angled open
  const leftCover = new THREE.Group();
  leftCover.position.set(-0.03, 0, -0.01);
  leftCover.rotation.y = 0.42;
  const lcMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.44, 0.035),
    coverMat
  );
  lcMesh.position.set(-0.21, 0, 0);
  leftCover.add(lcMesh);
  const lpMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.4, 0.05),
    pageMat
  );
  lpMesh.position.set(-0.20, 0.015, 0.035);
  leftCover.add(lpMesh);
  group.add(leftCover);

  const rightCover = new THREE.Group();
  rightCover.position.set(0.03, 0, -0.01);
  rightCover.rotation.y = -0.42;
  const rcMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.44, 0.035),
    coverMat
  );
  rcMesh.position.set(0.21, 0, 0);
  rightCover.add(rcMesh);
  const rpMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.4, 0.05),
    pageMat
  );
  rpMesh.position.set(0.20, 0.015, 0.035);
  rightCover.add(rpMesh);

  // Embossed mini sunrise emblem on the outer right cover
  const miniSun = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    sunMat
  );
  miniSun.scale.set(1.2, 0.8, 0.4);
  miniSun.position.set(0.22, -0.04, -0.02);
  rightCover.add(miniSun);
  group.add(rightCover);

  // Green ribbon bookmark hanging from center spine
  const ribbon = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.24, 0.015),
    bookmarkMat
  );
  ribbon.position.set(0, 0.09, -0.062);
  group.add(ribbon);

  return group;
}

/** Build the 4-point golden sparkle star (celebrate pose) */
function buildSparkleStar(sunMat: THREE.Material): THREE.Mesh {
  const shape = new THREE.Shape();
  const outer = 0.22;
  const inner = 0.065;
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (i * Math.PI) / 4;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r * 1.18;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.016,
    bevelSegments: 4,
  });
  geo.center();
  return new THREE.Mesh(geo, sunMat);
}

/** Build the 3 cartoon golden motion droplets for the wave pose */
function buildWaveAccents(sunMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  const drops = [
    { x: -0.18, y: 0.05, rz: 1.18, s: 0.85 },
    { x: -0.05, y: 0.22, rz: 0.62, s: 0.95 },
    { x: 0.14, y: 0.30, rz: 0.08, s: 1.0 },
  ];
  for (const d of drops) {
    const geo = new THREE.CapsuleGeometry(0.036 * d.s, 0.11 * d.s, 8, 12);
    const mesh = new THREE.Mesh(geo, sunMat);
    mesh.position.set(d.x, d.y, 0);
    mesh.rotation.z = d.rz;
    group.add(mesh);
  }
  return group;
}

export function NiNiMascotCanvas({
  pose,
  className = "w-full h-full",
  interactive = true,
  showHint = true,
  onTap,
  ariaLabel = "Animated 3D Ni-Ni mascot",
}: NiNiMascotCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const poseRef = useRef<NiNiPose>(pose);
  const onTapRef = useRef<(() => void) | undefined>(onTap);
  const tapPopRef = useRef<number>(0);

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    if (poseRef.current !== pose) {
      poseRef.current = pose;
      tapPopRef.current = 1.0;
    }
  }, [pose]);

  useEffect(() => {
    onTapRef.current = onTap;
  }, [onTap]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let controls: OrbitControls | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const width = Math.max(container.clientWidth, 160);
    const height = Math.max(container.clientHeight, 160);

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        premultipliedAlpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFailed(true);
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.background = "transparent";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 0.22, 6.15);

    // Warm sunrise studio lighting
    const hemiLight = new THREE.HemisphereLight(0xfff9f0, 0xd8a882, 1.32);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.45);
    keyLight.position.set(3.2, 4.8, 4.6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffe1c4, 0.72);
    fillLight.position.set(-4.0, 2.0, 3.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffdf9e, 0.75);
    rimLight.position.set(0.5, 3.5, -4.5);
    scene.add(rimLight);

    if (interactive) {
      controls = new OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.dampingFactor = 0.07;
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.minPolarAngle = Math.PI * 0.34;
      controls.maxPolarAngle = Math.PI * 0.56;
      controls.target.set(0, 0.06, 0);
      controls.update();
    } else {
      camera.lookAt(0, 0.06, 0);
    }

    // Procedural textures
    const plushBump = createPlushBumpTexture();
    const blushTex = createBlushTexture();
    const shadowTex = createShadowTexture();
    const moteTex = createMoteTexture();

    // Materials
    const plushMat = new THREE.MeshPhysicalMaterial({
      color: 0xf6efe6,
      roughness: 0.92,
      metalness: 0.0,
      sheen: 0.55,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color(0xfff9f0),
      bumpMap: plushBump,
      bumpScale: 0.011,
    });

    const beakMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5b82e,
      roughness: 0.38,
      metalness: 0.04,
      clearcoat: 0.3,
    });

    const footMat = new THREE.MeshPhysicalMaterial({
      color: 0xf0ae24,
      roughness: 0.76,
      metalness: 0.02,
      bumpMap: plushBump,
      bumpScale: 0.009,
    });

    const sunMat = new THREE.MeshPhysicalMaterial({
      color: 0xffc629,
      emissive: 0xd67e00,
      emissiveIntensity: 0.14,
      roughness: 0.24,
      metalness: 0.16,
      clearcoat: 0.65,
    });

    const scarfMat = new THREE.MeshPhysicalMaterial({
      color: 0xf9b77c,
      roughness: 0.72,
      metalness: 0.0,
      sheen: 0.45,
      sheenColor: new THREE.Color(0xffe4c4),
      bumpMap: plushBump,
      bumpScale: 0.006,
    });

    const goldPearlMat = new THREE.MeshStandardMaterial({
      color: 0xf7c948,
      roughness: 0.18,
      metalness: 0.78,
    });

    const eyeDarkMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b1e12,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    const browMat = new THREE.MeshStandardMaterial({
      color: 0x562c18,
      roughness: 0.55,
    });

    const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const mouthInnerMat = new THREE.MeshStandardMaterial({
      color: 0x8d3728,
      roughness: 0.8,
    });
    const tongueMat = new THREE.MeshStandardMaterial({
      color: 0xf08476,
      roughness: 0.65,
    });

    const blushMat = new THREE.MeshBasicMaterial({
      map: blushTex,
      transparent: true,
      depthWrite: false,
    });

    const heartMat = new THREE.MeshPhysicalMaterial({
      color: 0xf6a485,
      roughness: 0.88,
      sheen: 0.5,
      sheenColor: new THREE.Color(0xffd7c6),
      bumpMap: plushBump,
      bumpScale: 0.012,
    });

    // ==================== BUILD NI-NI HIERARCHY ====================
    const root = new THREE.Group();
    scene.add(root);

    // Grounded contact shadow
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 2.15),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.32;
    root.add(shadowPlane);

    // Mascot body rig (moves for bounce, breath, sit, tap pop)
    const mascotRig = new THREE.Group();
    root.add(mascotRig);

    // Plump lower belly
    const bellyGeo = new THREE.SphereGeometry(0.84, 36, 30);
    bellyGeo.scale(1.02, 0.92, 0.92);
    const belly = new THREE.Mesh(bellyGeo, plushMat);
    belly.position.set(0, -0.54, 0);
    mascotRig.add(belly);

    // Tiny cute plump tail tuft at back
    const tailGeo = new THREE.SphereGeometry(0.18, 16, 14);
    tailGeo.scale(0.8, 0.75, 1.3);
    const tail = new THREE.Mesh(tailGeo, plushMat);
    tail.position.set(0, -0.82, -0.74);
    tail.rotation.x = 0.25;
    mascotRig.add(tail);

    // Scarf collar around neck
    const scarfGroup = new THREE.Group();
    scarfGroup.position.set(0, -0.09, 0.02);
    mascotRig.add(scarfGroup);

    const collarGeo = new THREE.TorusGeometry(0.62, 0.115, 16, 40);
    collarGeo.scale(1.04, 0.94, 0.92);
    const collar = new THREE.Mesh(collarGeo, scarfMat);
    collar.rotation.x = Math.PI / 2 + 0.14;
    scarfGroup.add(collar);

    // Golden pearl clasp (viewer's right side of neck)
    const clasp = new THREE.Mesh(
      new THREE.SphereGeometry(0.105, 20, 16),
      goldPearlMat
    );
    clasp.position.set(0.37, -0.08, 0.56);
    scarfGroup.add(clasp);

    // Two fluttering ribbon tails from clasp
    const ribbonPivot = new THREE.Group();
    ribbonPivot.position.set(0.39, -0.09, 0.52);
    scarfGroup.add(ribbonPivot);

    const makeRibbon = (w: number, len: number, rz: number, ry: number) => {
      const rShape = new THREE.Shape();
      rShape.moveTo(0, 0);
      rShape.quadraticCurveTo(w, -len * 0.45, w * 0.25, -len);
      rShape.quadraticCurveTo(-w * 0.45, -len * 0.55, 0, 0);
      const rGeo = new THREE.ExtrudeGeometry(rShape, {
        depth: 0.03,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.012,
        bevelSegments: 4,
      });
      const rMesh = new THREE.Mesh(rGeo, scarfMat);
      rMesh.rotation.set(0.12, ry, rz);
      return rMesh;
    };

    const ribbonLong = makeRibbon(0.2, 0.58, 0.16, 0.25);
    const ribbonSide = makeRibbon(0.22, 0.52, 1.05, 0.35);
    ribbonPivot.add(ribbonLong);
    ribbonPivot.add(ribbonSide);

    // ==================== HEAD GROUP ====================
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.45, 0.02);
    mascotRig.add(headGroup);

    // Slightly egg-shaped plush head (fuller cheeks, gently tapered crown)
    const headGeo = new THREE.SphereGeometry(0.86, 40, 32);
    const headPos = headGeo.attributes.position;
    for (let i = 0; i < headPos.count; i++) {
      const vx = headPos.getX(i);
      const vy = headPos.getY(i);
      const vz = headPos.getZ(i);
      const t = (vy + 0.86) / 1.72; // 0 at bottom, 1 at top
      const widthMod = 1.06 - t * 0.16; // wider cheeks, narrower top
      headPos.setXYZ(i, vx * widthMod, vy * 0.96, vz * 0.95);
    }
    headGeo.computeVertexNormals();
    const headMesh = new THREE.Mesh(headGeo, plushMat);
    headGroup.add(headMesh);

    // 3-tuft soft feather crest on top of head
    const crestGroup = new THREE.Group();
    crestGroup.position.set(0.02, 0.78, -0.02);
    headGroup.add(crestGroup);

    const tufts = [
      { x: -0.18, y: 0.14, z: 0.03, sx: 0.14, sy: 0.24, sz: 0.13, rz: 0.62 },
      { x: 0.02, y: 0.28, z: 0.0, sx: 0.17, sy: 0.34, sz: 0.16, rz: -0.14 },
      { x: 0.22, y: 0.18, z: -0.02, sx: 0.15, sy: 0.26, sz: 0.14, rz: -0.68 },
    ];
    for (const tf of tufts) {
      const tGeo = new THREE.SphereGeometry(1, 20, 16);
      tGeo.scale(tf.sx, tf.sy, tf.sz);
      const tMesh = new THREE.Mesh(tGeo, plushMat);
      tMesh.position.set(tf.x, tf.y, tf.z);
      tMesh.rotation.z = tf.rz;
      crestGroup.add(tMesh);
    }

    // Golden Rising-Sun Hairpin (Yaung Ni signature!)
    const sunPin = new THREE.Group();
    sunPin.position.set(0.32, 0.57, 0.56);
    sunPin.rotation.set(-0.42, 0.34, -0.26);
    headGroup.add(sunPin);

    const sunDomeGeo = new THREE.SphereGeometry(
      0.17,
      20,
      14,
      0,
      Math.PI * 2,
      0,
      Math.PI / 2
    );
    sunDomeGeo.scale(1.25, 0.78, 0.45);
    const sunDome = new THREE.Mesh(sunDomeGeo, sunMat);
    sunPin.add(sunDome);

    // 5 golden rays fanning above the sun dome
    const rayAngles = [-0.95, -0.48, 0, 0.48, 0.95];
    for (const ang of rayAngles) {
      const ray = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.022, 0.075, 6, 10),
        sunMat
      );
      ray.position.set(Math.sin(ang) * 0.24, Math.cos(ang) * 0.2 + 0.03, 0);
      ray.rotation.z = -ang;
      sunPin.add(ray);
    }

    // ==================== EYES, BROWS & BLUSH ====================
    const openEyesGroup = new THREE.Group();
    headGroup.add(openEyesGroup);

    const buildOpenEye = (side: -1 | 1) => {
      const eye = new THREE.Group();
      eye.position.set(side * 0.34, 0.03, 0.72);
      eye.rotation.y = side * 0.24;

      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.155, 24, 20),
        eyeDarkMat
      );
      ball.scale.set(0.95, 1.08, 0.65);
      eye.add(ball);

      // Large bright catchlight
      const dot1 = new THREE.Mesh(
        new THREE.SphereGeometry(0.044, 12, 10),
        catchlightMat
      );
      dot1.position.set(0.042, 0.055, 0.085);
      eye.add(dot1);

      // Tiny secondary catchlight
      const dot2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.02, 10, 8),
        catchlightMat
      );
      dot2.position.set(-0.048, -0.055, 0.09);
      eye.add(dot2);

      // Upper lash flick
      const lash = buildArcTube(
        [
          new THREE.Vector3(-side * 0.12, 0.11, 0.04),
          new THREE.Vector3(0, 0.165, 0.05),
          new THREE.Vector3(side * 0.155, 0.10, 0.02),
          new THREE.Vector3(side * 0.21, 0.13, -0.01),
        ],
        0.014,
        browMat
      );
      eye.add(lash);

      return eye;
    };

    const leftOpenEye = buildOpenEye(-1);
    const rightOpenEye = buildOpenEye(1);
    openEyesGroup.add(leftOpenEye);
    openEyesGroup.add(rightOpenEye);

    // Happy arched eyes (^ ^ for celebrate)
    const happyEyesGroup = new THREE.Group();
    happyEyesGroup.visible = false;
    headGroup.add(happyEyesGroup);

    for (const side of [-1, 1] as const) {
      const arc = buildArcTube(
        [
          new THREE.Vector3(side * 0.18, -0.02, 0.76),
          new THREE.Vector3(side * 0.33, 0.11, 0.78),
          new THREE.Vector3(side * 0.49, 0.01, 0.70),
        ],
        0.028,
        browMat
      );
      happyEyesGroup.add(arc);
    }

    // Peaceful closed eyes (v v for heart pose & blink)
    const closedEyesGroup = new THREE.Group();
    closedEyesGroup.visible = false;
    headGroup.add(closedEyesGroup);

    for (const side of [-1, 1] as const) {
      const arc = buildArcTube(
        [
          new THREE.Vector3(side * 0.18, 0.02, 0.77),
          new THREE.Vector3(side * 0.33, -0.06, 0.78),
          new THREE.Vector3(side * 0.49, 0.03, 0.70),
        ],
        0.026,
        browMat
      );
      closedEyesGroup.add(arc);
    }

    // Eyebrows
    const leftBrow = buildArcTube(
      [
        new THREE.Vector3(-0.46, 0.26, 0.65),
        new THREE.Vector3(-0.33, 0.34, 0.71),
        new THREE.Vector3(-0.20, 0.31, 0.74),
      ],
      0.018,
      browMat
    );
    const rightBrow = buildArcTube(
      [
        new THREE.Vector3(0.20, 0.31, 0.74),
        new THREE.Vector3(0.33, 0.34, 0.71),
        new THREE.Vector3(0.46, 0.26, 0.65),
      ],
      0.018,
      browMat
    );
    headGroup.add(leftBrow);
    headGroup.add(rightBrow);

    // Rosy cheek blushes
    for (const side of [-1, 1] as const) {
      const blush = new THREE.Mesh(
        new THREE.PlaneGeometry(0.34, 0.24),
        blushMat
      );
      blush.position.set(side * 0.54, -0.13, 0.68);
      blush.rotation.y = side * 0.56;
      blush.rotation.x = 0.08;
      headGroup.add(blush);
    }

    // ==================== BEAK (UPPER + ANIMATED LOWER) ====================
    const beakGroup = new THREE.Group();
    beakGroup.position.set(0, -0.09, 0.80);
    headGroup.add(beakGroup);

    const upperBeakGeo = new THREE.ConeGeometry(0.145, 0.24, 18);
    upperBeakGeo.rotateX(Math.PI / 2);
    upperBeakGeo.scale(1.08, 0.62, 0.85);
    const upperBeak = new THREE.Mesh(upperBeakGeo, beakMat);
    upperBeak.position.set(0, 0.025, 0.05);
    beakGroup.add(upperBeak);

    const lowerBeakPivot = new THREE.Group();
    lowerBeakPivot.position.set(0, -0.015, 0.0);
    beakGroup.add(lowerBeakPivot);

    const lowerBeakGeo = new THREE.SphereGeometry(0.095, 18, 14);
    lowerBeakGeo.scale(0.92, 0.46, 0.98);
    const lowerBeak = new THREE.Mesh(lowerBeakGeo, beakMat);
    lowerBeak.position.set(0, -0.025, 0.042);
    lowerBeakPivot.add(lowerBeak);

    // Mouth interior + pink tongue (visible when lower beak opens)
    const mouthCavity = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 14, 12),
      mouthInnerMat
    );
    mouthCavity.scale.set(0.95, 0.72, 0.6);
    mouthCavity.position.set(0, -0.01, 0.035);
    lowerBeakPivot.add(mouthCavity);

    const tongue = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 14, 12),
      tongueMat
    );
    tongue.scale.set(0.9, 0.45, 0.9);
    tongue.position.set(0, -0.03, 0.06);
    lowerBeakPivot.add(tongue);

    // ==================== WINGS & FEET ====================
    const leftWingPivot = new THREE.Group();
    leftWingPivot.position.set(-0.68, -0.26, 0.06);
    leftWingPivot.add(buildWing(-1, plushMat));
    mascotRig.add(leftWingPivot);

    const rightWingPivot = new THREE.Group();
    rightWingPivot.position.set(0.68, -0.26, 0.06);
    rightWingPivot.add(buildWing(1, plushMat));
    mascotRig.add(rightWingPivot);

    const leftFootPivot = new THREE.Group();
    leftFootPivot.position.set(-0.34, -1.21, 0.1);
    leftFootPivot.add(buildFoot(footMat));
    mascotRig.add(leftFootPivot);

    const rightFootPivot = new THREE.Group();
    rightFootPivot.position.set(0.34, -1.21, 0.1);
    rightFootPivot.add(buildFoot(footMat));
    mascotRig.add(rightFootPivot);

    // ==================== POSE-SPECIFIC PROPS ====================
    const heartProp = buildHeartProp(heartMat);
    heartProp.position.set(0, -0.44, 0.72);
    heartProp.scale.setScalar(0.001);
    mascotRig.add(heartProp);

    const { group: sproutProp, leavesGroup: sproutLeaves } =
      buildSproutProp(plushBump);
    sproutProp.position.set(0, -0.58, 0.76);
    sproutProp.scale.setScalar(0.001);
    mascotRig.add(sproutProp);

    const bookProp = buildBookProp(sunMat);
    bookProp.position.set(0, -0.50, 0.80);
    bookProp.rotation.x = -0.22;
    bookProp.scale.setScalar(0.001);
    mascotRig.add(bookProp);

    const sparkleStar = buildSparkleStar(sunMat);
    sparkleStar.position.set(0.95, 0.92, 0.12);
    sparkleStar.scale.setScalar(0.001);
    mascotRig.add(sparkleStar);

    const waveAccents = buildWaveAccents(sunMat);
    waveAccents.position.set(-1.18, 0.42, 0.16);
    waveAccents.scale.setScalar(0.001);
    mascotRig.add(waveAccents);

    // ==================== FLOATING SUNRISE MOTES ====================
    const moteCount = 20;
    const motePositions = new Float32Array(moteCount * 3);
    const moteSeeds = new Float32Array(moteCount);
    for (let i = 0; i < moteCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 1.05 + Math.random() * 0.95;
      motePositions[i * 3] = Math.cos(ang) * rad;
      motePositions[i * 3 + 1] = -1.1 + Math.random() * 2.6;
      motePositions[i * 3 + 2] = Math.sin(ang) * rad;
      moteSeeds[i] = Math.random() * Math.PI * 2;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(motePositions, 3)
    );
    const moteMat = new THREE.PointsMaterial({
      size: 0.11,
      map: moteTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // ==================== POINTER GAZE & TAP-VS-DRAG ====================
    let pointerX = 0;
    let pointerY = 0;
    let isPointerDown = false;
    let downX = 0;
    let downY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };

    const handlePointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };

    const handlePointerDown = (e: PointerEvent) => {
      isPointerDown = true;
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isPointerDown) return;
      isPointerDown = false;
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) {
        setHasInteracted(true);
      } else {
        tapPopRef.current = 1.0;
        if (onTapRef.current) onTapRef.current();
      }
    };

    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerleave", handlePointerLeave);
    canvas.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);

    // Responsive resizing
    resizeObserver = new ResizeObserver((entries) => {
      if (disposed || !renderer) return;
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 1);
        const h = Math.max(entry.contentRect.height, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    // ==================== ANIMATION LOOP ====================
    const clock = new THREE.Clock();
    let elapsed = 0;
    let nextBlinkAt = 2.6;
    let blinkProgress = 0;

    const lerp = (curr: number, target: number, alpha: number) =>
      curr + (target - curr) * alpha;

    setReady(true);

    const animate = () => {
      if (disposed || !renderer) return;
      rafId = window.requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.05);
      elapsed += prefersReducedMotion ? delta * 0.25 : delta;
      const smooth = Math.min(1, delta * 7.5);
      const currentPose = poseRef.current;

      // Tap / pose-change squash-and-stretch spring
      if (tapPopRef.current > 0.001) {
        tapPopRef.current = Math.max(0, tapPopRef.current - delta * 3.8);
      }
      const popBounce = Math.sin(tapPopRef.current * Math.PI) * 0.11;

      // Natural blinking timer
      if (elapsed >= nextBlinkAt) {
        blinkProgress = 1.0;
        nextBlinkAt = elapsed + 3.0 + Math.random() * 2.6;
      }
      if (blinkProgress > 0) {
        blinkProgress = Math.max(0, blinkProgress - delta * 6.5);
      }
      const isBlinking = blinkProgress > 0.35;

      // Eye expression state
      if (currentPose === "celebrate") {
        openEyesGroup.visible = false;
        happyEyesGroup.visible = true;
        closedEyesGroup.visible = false;
      } else if (currentPose === "heart" || isBlinking) {
        openEyesGroup.visible = false;
        happyEyesGroup.visible = false;
        closedEyesGroup.visible = true;
      } else {
        openEyesGroup.visible = true;
        happyEyesGroup.visible = false;
        closedEyesGroup.visible = false;
      }

      // Compute pose targets
      let rigY = Math.sin(elapsed * 2.2) * 0.035;
      let rigTiltZ = Math.sin(elapsed * 1.1) * 0.025;
      let headRotX = pointerY * -0.14;
      let headRotY = pointerX * 0.22;
      let headRotZ = 0;
      let mouthOpen = 0.05; // closed smile default

      // Left wing (viewer's left, x < 0), Right wing (viewer's right, x > 0)
      let lwZ = 0.72;
      let lwY = 0.12;
      let lwX = 0.0;
      let rwZ = -0.72;
      let rwY = -0.12;
      let rwX = 0.0;

      // Feet
      let lfX = 0;
      let rfX = 0;
      let lfY = -1.21;
      let rfY = -1.21;
      let lfZ = 0.1;
      let rfZ = 0.1;

      // Prop scales
      let heartScale = 0.001;
      let sproutScale = 0.001;
      let bookScale = 0.001;
      let starScale = 0.001;
      let waveAccentScale = 0.001;

      switch (currentPose) {
        case "wave": {
          mouthOpen = 0.42 + Math.sin(elapsed * 4.5) * 0.05;
          headRotZ = -0.07 + Math.sin(elapsed * 2.0) * 0.03;
          // Left wing raised high & waving cheerfully
          lwZ = -0.58 + Math.sin(elapsed * 7.2) * 0.22;
          lwY = -0.18;
          lwX = 0.12;
          // Right wing resting comfortably down
          rwZ = -1.05 + Math.sin(elapsed * 2.2) * 0.04;
          rwY = -0.08;
          waveAccentScale = 1.0 + Math.sin(elapsed * 7.2) * 0.1;
          break;
        }
        case "welcome": {
          mouthOpen = 0.46;
          rigY += Math.abs(Math.sin(elapsed * 2.8)) * 0.045;
          headRotZ = 0.06 + Math.sin(elapsed * 1.8) * 0.03;
          // Both wings spread wide in warm greeting
          lwZ = -0.32 + Math.sin(elapsed * 4.2) * 0.11;
          lwY = 0.18;
          rwZ = 0.32 - Math.sin(elapsed * 4.2) * 0.11;
          rwY = -0.18;
          break;
        }
        case "heart": {
          mouthOpen = 0.04;
          headRotX = 0.08 + pointerY * -0.06;
          headRotZ = Math.sin(elapsed * 1.5) * 0.035;
          // Both wings wrap forward hugging the plush heart
          lwZ = 0.22;
          lwY = 1.08;
          lwX = 0.18;
          rwZ = -0.22;
          rwY = -1.08;
          rwX = 0.18;
          heartScale = 0.94 + Math.sin(elapsed * 3.4) * 0.055;
          break;
        }
        case "sprout": {
          mouthOpen = 0.08;
          rigY = -0.10 + Math.sin(elapsed * 1.9) * 0.02;
          headRotX = 0.14 + pointerY * -0.08;
          headRotZ = -0.04;
          // Wings curl forward gently holding the ceramic sprout pot
          lwZ = 0.28;
          lwY = 1.04;
          lwX = 0.22;
          rwZ = -0.28;
          rwY = -1.04;
          rwX = 0.22;
          // Seated feet tilted forward/up
          lfX = -1.05;
          rfX = -1.05;
          lfY = -1.05;
          rfY = -1.05;
          lfZ = 0.42;
          rfZ = 0.42;
          sproutScale = 1.0;
          break;
        }
        case "read": {
          mouthOpen = 0.05;
          rigY = -0.10 + Math.sin(elapsed * 1.6) * 0.018;
          // Eyes/head gently scanning across the book pages
          headRotX = 0.18 + pointerY * -0.05;
          headRotY = Math.sin(elapsed * 1.4) * 0.14 + pointerX * 0.08;
          // Wings wrap forward holding the open golden book
          lwZ = 0.24;
          lwY = 0.96;
          lwX = 0.18;
          rwZ = -0.24;
          rwY = -0.96;
          rwX = 0.18;
          // Seated feet
          lfX = -1.05;
          rfX = -1.05;
          lfY = -1.05;
          rfY = -1.05;
          lfZ = 0.42;
          rfZ = 0.42;
          bookScale = 1.0;
          break;
        }
        case "celebrate": {
          mouthOpen = 0.56;
          // Joyful celebratory hop!
          const hop = Math.abs(Math.sin(elapsed * 4.4));
          rigY = 0.06 + hop * 0.18;
          rigTiltZ = Math.sin(elapsed * 4.4) * 0.08;
          headRotZ = Math.sin(elapsed * 4.4) * 0.07;
          // Both wings thrown high in the air
          lwZ = -0.72 + Math.sin(elapsed * 8.8) * 0.14;
          lwY = 0.15;
          rwZ = 0.72 - Math.sin(elapsed * 8.8) * 0.14;
          rwY = -0.15;
          // Left foot kicked up playfully
          lfX = -0.82 - hop * 0.25;
          lfY = -1.04;
          lfZ = 0.34;
          rfX = 0.18;
          starScale = 1.0 + Math.sin(elapsed * 5.0) * 0.12;
          break;
        }
      }

      // Apply smooth interpolated transforms
      mascotRig.position.y = lerp(mascotRig.position.y, rigY + popBounce * 0.5, smooth);
      mascotRig.rotation.z = lerp(mascotRig.rotation.z, rigTiltZ, smooth);
      const sx = 1 + popBounce * 0.55;
      const sy = 1 - popBounce * 0.35 + Math.sin(elapsed * 2.2) * 0.012;
      mascotRig.scale.set(
        lerp(mascotRig.scale.x, sx, smooth * 1.4),
        lerp(mascotRig.scale.y, sy, smooth * 1.4),
        lerp(mascotRig.scale.z, sx, smooth * 1.4)
      );

      headGroup.rotation.x = lerp(headGroup.rotation.x, headRotX, smooth);
      headGroup.rotation.y = lerp(headGroup.rotation.y, headRotY, smooth);
      headGroup.rotation.z = lerp(headGroup.rotation.z, headRotZ, smooth);

      // Subtle crest secondary bounce
      crestGroup.rotation.z = Math.sin(elapsed * 2.6 - 0.5) * 0.055;

      // Scarf ribbon gentle flutter
      ribbonPivot.rotation.z = Math.sin(elapsed * 2.4) * 0.09;
      ribbonPivot.rotation.x = Math.cos(elapsed * 1.9) * 0.06;

      // Beak open/close
      lowerBeakPivot.rotation.x = lerp(lowerBeakPivot.rotation.x, mouthOpen, smooth);
      mouthCavity.visible = lowerBeakPivot.rotation.x > 0.14;
      tongue.visible = lowerBeakPivot.rotation.x > 0.14;

      // Wings
      leftWingPivot.rotation.x = lerp(leftWingPivot.rotation.x, lwX, smooth);
      leftWingPivot.rotation.y = lerp(leftWingPivot.rotation.y, lwY, smooth);
      leftWingPivot.rotation.z = lerp(leftWingPivot.rotation.z, lwZ, smooth);

      rightWingPivot.rotation.x = lerp(rightWingPivot.rotation.x, rwX, smooth);
      rightWingPivot.rotation.y = lerp(rightWingPivot.rotation.y, rwY, smooth);
      rightWingPivot.rotation.z = lerp(rightWingPivot.rotation.z, rwZ, smooth);

      // Feet
      leftFootPivot.rotation.x = lerp(leftFootPivot.rotation.x, lfX, smooth);
      leftFootPivot.position.y = lerp(leftFootPivot.position.y, lfY, smooth);
      leftFootPivot.position.z = lerp(leftFootPivot.position.z, lfZ, smooth);

      rightFootPivot.rotation.x = lerp(rightFootPivot.rotation.x, rfX, smooth);
      rightFootPivot.position.y = lerp(rightFootPivot.position.y, rfY, smooth);
      rightFootPivot.position.z = lerp(rightFootPivot.position.z, rfZ, smooth);

      // Smoothly pop props in/out
      const updatePropScale = (obj: THREE.Object3D, target: number) => {
        const next = lerp(obj.scale.x, target, smooth * 1.25);
        obj.scale.setScalar(next);
        obj.visible = next > 0.02;
      };
      updatePropScale(heartProp, heartScale);
      updatePropScale(sproutProp, sproutScale);
      updatePropScale(bookProp, bookScale);
      updatePropScale(sparkleStar, starScale);
      updatePropScale(waveAccents, waveAccentScale);

      // Secondary prop motion
      if (sproutProp.visible) {
        sproutLeaves.rotation.z = Math.sin(elapsed * 2.8) * 0.09;
      }
      if (sparkleStar.visible) {
        sparkleStar.rotation.y = elapsed * 2.2;
        sparkleStar.position.y = 0.92 + Math.sin(elapsed * 4.4) * 0.08;
      }

      // Ground shadow subtly shrinks when Ni-Ni hops
      const shadowScale = Math.max(0.72, 1.0 - Math.max(0, mascotRig.position.y) * 0.65);
      shadowPlane.scale.set(shadowScale, shadowScale, 1);

      // Animate floating sunrise motes
      const posAttr = moteGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < moteCount; i++) {
        let y = posAttr.getY(i) + delta * 0.13;
        if (y > 1.65) y = -1.1;
        const seed = moteSeeds[i];
        posAttr.setY(i, y);
        posAttr.setX(
          i,
          posAttr.getX(i) + Math.sin(elapsed * 0.9 + seed) * delta * 0.035
        );
      }
      posAttr.needsUpdate = true;
      motes.rotation.y = elapsed * 0.08;

      if (controls) {
        controls.update();
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      if (controls) controls.dispose();

      plushBump.dispose();
      blushTex.dispose();
      shadowTex.dispose();
      moteTex.dispose();
      moteGeo.dispose();
      moteMat.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else if (obj.material) {
            obj.material.dispose();
          }
        }
      });

      if (renderer) {
        renderer.dispose();
        if (canvas.parentElement === container) {
          container.removeChild(canvas);
        }
      }
    };
  }, [interactive]);

  const fallbackImg = `/images/nini/${pose}.png`;

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={ariaLabel}
      className={`relative select-none ${
        interactive ? "cursor-grab active:cursor-grabbing" : ""
      } ${className}`}
      style={{ background: "transparent" }}
    >
      {/* 2D brand PNG acts as instant placeholder & graceful WebGL fallback */}
      {(!ready || failed) && (
        <img
          src={fallbackImg}
          alt={ariaLabel}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        />
      )}

      {showHint && interactive && ready && !failed && !hasInteracted && (
        <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-white/80 backdrop-blur-sm border border-[#EEDBC6] text-[10px] font-semibold text-heading/80 shadow-sm whitespace-nowrap">
          Tap for pose • Drag to spin 3D
        </span>
      )}
    </div>
  );
}
