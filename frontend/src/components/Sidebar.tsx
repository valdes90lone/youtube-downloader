import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose } from "@fortawesome/free-solid-svg-icons";
import type { SidebarPage, SidebarProps } from "../types/download";
import { NAV_ITEMS } from "../data/downloadMock";

function Sidebar({ open, onToggleSidebar, activePage, onNavigate }: SidebarProps) {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Fermer le menu"
          className="fixed inset-0 z-[55] bg-black/50 lg:hidden"
          onClick={onToggleSidebar}
        />
      )}
      <aside
        id="app-sidebar"
        aria-label="Navigation principale"
        className={[
          "fixed inset-y-0 left-0 z-[60] h-screen w-72 shrink-0 bg-base-200 transition-transform duration-300",
          open ? "translate-x-0" : "-translate-x-full",
          "lg:sticky lg:inset-y-auto lg:left-auto lg:top-16 lg:z-40 lg:h-[calc(100vh-4rem)] lg:translate-x-0",
        ].join(" ")}
      >
        <div className="relative flex h-full flex-col gap-5 overflow-y-auto px-5 pb-6 pt-8">
          <div className="flex items-center justify-between lg:hidden">
            <span className="text-sm font-bold tracking-wide">MENU</span>
            <button type="button" className="btn btn-square btn-ghost" onClick={onToggleSidebar} aria-label="Fermer le menu">
              <FontAwesomeIcon icon={faClose} />
            </button>
          </div>
          <nav className="flex w-full flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const page = item.id as SidebarPage;
              const selected = activePage === page;
              return (
                <button
                  type="button"
                  key={item.id}
                  aria-current={selected ? "page" : undefined}
                  onClick={() => onNavigate(page)}
                  className={[
                    "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors",
                    selected ? "bg-primary text-primary-content shadow-sm" : "bg-base-100/50 hover:bg-base-300",
                  ].join(" ")}
                >
                  <FontAwesomeIcon icon={item.icon} className="w-5" />
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>
          <div className="mt-auto rounded-xl border border-base-300 bg-base-100/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50">VIDEO DOWNLOADER</p>
            <p className="mt-2 text-xs leading-relaxed text-base-content/60">Gère tes téléchargements et tes préférences depuis un seul espace.</p>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
