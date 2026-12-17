import { useEffect, useState } from "react";

import type { Page } from "./Sidebar";
import { getHealth } from "../../services/api";

interface TopbarProps {
  title: Page;
}

type ConnectionStatus =
  | "checking"
  | "connected"
  | "disconnected";

export default function Topbar({ title }: TopbarProps) {

  const [status, setStatus] =
    useState<ConnectionStatus>("checking");

  useEffect(() => {

    const controller = new AbortController();

    async function checkConnection() {

      try {

        const data = await getHealth(
          controller.signal
        );

        if (!controller.signal.aborted) {
          setStatus(
            data.status === "healthy"
              ? "connected"
              : "disconnected"
          );
        }

      } catch {

        if (!controller.signal.aborted) {
          setStatus("disconnected");
        }

      }
    }

    void checkConnection();

    return () => controller.abort();

  }, []);

  return (
    <header className="topbar">

      <div className="breadcrumb">
        <span>Workspace</span>
        <span>/</span>
        <strong>{title}</strong>
      </div>

      <div className="topbar-actions">

        <div
          className={`connection-status ${status}`}
          role="status"
        >
          <span className="status-dot" />

          {status === "checking" &&
            "Checking connection"}

          {status === "connected" &&
            "API Connected"}

          {status === "disconnected" &&
            "API Disconnected"}

        </div>

        <div className="avatar">
          FF
        </div>

      </div>

    </header>
  );
}