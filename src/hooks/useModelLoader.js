import { useEffect, useState } from "react";
import { BufferGeometry } from "three";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { PLYLoader } from "three/examples/jsm/loaders/PLYLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { subsampleGeometry } from "../utils/subsample";

function getFileExtension(url = "") {
  const path = url.split("?")[0].split("#")[0];
  return path.split(".").pop()?.toLowerCase() || "";
}

function mergeObjMeshes(group) {
  const geometries = [];

  group.updateMatrixWorld(true);

  group.traverse((child) => {
    if (!child.isMesh || !child.geometry) {
      return;
    }

    const geometry = child.geometry.clone();
    geometry.applyMatrix4(child.matrixWorld);
    geometries.push(geometry);
  });

  if (geometries.length === 0) {
    throw new Error("OBJ file did not contain any mesh geometry.");
  }

  const mergedGeometry =
    geometries.length === 1 ? geometries[0] : mergeGeometries(geometries, false);

  geometries.forEach((geometry) => {
    if (geometry !== mergedGeometry) {
      geometry.dispose();
    }
  });

  if (!mergedGeometry) {
    throw new Error("Unable to merge OBJ mesh geometries.");
  }

  return mergedGeometry;
}

function loadPly(url) {
  const loader = new PLYLoader();

  return new Promise((resolve, reject) => {
    loader.load(url, resolve, undefined, reject);
  });
}

function loadObj(url) {
  const loader = new OBJLoader();

  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (group) => {
        try {
          resolve(mergeObjMeshes(group));
        } catch (error) {
          reject(error);
        }
      },
      undefined,
      reject,
    );
  });
}

export function useModelLoader(url, maxPoints = 200000) {
  const [state, setState] = useState({
    geometry: null,
    isLoading: false,
    error: null,
    pointCount: 0,
  });

  useEffect(() => {
    if (!url) {
      setState({
        geometry: null,
        isLoading: false,
        error: null,
        pointCount: 0,
      });
      return undefined;
    }

    let isMounted = true;
    const extension = getFileExtension(url);

    async function loadModel() {
      setState({
        geometry: null,
        isLoading: true,
        error: null,
        pointCount: 0,
      });

      try {
        let loadedGeometry;

        if (extension === "ply") {
          loadedGeometry = await loadPly(url);
        } else if (extension === "obj") {
          loadedGeometry = await loadObj(url);
        } else {
          throw new Error(
            `Unsupported model format ".${extension || "unknown"}". Please use a .ply or .obj file.`,
          );
        }

        const geometry =
          loadedGeometry instanceof BufferGeometry
            ? loadedGeometry.clone()
            : loadedGeometry;

        geometry.computeVertexNormals();

        const sampledGeometry = subsampleGeometry(geometry, maxPoints);
        const position = sampledGeometry.getAttribute("position");

        if (isMounted) {
          setState({
            geometry: sampledGeometry,
            isLoading: false,
            error: null,
            pointCount: position?.count || 0,
          });
        }
      } catch (error) {
        if (isMounted) {
          setState({
            geometry: null,
            isLoading: false,
            error:
              error instanceof Error
                ? error
                : new Error("Unable to load the selected 3D model."),
            pointCount: 0,
          });
        }
      }
    }

    loadModel();

    return () => {
      isMounted = false;
    };
  }, [maxPoints, url]);

  return state;
}
