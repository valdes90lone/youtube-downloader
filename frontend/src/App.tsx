import { useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import Downloader from "./pages/Downloader";

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleToggleSidebar = () => {
    setIsSidebarOpen((previous) => !previous);
  };

  return (
    <div className="min-h-screen">
      <Header open={isSidebarOpen} onToggleSidebar={handleToggleSidebar} />

      <div className="flex min-h-screen pt-16">
        <Sidebar open={isSidebarOpen} onToggleSidebar={handleToggleSidebar} />

        <div className="min-w-0 flex-1">
          <Downloader />
        </div>
      </div>
    </div>
  );
}

export default App;
