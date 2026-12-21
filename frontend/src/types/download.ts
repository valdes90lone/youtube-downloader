import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";

export type HeaderProps = {
  open: boolean;
  onToggleSidebar: () => void;
};

export type SidebarPage = "downloader" | "active" | "history" | "settings";

export type SidebarProps = {
  open: boolean;
  onToggleSidebar: () => void;
  activePage: SidebarPage;
  onNavigate: (page: SidebarPage) => void;
};

export type AppSettings = {
  preferredMediaType: "video" | "audio";
  defaultQuality: "360p" | "480p" | "720p" | "1080p";
  autoDownload: boolean;
  skipFormatStep: boolean;
};

export const DEFAULT_SETTINGS: AppSettings = {
  preferredMediaType: "video",
  defaultQuality: "720p",
  autoDownload: true,
  skipFormatStep: false,
};

export type DownloadEvent = {
  downloadId?: string;
  status: string;
  progress: number;
  message?: string | null;
  fileUrl?: string;
  downloadedBytes?: number;
  totalBytes?: number;
  speed?: number;
  eta?: number;
  filename?: string;
  currentTitle?: string;
  currentVideo?: number;
  totalVideos?: number;
  completedVideos?: number;
  failedVideos?: number;
};

export type DownloadTask = {
  downloadId: string;
  title: string;
  mediaType: "video" | "playlist";
  status: "queued" | "downloading" | "processing" | "completed" | "error";
  progress: number;
  event?: DownloadEvent;
  error?: string;
  createdAt: number;
};

export type StepId = "url" | "formats" | "folder" | "download";
export type StepNumber = 1 | 2 | 3 | 4;

export type WorkflowStep = {
  id: StepId;
  number: StepNumber;
  label: string;
  description: string;
  icon: IconDefinition;
};

export type VideoFormat = {
  kind: "video";
  id: string;
  quality: string;
  extension: "mp4" | "webm";
  resolution: string;
  fileSize: string;
  hasAudio: boolean;
};

export type AudioFormat = {
  kind: "audio";
  id: string;
  bitrate: string;
  extension: "mp3" | "m4a" | "wav";
  fileSize: string;
};

export type VideoInfo = {
  title: string;
  platform: string;
  duration: string;
  thumbnailUrl: string;
  author: string;
  videoFormats: VideoFormat[];
  audioFormats: AudioFormat[];
};

export type MediaFormat = VideoFormat | AudioFormat;
