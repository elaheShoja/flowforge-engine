import { Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

import HomePage from "@/pages/Home/HomePage";

import DocumentationLayout from "@/pages/Documentation/DocumentationLayout";
import Documentation from "@/pages/Documentation/Documentation";
import ComponentDocumentation from "@/pages/Documentation/components/ComponentDocumentation";
import ValidationDocumentation from "@/pages/Documentation/validation/ValidationDocumentation";
import FormEngineDocumentation from "@/pages/Documentation/form-engine/FormEngineDocumentation";

import Playground from "@/pages/Playground/Playground";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>

        {/* =========================
            Home
        ========================= */}

        <Route
          index
          element={<HomePage />}
        />

        {/* =========================
            Documentation
        ========================= */}

        <Route
          path="docs"
          element={<DocumentationLayout />}
        >
          <Route
            index
            element={<Documentation />}
          />

          <Route
            path="components"
            element={<ComponentDocumentation />}
          />

          <Route
            path="components/:componentId"
            element={<ComponentDocumentation />}
          />

          <Route
            path="validation"
            element={<ValidationDocumentation />}
          />

          <Route
            path="validation/:pageId"
            element={<ValidationDocumentation />}
          />

          <Route
            path="form-engine"
            element={<FormEngineDocumentation />}
          />

          <Route
            path="form-engine/:pageId"
            element={<FormEngineDocumentation />}
          />
        </Route>

        {/* =========================
            Playground
        ========================= */}

        <Route
          path="playground"
          element={<Playground />}
        />

        <Route
          path="playground/:componentId"
          element={<Playground />}
        />

      </Route>
    </Routes>
  );
}