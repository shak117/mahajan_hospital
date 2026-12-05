import React, { useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { PerspectiveCamera } from 'three';
import { MedicalSceneObjects } from './MedicalSceneObjects';

interface HospitalHeroCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  containerSize: { width: number; height: number };
  isActive: boolean;
  onReady: () => void;
  onContextLost: () => void;
  onContextRestored: () => void;
}

/**
 * Keeps the Three.js renderer, pixel ratio, camera aspect ratio, and projection
 * matrix synchronized with container ResizeObserver changes and WebGL context events.
 */
const ResponsiveSceneSync: React.FC<{
  containerSize: { width: number; height: number };
  onReady: () => void;
  onContextLost: () => void;
  onContextRestored: () => void;
}> = ({ containerSize, onReady, onContextLost, onContextRestored }) => {
  const { gl, camera, setSize, invalidate } = useThree();

  // Sync renderer & camera whenever container dimensions change
  useEffect(() => {
    const { width, height } = containerSize;
    if (width <= 0 || height <= 0) return;

    const maxDpr = width < 768 ? 1.5 : 1.75;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

    gl.setPixelRatio(dpr);
    setSize(width, height, false);

    if (camera instanceof PerspectiveCamera) {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    invalidate();
  }, [containerSize, gl, camera, setSize, invalidate]);

  // Observe parent container directly as an extra safeguard for DevTools / CSS transitions
  useEffect(() => {
    const parent = gl.domElement.parentElement;
    if (!parent || typeof ResizeObserver === 'undefined') return undefined;

    const syncFromParent = () => {
      const rect = parent.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      const maxDpr = w < 768 ? 1.5 : 1.75;
      gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      setSize(w, h, false);
      if (camera instanceof PerspectiveCamera) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      invalidate();
    };

    const observer = new ResizeObserver(syncFromParent);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [gl, camera, setSize, invalidate]);

  // Handle WebGL context loss and restoration cleanly without leaking listeners
  useEffect(() => {
    const canvasEl = gl.domElement;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onContextLost();
    };

    const handleContextRestored = () => {
      const parent = canvasEl.parentElement;
      if (parent) {
        const rect = parent.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setSize(Math.round(rect.width), Math.round(rect.height), false);
          if (camera instanceof PerspectiveCamera) {
            camera.aspect = rect.width / rect.height;
            camera.updateProjectionMatrix();
          }
        }
      }
      onContextRestored();
      onReady();
      invalidate();
    };

    canvasEl.addEventListener('webglcontextlost', handleContextLost);
    canvasEl.addEventListener('webglcontextrestored', handleContextRestored);

    return () => {
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);
      canvasEl.removeEventListener('webglcontextrestored', handleContextRestored);
    };
  }, [gl, camera, setSize, invalidate, onReady, onContextLost, onContextRestored]);

  return null;
};

/**
 * Stable React Three Fiber Canvas across mobile, tablet, and desktop.
 * Pointer events are disabled so hero text, buttons, navbar, and chatbot stay unaffected.
 */
const HospitalHeroCanvas: React.FC<HospitalHeroCanvasProps> = ({
  scrollProgressRef,
  pointerRef,
  containerSize,
  isActive,
  onReady,
  onContextLost,
  onContextRestored,
}) => {
  return (
    <Canvas
      className="w-full h-full pointer-events-none"
      style={{ width: '100%', height: '100%', display: 'block' }}
      dpr={[1, 1.75]}
      frameloop={isActive ? 'always' : 'demand'}
      camera={{ position: [0, 0.12, 7.2], fov: 42, near: 0.1, far: 35 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        stencil: false,
      }}
      onCreated={() => {
        onReady();
      }}
    >
      <ResponsiveSceneSync
        containerSize={containerSize}
        onReady={onReady}
        onContextLost={onContextLost}
        onContextRestored={onContextRestored}
      />
      <MedicalSceneObjects
        scrollProgressRef={scrollProgressRef}
        pointerRef={pointerRef}
        isActive={isActive}
      />
    </Canvas>
  );
};

export default HospitalHeroCanvas;
