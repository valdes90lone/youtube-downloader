import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload, faClose } from "@fortawesome/free-solid-svg-icons";

import {type Props } from "../types/download";
import { NAV_ITEMS } from "../data/downloadMock";

function Sidebar({ open, onToggleSidebar }: Props) {
  return (
    <aside
      className={`${open ? "translate-x-0" : "-translate-x-full"}  left-0 lg:flex lg:static w-75 min-h-screen lg:translate-x-0 bg-base-200 fixed z-100 transition duration-400`}
    >
      <div className="flex flex-col gap-4 items-start pt-8 px-8">
        <div className="flex gap-2 items-center font-semibold">
          <FontAwesomeIcon
            icon={faDownload}
            className="bg-primary text-black text-xl p-1 rounded-xl"
          />
          <p>Media Downloader</p>
        </div>

        {NAV_ITEMS.map((item) => {
          return (
            <button
              className={[
                "py-2 bg-black/40 w-full flex gap-3 items-center px-4 rounded-xl",

                item.disabled && "cursor-not-allowed",
              ].join(" ")}
              key={item.label}
              disabled={item.disabled}
            >
              <FontAwesomeIcon icon={item.icon} />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          className="absolute right-3 badge badge-soft rounded-xl p-2 cursor-pointer lg:hidden"
          onClick={() => onToggleSidebar(open)}
        >
          <FontAwesomeIcon icon={faClose} />
        </button>
      </div>
    </aside>
  );
}
export default Sidebar;
