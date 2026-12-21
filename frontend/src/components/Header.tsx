import { useEffect, useState } from "react";
import { faBars } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { HeaderProps } from "../types/download";
import { checkHealth } from "../services/api";

type BackendStatus = "checking" | "online" | "offline";

function Header({ open, onToggleSidebar }: HeaderProps) {
  const [backendStatus, setBackendStatus] = useState<BackendStatus>("checking");

  useEffect(() => {
    let mounted = true;

    const refreshStatus = async () => {
      try {
        await checkHealth();
        if (mounted) setBackendStatus("online");
      } catch {
        if (mounted) setBackendStatus("offline");
      }
    };

    void refreshStatus();
    const intervalId = window.setInterval(() => void refreshStatus(), 10000);

    return () => {
      mounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const statusLabel =
    backendStatus === "online"
      ? "Backend opérationnel"
      : backendStatus === "checking"
        ? "Vérification du backend…"
        : "Backend indisponible";

  const statusClass =
    backendStatus === "online"
      ? "status-success"
      : backendStatus === "checking"
        ? "status-warning"
        : "status-error";

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-16 w-full items-center justify-between border-b border-base-300 bg-base-100 px-3 sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          className="btn btn-square btn-ghost shrink-0 lg:hidden"
          onClick={onToggleSidebar}
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={open}
          aria-controls="app-sidebar"
        >
          <FontAwesomeIcon icon={faBars} />
        </button>

        <a href="/" className="min-w-0 truncate text-sm font-bold tracking-wide sm:text-base lg:text-xl">
          VIDEO DOWNLOADER
        </a>
      </div>

      <div className="ml-2 flex shrink-0 items-center">
        <span
          className="badge badge-soft gap-2 rounded-xl px-2 py-3 whitespace-nowrap sm:px-3"
          role="status"
          aria-live="polite"
          title="État actualisé automatiquement toutes les 10 secondes"
        >
          <span className={`status ${statusClass} shrink-0`} />
          <span className="text-[10px] sm:text-xs lg:text-sm">{statusLabel}</span>
        </span>
      </div>
    </header>
  );
}

export default Header;
