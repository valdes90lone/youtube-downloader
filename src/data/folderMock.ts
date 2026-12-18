import type { FolderOption } from "../types/folder";

export const MOCK_FOLDERS: FolderOption[] = [
  { id: "downloads", name: "Téléchargements", path: "C:/Users/Julio/Downloads", availableSpace: "12,4 Go", isDefault: true },
  { id: "videos", name: "Vidéos", path: "C:/Users/Julio/Videos", availableSpace: "8,2 Go", isDefault: false },
  { id: "media", name: "Media Downloader", path: "C:/Users/Julio/Media Downloader", availableSpace: "4,7 Go", isDefault: false },
];