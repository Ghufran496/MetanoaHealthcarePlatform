import "./setupGlobalFetch";
import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Page from "./app/shell/shell";
import LoginPage from "./app/login/login";
import { ResponseRedirect } from "@/editor/components/Forms/ResponseRedirect";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ErrorBoundary } from "./components/ErrorBoundary";
import "./index.css";
import "./styles/globals.css";
import "./editor/editorStyles/editorStyle.css";
// Import i18n initialization and provider
import "./i18n"; // Initializes i18next
import { I18nextProvider } from "react-i18next";
import i18n from "./i18n";
// Import PostHog initialization
import { initPostHog } from "./lib/posthog";

// Initialize PostHog with a longer delay and only if we're not on login page
const currentPath = window.location.pathname;
const isLoginPage = currentPath === '/login' || currentPath === '/';

// Initialize PostHog only after login or if already authenticated
if (!isLoginPage) {
  // Delay initialization to avoid conflicts
  setTimeout(() => {
    initPostHog();
  }, 3000);
}

// Suppress various console warnings for cleaner development experience
const originalWarn = console.warn;
console.warn = (...args) => {
  // Filter out GraphQL fragment duplication warnings from browser extensions
  if (args[0] && typeof args[0] === 'string' &&
      (args[0].includes('fragment with name') ||
       args[0].includes('already exists'))) {
    return; // Suppress these warnings
  }

  // Filter out aria-hidden focus warnings (but keep other accessibility warnings)
  if (args[0] && typeof args[0] === 'string' &&
      args[0].includes('Blocked aria-hidden on an element') &&
      args[0].includes('descendant retained focus')) {
    return; // Suppress this specific aria-hidden warning
  }

  // Filter out TipTap duplicate extension warnings
  if (args[0] && typeof args[0] === 'string' &&
      args[0].includes('Duplicate extension names found')) {
    return; // Suppress TipTap extension warnings
  }

  // Filter out Dialog accessibility warnings (missing description)
  if (args[0] && typeof args[0] === 'string' &&
      args[0].includes('Missing `Description` or `aria-describedby')) {
    return; // Suppress Dialog description warnings
  }

  originalWarn.apply(console, args);
};

createRoot(document.getElementById("app")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      {/* Provide i18n context to the app */}
      <I18nextProvider i18n={i18n}>
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/login" element={<LoginPage />} />

              {/* All other routes go through the shell layout with protection */}
              <Route path="/*" element={
                <ProtectedRoute>
                  <Page />
                </ProtectedRoute>
              } />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </I18nextProvider>
    </ErrorBoundary>
  </React.StrictMode>
); 