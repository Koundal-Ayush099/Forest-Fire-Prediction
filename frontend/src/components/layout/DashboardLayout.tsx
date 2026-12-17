import type { ReactNode } from "react";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

import type { Page } from "./Sidebar";

interface DashboardLayoutProps {
  children: ReactNode;
  activePage: Page;
  onNavigate: (page: Page) => void;
}

export default function DashboardLayout({
  children,
  activePage,
  onNavigate,
}: DashboardLayoutProps) {
  return (
    <div className="dashboard-layout">

      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
      />

      <div className="main-layout">

        <Topbar title={activePage} />

        <main className="main-content">
          {children}
        </main>

      </div>

    </div>
  );
}