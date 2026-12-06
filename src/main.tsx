import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./style.css";
import Landing from "./Landing";
import { campuses, routeNames, type Page } from "./data";

import { useSession } from "./session";

const Workspace = lazy(() => import("./Workspace"));
function getPath() {
  return location.hash.replace(/^#\/?/, "").split("/");
}
function App() {
  const [[path, detail = "", sourceAsset = ""], setPath] = useState(getPath);
  const [campusId, setCampus] = useState(campuses[0].id);

  const session = useSession();
  const previous = useRef(path);
  useEffect(() => {
    const change = () => setPath(getPath());
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const page = Object.hasOwn(routeNames, path) ? (path as Page) : undefined;
  useEffect(() => {
    document.title =
      (page ? routeNames[page] : "Every watt matters.") + " | ShouroProhori AI";
    if (path === "platform") {
      const platform = document.getElementById("platform");
      platform?.focus({ preventScroll: true });
      platform?.scrollIntoView();
    } else if (previous.current !== path) {
      window.scrollTo(0, 0);
      document.getElementById("main")?.focus({ preventScroll: true });
    }
    previous.current = path;
  }, [path, page]);
  const assetId =
    page === "diagnostics"
      ? sourceAsset
      : page === "assets" || page === "maintenance"
        ? detail
        : "";
  const legacyScenario = page === "diagnostics" && !sourceAsset && detail;
  const currentSite = campuses.find(c => c.id === campusId)!;
  const referenceSite = legacyScenario && !currentSite.assets.some(a => a.scenario === legacyScenario)
    ? campuses.find(c => c.assets.some(a => a.scenario === legacyScenario)) : undefined;
  const linkedCampus = assetId
    ? campuses.find((c) => c.assets.some((a) => a.id === assetId))
    : referenceSite;
  const campus = linkedCampus ?? currentSite;
  useEffect(() => {
    if (linkedCampus) setCampus(linkedCampus.id);
  }, [linkedCampus]);
  return (
    <MotionConfig reducedMotion="user">
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to content
      </a>
      {page ? (
        <Suspense
          fallback={
            <main id="main" tabIndex={-1} className="loading" role="status">
              Opening workspace…
            </main>
          }
        >
          <Workspace
            session={session}
            page={page}
            detail={detail}
            sourceAsset={sourceAsset}
            campus={campus}
            setCampus={setCampus}
          />
        </Suspense>
      ) : (
        <Landing />
      )}
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
