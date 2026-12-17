"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export interface FlowerGrowthCanvasProps {
  /** Number of completed skills / steps (0..totalSteps) */
  step: number;
  /** Total number of steps to reach full bloom */
  totalSteps: number;
  /** Optional className for sizing/positioning the transparent container */
  className?: string;
  /** Allow horizontal drag-to-rotate with pointer */
  interactive?: boolean;
  /** Increment to replay the growth animation from seed up to current step */
  replayTrigger?: number;
  /** Show subtle drag hint badge on hover */
  showHint?: boolean;
  /** Accessible label */
  ariaLabel?: string;
}

const FALLBACK_STAGE_IMAGES = [
  "/images/growth/01-Seed.webp",
  "/images/growth/02-Sprout.webp",
  "/images/growth/03-Leaves.webp",
  "/images/growth/04-Bud.webp",
  "/images/growth/05-Opening.webp",
  "/images/growth/06-Full-Bloom.webp",
];

/**
 * Maps a discrete (step, totalSteps) pair to a normalized 0..1 progress
 * along the 6-second Seed-to-Flower GLB animation clip.
 */
function computeTargetTime(step: number, totalSteps: number, duration: number): number {
  const safeTotal = Math.max(1, totalSteps);
  const clampedStep = Math.max(0, Math.min(step, safeTotal));
  const ratio = clampedStep / safeTotal;

  // Keep a small offset at step 0 so the seed sits cleanly above the soil,
  // and stop just shy of clip end so LoopOnce clamping never wraps to frame 0.
  const startOffset = Math.min(0.32, duration * 0.055);
  const endTime = Math.max(startOffset, duration - 0.02);

  if (clampedStep === 0) return startOffset;
  if (clampedStep >= safeTotal) return endTime;

  return startOffset + ratio * (endTime - startOffset);
}

export function FlowerGrowthCanvas({
  step,
  totalSteps,
  className = "w-full h-64",
  interactive = true,
  replayTrigger = 0,
  showHint = false,
  ariaLabel = "3D plant growth animation",
}: FlowerGrowthCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const targetTimeRef = useRef<number>(0.32);
  const currentTimeRef = useRef<number>(0.32);
  const durationRef = useRef<number>(6);
  const hasMountedModelRef = useRef<boolean>(false);

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const fallbackImage = useMemo(() => {
    const safeTotal = Math.max(1, totalSteps);
    const ratio = Math.max(0, Math.min(step, safeTotal)) / safeTotal;
    const idx = Math.min(
      FALLBACK_STAGE_IMAGES.length - 1,
      Math.round(ratio * (FALLBACK_STAGE_IMAGES.length - 1))
    );
    return FALLBACK_STAGE_IMAGES[idx];
  }, [step, totalSteps]);

  // Update target animation timestamp whenever step/totalSteps changes
  useEffect(() => {
    const nextTarget = computeTargetTime(step, totalSteps, durationRef.current);
    targetTimeRef.current = nextTarget;
  }, [step, totalSteps]);

  // Optional replay from seed (0s) up to the current target step
  useEffect(() => {
    if (replayTrigger > 0 && hasMountedModelRef.current) {
      currentTimeRef.current = 0.05;
      targetTimeRef.current = computeTargetTime(
        step,
        totalSteps,
        durationRef.current
      );
    }
  }, [replayTrigger, step, totalSteps]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let controls: OrbitControls | null = null;
    let resizeObserver: ResizeObserver | null = null;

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

    // Transparent background (alpha = 0)
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.background = "transparent";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 100);
    camera.position.set(0, 1.4, 4.2);

    // Warm, balanced studio lighting with no environment background
    const hemiLight = new THREE.HemisphereLight(0xfff7ec, 0x8f6b54, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e2, 1.75);
    keyLight.position.set(3.5, 5.5, 4.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffdfc4, 0.8);
    fillLight.position.set(-4, 2.5, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffe7bd, 0.6);
    rimLight.position.set(0, 3.5, -4.5);
    scene.add(rimLight);

    if (interactive) {
      controls = new OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.minPolarAngle = Math.PI * 0.28;
      controls.maxPolarAngle = Math.PI * 0.56;
    }

    const pivot = new THREE.Group();
    scene.add(pivot);

    // Subtle grounded contact shadow beneath the plant
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext("2d");
    if (sCtx) {
      const grad = sCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
      grad.addColorStop(0, "rgba(122, 74, 34, 0.28)");
      grad.addColorStop(0.55, "rgba(122, 74, 34, 0.1)");
      grad.addColorStop(1, "rgba(122, 74, 34, 0)");
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, 1.8),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.005;
    pivot.add(shadowPlane);

    // Warm floating sunrise pollen motes in 3D space
    const moteCount = 26;
    const motePositions = new Float32Array(moteCount * 3);
    const moteSeeds = new Float32Array(moteCount);
    for (let i = 0; i < moteCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.45 + Math.random() * 1.15;
      motePositions[i * 3] = Math.cos(angle) * radius;
      motePositions[i * 3 + 1] = 0.15 + Math.random() * 2.1;
      motePositions[i * 3 + 2] = Math.sin(angle) * radius;
      moteSeeds[i] = Math.random() * Math.PI * 2;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));

    const moteCanvas = document.createElement("canvas");
    moteCanvas.width = 32;
    moteCanvas.height = 32;
    const mCtx = moteCanvas.getContext("2d");
    if (mCtx) {
      const mGrad = mCtx.createRadialGradient(16, 16, 1, 16, 16, 15);
      mGrad.addColorStop(0, "rgba(255, 245, 200, 1)");
      mGrad.addColorStop(0.45, "rgba(255, 178, 46, 0.72)");
      mGrad.addColorStop(1, "rgba(255, 178, 46, 0)");
      mCtx.fillStyle = mGrad;
      mCtx.fillRect(0, 0, 32, 32);
    }
    const moteTex = new THREE.CanvasTexture(moteCanvas);
    const moteMat = new THREE.PointsMaterial({
      size: 0.09,
      map: moteTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    let mixer: THREE.AnimationMixer | null = null;
    let action: THREE.AnimationAction | null = null;
    let isPointerDragging = false;

    const onPointerDown = () => {
      isPointerDragging = true;
      setHasInteracted(true);
    };
    const onPointerUp = () => {
      isPointerDragging = false;
    };

    if (interactive) {
      canvas.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointerup", onPointerUp);
    }

    const loader = new GLTFLoader();
    loader.load(
      "/models/Seed-to-Flower.glb",
      (gltf) => {
        if (disposed) return;

        const model = gltf.scene;
        pivot.add(model);

        if (gltf.animations && gltf.animations.length > 0) {
          const clip = gltf.animations[0];
          durationRef.current = clip.duration || 6;

          mixer = new THREE.AnimationMixer(model);
          action = mixer.clipAction(clip);
          action.setLoop(THREE.LoopOnce, 1);
          action.clampWhenFinished = true;
          action.play();

          // Frame the camera using the Full Bloom pose so the flower never clips
          const fullBloomTime = Math.max(0.1, durationRef.current - 0.02);
          mixer.setTime(fullBloomTime);
          model.updateMatrixWorld(true);

          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          // Center horizontally and sit base cleanly at y = 0
          model.position.x -= center.x;
          model.position.z -= center.z;
          model.position.y -= box.min.y;

          const maxDim = Math.max(size.x, size.y, size.z, 0.5);
          const fovRad = (camera.fov * Math.PI) / 180;
          const fitDistance = (maxDim / 2) / Math.tan(fovRad / 2) * 1.24;
          const targetY = size.y * 0.48;

          // Scale ground shadow and motes to match model dimensions
          const shadowScale = Math.max(0.7, Math.max(size.x, size.z) * 1.15);
          shadowPlane.scale.set(shadowScale, shadowScale, 1);
          motes.scale.setScalar(Math.max(0.75, maxDim * 0.65));

          camera.position.set(0, targetY + size.y * 0.08, fitDistance);
          camera.lookAt(0, targetY, 0);
          if (controls) {
            controls.target.set(0, targetY, 0);
            controls.update();
          }

          // Start slightly earlier than the current step so it gives a gentle
          // initial grow-in on mount, then settles on the exact current step.
          const initialTarget = computeTargetTime(
            step,
            totalSteps,
            durationRef.current
          );
          targetTimeRef.current = initialTarget;
          currentTimeRef.current = Math.max(0.08, initialTarget - 0.55);
          mixer.setTime(currentTimeRef.current);
          hasMountedModelRef.current = true;
        }

        setReady(true);
      },
      undefined,
      () => {
        if (!disposed) setFailed(true);
      }
    );

    // Handle responsive container resizing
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

    const clock = new THREE.Clock();
    let elapsed = 0;

    const animate = () => {
      if (disposed || !renderer) return;
      rafId = window.requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.05);
      elapsed += delta;

      if (mixer && action) {
        const diff = targetTimeRef.current - currentTimeRef.current;
        if (Math.abs(diff) > 0.002) {
          // Smooth, organic growth interpolation
          const stepDelta = diff * Math.min(1, delta * 3.4);
          currentTimeRef.current += stepDelta;
          mixer.setTime(currentTimeRef.current);
        }
      }

      // Gentle alive sway when user is not dragging
      if (!isPointerDragging) {
        pivot.rotation.y = Math.sin(elapsed * 0.7) * 0.18;
      }

      // Animate floating sunrise pollen motes
      const posAttr = moteGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < moteCount; i++) {
        let y = posAttr.getY(i) + delta * 0.14;
        if (y > 2.35) y = 0.15;
        const seed = moteSeeds[i];
        posAttr.setY(i, y);
        posAttr.setX(i, posAttr.getX(i) + Math.sin(elapsed * 0.9 + seed) * delta * 0.04);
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
      if (interactive) {
        canvas.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointerup", onPointerUp);
      }
      if (controls) controls.dispose();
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
    // We intentionally initialize the Three.js scene once per mount/interactive mode;
    // step & totalSteps updates are driven smoothly via refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactive]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={ariaLabel}
      className={`relative select-none ${interactive ? "cursor-grab active:cursor-grabbing" : ""} ${className}`}
      style={{ background: "transparent" }}
    >
      {/* Transparent WebP stage image acts as instant placeholder & WebGL fallback */}
      {(!ready || failed) && (
        <img
          src={fallbackImage}
          alt={ariaLabel}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none transition-opacity duration-300"
        />
      )}

      {showHint && interactive && ready && !failed && !hasInteracted && (
        <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-white/80 backdrop-blur-sm border border-[#EEDBC6] text-[10px] font-semibold text-heading/80 shadow-sm whitespace-nowrap">
          Drag to rotate 360°
        </span>
      )}
    </div>
  );
}
