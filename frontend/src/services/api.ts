import type {
  MediaFormat,
  PlaylistInfo,
  PlaylistResolution,
  PlaylistScope,
  VideoInfo,
} from "../types/download";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init.headers },
    });
  } catch {
    throw new ApiError("Backend inaccessible. Vérifie qu'il est démarré.", 0);
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { message?: string } | null;
    throw new ApiError(body?.message || `Erreur HTTP ${response.status}`, response.status);
  }
  return response.json() as Promise<T>;
}

function formatDuration(seconds?: number | null): string {
  if (seconds == null) return "Durée inconnue";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return h
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${m}:${String(s).padStart(2, "0")}`;
}

type AnalyzeResponse = Omit<VideoInfo, "duration"> & { duration: number | null };

export async function analyzeUrl(url: string): Promise<VideoInfo> {
  const result = await request<AnalyzeResponse>("/api/analyze", {
    method: "POST",
    body: JSON.stringify({ url }),
  });
  return { ...result, duration: formatDuration(result.duration) };
}

export async function startDownload(payload: {
  url: string;
  formatId: string;
  kind: "video" | "audio";
  extension: string;
  fileName: string;
}) {
  return request<{ downloadId: string; status: string }>("/api/download", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function analyzePlaylist(url: string): Promise<PlaylistInfo> {
  return request<PlaylistInfo>("/api/playlist/analyze", {
    method: "POST",
    body: JSON.stringify({ url }),
  });
}

export async function startPlaylistDownload(payload: {
  url: string;
  scope: PlaylistScope;
  resolution: PlaylistResolution;
  totalVideos: number;
}) {
  return request<{ downloadId: string; status: string }>("/api/playlist/download", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type DownloadEvent = {
  status: string;
  progress: number;
  message?: string | null;
  fileUrl?: string;
};

export function subscribeToProgress(
  id: string,
  callback: (event: DownloadEvent) => void,
  onError: (message: string) => void,
) {
  const source = new EventSource(`${API_BASE_URL}/api/download/${id}/events`);
  source.onmessage = (event) => {
    try {
      callback(JSON.parse(event.data) as DownloadEvent);
    } catch {
      // Ignore malformed progress events.
    }
  };
  source.onerror = () => {
    source.close();
    onError("La connexion de suivi du téléchargement a été interrompue.");
  };
  return () => source.close();
}

export function getDownloadFileUrl(path: string) {
  return new URL(path, API_BASE_URL).toString();
}

export async function checkHealth() {
  return request<{ status: string }>("/api/health");
}
