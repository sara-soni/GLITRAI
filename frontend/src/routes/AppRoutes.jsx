import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import PageLoader from "../components/PageLoader.jsx";

const GeneratorPage = lazy(() => import("../pages/GeneratorPage.jsx"));
const ComfyUIPage = lazy(() => import("../pages/ComfyUIPage.jsx"));

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<GeneratorPage />} />
        <Route path="/comfyui" element={<ComfyUIPage />} />
      </Routes>
    </Suspense>
  );
}
