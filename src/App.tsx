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
    <>
      <Header open={isSidebarOpen} onToggleSidebar={handleToggleSidebar} />

      <Sidebar open={isSidebarOpen} onToggleSidebar={handleToggleSidebar} />

      
        {/* Contenu principal de l'application */}
        <Downloader/>
      
    </>
  );
}

export default App;
