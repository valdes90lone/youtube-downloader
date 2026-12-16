import { faBars } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {type Props } from "../types/download";


function Header({open, onToggleSidebar }: Props) {
  return (
    <header className="fixed  top-0 z-50 flex w-full items-center justify-between border-b border-base-300 bg-base-100 px-4 py-3 sm:px-6">
      {/* Logo et menu */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="badge badge-soft badge-lg shrink-0 cursor-pointer lg:hidden"
          onClick={()=> onToggleSidebar(open)}
          aria-label="Ouvrir le menu"
        >
          <FontAwesomeIcon icon={faBars} />
        </button>

        <a href="/" className="truncate font-bold">
          VIDEO DOWNLOADER
        </a>
      </div>

      {/* Statut du backend */}
      <div className="ml-3 flex shrink-0 items-center">
        <span className="badge badge-soft gap-2 rounded-xl p-3 whitespace-nowrap">
          <span className="status status-error shrink-0" />
          <span className="text-xs sm:text-sm">Backend Indisponible</span>
        </span>
      </div>
    </header>
  );
}

export default Header;
