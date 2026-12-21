import { useCallback, useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import Downloader from "./pages/Downloader";
import Settings from "./pages/Settings";
import Downloads from "./pages/Downloads";
import * as api from "./services/api";
import { DEFAULT_SETTINGS, type AppSettings, type DownloadEvent, type DownloadTask, type SidebarPage } from "./types/download";

function readSettings(): AppSettings {
  try {
    const saved = localStorage.getItem("video-downloader-settings");
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activePage, setActivePage] = useState<SidebarPage>("downloader");
  const [settings, setSettings] = useState<AppSettings>(readSettings);
  const [tasks, setTasks] = useState<DownloadTask[]>([]);
  const connections = useRef(new Map<string, () => void>());

  useEffect(() => {
    localStorage.setItem("video-downloader-settings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => () => {
    connections.current.forEach((close) => close());
    connections.current.clear();
  }, []);

  const updateSettings = (next: AppSettings) => setSettings(next);

  const trackDownload = useCallback((downloadId: string, title: string, mediaType: "video" | "playlist") => {
    setTasks((previous) => [{
      downloadId,
      title,
      mediaType,
      status: "queued",
      progress: 0,
      createdAt: Date.now(),
    }, ...previous]);

    const close = api.subscribeToProgress(downloadId, (event: DownloadEvent) => {
      const status: DownloadTask["status"] =
        event.status === "done" ? "completed" :
        event.status === "error" ? "error" :
        event.status === "processing" ? "processing" :
        event.status === "downloading" ? "downloading" : "queued";

      setTasks((previous) => previous.map((task) => task.downloadId === downloadId
        ? { ...task, status, progress: Math.max(0, Math.min(100, event.progress ?? task.progress)), event, error: status === "error" ? event.message || "Le téléchargement a échoué." : undefined }
        : task));

      if (event.status === "done") {
        connections.current.get(downloadId)?.();
        connections.current.delete(downloadId);
        if (settings.autoDownload && event.fileUrl) {
          const anchor = document.createElement("a");
          anchor.href = api.getDownloadFileUrl(event.fileUrl);
          anchor.download = event.filename || "download";
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
        }
      } else if (event.status === "error") {
        connections.current.get(downloadId)?.();
        connections.current.delete(downloadId);
      }
    }, (message) => {
      setTasks((previous) => previous.map((task) => task.downloadId === downloadId
        ? { ...task, status: "error", error: message }
        : task));
      connections.current.delete(downloadId);
    });

    connections.current.set(downloadId, close);
    setActivePage("active");
  }, [settings.autoDownload]);

  const navigate = (page: SidebarPage) => {
    setActivePage(page);
    setIsSidebarOpen(false);
  };

  return (
    <div className="min-h-screen">
      <Header open={isSidebarOpen} onToggleSidebar={() => setIsSidebarOpen((previous) => !previous)} />
      <div className="flex min-h-screen pt-16">
        <Sidebar
          open={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen(false)}
          activePage={activePage}
          onNavigate={navigate}
        />
        <div className="min-w-0 flex-1">
          {activePage === "downloader" && <Downloader settings={settings} onDownloadStarted={trackDownload} />}
          {activePage === "active" && <Downloads tasks={tasks} mode="active" />}
          {activePage === "history" && <Downloads tasks={tasks} mode="history" />}
          {activePage === "settings" && <Settings settings={settings} onChange={updateSettings} />}
        </div>
      </div>
    </div>
  );
}

export default App;
