import { faBars } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { Props } from "../types/download";

function Header({ open, onToggleSidebar }: Props) {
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

        <a
          href="/"
          className="min-w-0 truncate text-sm font-bold tracking-wide sm:text-base lg:text-xl"
        >
          VIDEO DOWNLOADER
        </a>
      </div>

      <div className="ml-2 flex shrink-0 items-center">
        <span className="badge badge-soft gap-2 rounded-xl px-2 py-3 whitespace-nowrap sm:px-3">
          <span className="status status-error shrink-0" />
          <span className="text-[10px] sm:text-xs lg:text-sm">
            Backend Indisponible
          </span>
        </span>
      </div>
    </header>
  );
}

export default Header;
