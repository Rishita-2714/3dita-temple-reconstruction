import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import MandalaSpinner from "./MandalaSpinner";
import { useModelLoader } from "../hooks/useModelLoader";

const MAX_RENDERED_POINTS = 12000;

function CameraSync({ mode, controlsRef, syncRef }) {
  const { camera } = useThree();

  useFrame(() => {
    const controls = controlsRef.current;

    if (!controls || !syncRef) {
      return;
    }

    if (mode === "before") {
      syncRef.current = {
        position: camera.position.clone(),
        target: controls.target.clone(),
      };
      return;
    }

    const snapshot = syncRef.current;
    if (!snapshot) {
      return;
    }

    camera.position.copy(snapshot.position);
    controls.target.copy(snapshot.target);
    controls.update();
  });

  return null;
}

function PointMesh({ geometry, mode }) {
  const color = mode === "before" ? "#B8860B" : "#FF6B35";

  if (!geometry) {
    return null;
  }

  if (geometry.attributes.color) {
    geometry.deleteAttribute("color");
  }

  return (
    <points geometry={geometry}>
      <pointsMaterial
        color={color}
        size={0.002}
        sizeAttenuation={true}
        transparent={true}
        opacity={0.85}
        vertexColors={false}
      />
    </points>
  );
}

function ModelScene({ geometry, mode, syncRef }) {
  const controlsRef = useRef(null);
  const { camera } = useThree();

  useEffect(() => {
    const controls = controlsRef.current;

    if (!controls || !geometry) {
      return;
    }

    geometry.center();
    geometry.computeBoundingSphere();

    const radius = Math.max(geometry.boundingSphere?.radius || 1, 0.001);
    const center = geometry.boundingSphere?.center;

    camera.position.set(center.x, center.y, center.z + radius * 3.5);
    controls.target.set(center.x, center.y, center.z);
    controls.update();
  }, [camera, geometry]);

  return (
    <>
      <color attach="background" args={["#1A0A2E"]} />
      <ambientLight color="#FFF8F0" intensity={0.8} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} />
      <PointMesh geometry={geometry} mode={mode} />
      <OrbitControls ref={controlsRef} enableDamping dampingFactor={0.05} />
      <CameraSync mode={mode} controlsRef={controlsRef} syncRef={syncRef} />
    </>
  );
}

export default function ModelViewer({
  url,
  mode,
  syncRef,
  isLoading: externalLoading = false,
}) {
  const { geometry, isLoading, error, pointCount } = useModelLoader(
    url,
    MAX_RENDERED_POINTS,
  );
  const showLoading = externalLoading || isLoading;

  if (showLoading) {
    return <MandalaSpinner />;
  }

  if (error) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "320px",
          alignItems: "center",
          justifyContent: "center",
          background: "#1A0A2E",
          color: "#FF6B35",
          fontFamily: "Georgia, serif",
          fontSize: "16px",
          lineHeight: 1.6,
          padding: "24px",
          textAlign: "center",
        }}
      >
        {error.message || "Unable to load this model."}
      </div>
    );
  }

  if (!geometry) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "320px",
          alignItems: "center",
          justifyContent: "center",
          background: "#1A0A2E",
          color: "#B8860B",
          fontFamily: "Georgia, serif",
          fontSize: "16px",
        }}
      >
        No model loaded.
      </div>
    );
  }

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <Canvas camera={{ position: [0, 0, 3], fov: 60 }}>
        <ModelScene geometry={geometry} mode={mode} syncRef={syncRef} />
      </Canvas>
      <div
        style={{
          position: "absolute",
          right: "12px",
          bottom: "12px",
          border: "1px solid #B8860B",
          background: "#1A0A2E",
          opacity: 0.78,
          color: "#B8860B",
          fontFamily: '"Courier New", monospace',
          fontSize: "14px",
          padding: "6px 12px",
          pointerEvents: "none",
        }}
      >
        {pointCount.toLocaleString()} pts
      </div>
    </div>
  );
}
