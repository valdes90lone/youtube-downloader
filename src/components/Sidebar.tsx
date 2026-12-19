import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload, faClose } from "@fortawesome/free-solid-svg-icons";

import type { Props } from "../types/download";
import { NAV_ITEMS } from "../data/downloadMock";

function Sidebar({ open, onToggleSidebar }: Props) {
  return (
    <aside
      className={`${open ? "translate-x-0" : "-translate-x-full"}  left-0 lg:flex  w-65 min-h-screen lg:translate-x-0 bg-base-200 fixed z-100 transition duration-400 lg:top-13.5`}
    >
      <div className="relative flex h-full flex-col items-start gap-4 overflow-y-auto px-6 pb-6 pt-8 sm:px-8">
        <div className="flex items-center gap-2 font-semibold lg:hidden">
          <FontAwesomeIcon
            icon={faDownload}
            className="rounded-xl bg-primary p-2 text-xl text-black"
          />
          <p>Media Downloader</p>
        </div>

        <nav className="mt-2 flex w-full flex-col gap-3">
          {NAV_ITEMS.map((item) => (
            <button
              type="button"
              className={[
                "flex w-full items-center gap-3 rounded-xl bg-black/40 px-4 py-3 text-left",
                item.disabled && "cursor-not-allowed opacity-50",
              ]
                .filter(Boolean)
                .join(" ")}
              key={item.id}
              disabled={item.disabled}
            >
              <FontAwesomeIcon icon={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="btn btn-square btn-ghost absolute right-1 top-7.5 lg:hidden"
          onClick={onToggleSidebar}
          aria-label="Fermer le menu"
        >
          <FontAwesomeIcon icon={faClose} />
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
