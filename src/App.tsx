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
    <>
      <Header open={isSidebarOpen} onToggleSidebar={handleOpen} />

      <Sidebar open={isSidebarOpen} onToggleSidebar={handleOpen} />

      
        {/* Contenu principal de l'application */}
        <Downloader/>
      
    </>
  );
}

export default App;
