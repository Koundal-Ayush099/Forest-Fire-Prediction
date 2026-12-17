import {
  lazy,
  Suspense,
  useEffect,
  useState,
} from "react";

import { LoaderCircle } from "lucide-react";

import DashboardLayout from
  "./components/layout/DashboardLayout";

import type { Page } from
  "./components/layout/Sidebar";

// Lazy-loaded pages

const Landing = lazy(() => import("./pages/Landing"));

const Overview = lazy(() => import("./pages/Overview"));

const Prediction = lazy(() => import("./pages/Prediction"));

const Analytics = lazy(() => import("./pages/Analytics"));

const Explainability = lazy(
  () => import("./pages/Explainability")
);

const Dataset = lazy(() => import("./pages/Dataset"));

const SystemStatus = lazy(
  () => import("./pages/SystemStatus")
);

// Application routes

type Route = Page | "Home";

const pages: Page[] = [
  "Overview",
  "Prediction",
  "Analytics",
  "Explainability",
  "Dataset",
  "System Status",
];

function pageHash(page: Page) {
  return page.toLowerCase().replaceAll(" ", "-");
}

function readRoute(): Route {

  const hash = window.location.hash.slice(1);

  return pages.find(
    (page) => pageHash(page) === hash
  ) ?? "Home";

}

// Loading component

function PageLoader() {
  return (
    <div className="page-loader" role="status">

      <div className="loader-icon">
        <LoaderCircle
          size={32}
          className="spinner"
        />
      </div>

      <h3>Loading workspace</h3>

      <p>Preparing your environmental analytics.</p>

    </div>
  );
}

// Main application

export default function App() {

  const [activePage, setActivePage] =
    useState<Route>(readRoute);

  useEffect(() => {

    function handleHashChange() {
      setActivePage(readRoute());
      window.scrollTo(0, 0);
    }

    window.addEventListener(
      "hashchange",
      handleHashChange
    );

    return () => {
      window.removeEventListener(
        "hashchange",
        handleHashChange
      );
    };

  }, []);

  function navigate(page: Page) {
    window.location.hash = pageHash(page);
  }

  // Public landing page

  if (activePage === "Home") {
    return (
      <Suspense fallback={<PageLoader />}>
        <Landing />
      </Suspense>
    );
  }

  // Dashboard workspace

  return (
    <DashboardLayout
      activePage={activePage}
      onNavigate={navigate}
    >

      <Suspense fallback={<PageLoader />}>

        {activePage === "Overview" && (
          <Overview onNavigate={navigate} />
        )}

        {activePage === "Prediction" && (
          <Prediction />
        )}

        {activePage === "Analytics" && (
          <Analytics />
        )}

        {activePage === "Explainability" && (
          <Explainability />
        )}

        {activePage === "Dataset" && (
          <Dataset />
        )}

        {activePage === "System Status" && (
          <SystemStatus />
        )}

      </Suspense>

    </DashboardLayout>
  );
}