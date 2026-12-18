import { useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import Downloader from "./pages/Downloader";

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleToggleSidebar = () => {
    setIsSidebarOpen((previous) => !previous);
  };

  const handleCloseSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="min-h-screen w-full">
      <Header
        open={isSidebarOpen}
        onToggleSidebar={handleToggleSidebar}
      />

      <div className="flex min-h-screen w-full pt-16">
        {isSidebarOpen && (
          <button
            type="button"
            aria-label="Fermer le menu"
            className="fixed inset-x-0 bottom-0 top-16 z-30 bg-black/50 lg:hidden"
            onClick={handleCloseSidebar}
          />
        )}

        <Sidebar
          open={isSidebarOpen}
          onToggleSidebar={handleToggleSidebar}
        />

        <div className="min-w-0 w-full flex-1">
          <Downloader />
        </div>
      </div>
    </div>
  );
}

export default App;
