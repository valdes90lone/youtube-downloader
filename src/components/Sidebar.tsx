import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload, faClose } from "@fortawesome/free-solid-svg-icons";

import type { Props } from "../types/download";
import { NAV_ITEMS } from "../data/downloadMock";

function Sidebar({ open, onToggleSidebar }: Props) {
  return (
    <aside
<<<<<<< Updated upstream
      id="app-sidebar"
      aria-label="Navigation principale"
      className={[
        "fixed bottom-0 left-0 top-16 z-40 h-[calc(100dvh-4rem)] w-72 shrink-0",
        "bg-base-200 transition-transform duration-300 ease-in-out",
        "lg:sticky lg:top-16 lg:z-40 lg:flex lg:h-[calc(100vh-4rem)] lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full",
      ].join(" ")}
=======
      className={`${open ? "translate-x-0" : "-translate-x-full"}  left-0 lg:flex lg:static w-75 min-h-screen lg:translate-x-0 bg-base-200 fixed z-100 transition duration-400`}
>>>>>>> Stashed changes
    >
      <div className="relative flex h-full flex-col items-start gap-4 overflow-y-auto px-6 pb-6 pt-8 sm:px-8">
        <div className="flex items-center gap-2 font-semibold">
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
          className="btn btn-square btn-ghost absolute right-3 top-3 lg:hidden"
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
