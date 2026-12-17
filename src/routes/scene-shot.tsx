import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { isSceneId, type SceneId } from "@/lib/scenes";

/**
 * Internal page used by tools/render-scenes.mjs to capture scene stills (hero posters,
 * thumbnails and the share image). Not linked from the app.
 */
const SceneCanvas = lazy(() => import("@/components/three/scene-canvas"));

export const Route = createFileRoute("/scene-shot")({
  validateSearch: (raw: Record<string, unknown>): { scene: SceneId; w: number; h: number } => ({
    scene: typeof raw.scene === "string" && isSceneId(raw.scene) ? raw.scene : "intersection",
    w: Number(raw.w) || 1280,
    h: Number(raw.h) || 720,
  }),
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: SceneShot,
});

function SceneShot() {
  const { scene, w, h } = Route.useSearch();
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    document.fonts.ready.then(() => setFontsReady(true));
  }, []);
  return (
    <div id="scene-shot" style={{ width: w, height: h }}>
      {fontsReady && (
        <Suspense fallback={null}>
          <SceneCanvas scene={scene} interactive={false} sway={false} still />
        </Suspense>
      )}
    </div>
  );
}
