import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";

export type Props = {
  open: boolean;
  onToggleSidebar: () => void;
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
