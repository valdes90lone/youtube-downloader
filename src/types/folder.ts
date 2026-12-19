import type { MediaFormat } from "../types/download";
export type FolderOption = {
  id: string;
  name: string;
  path: string;
  availableSpace: string;
  isDefault: boolean;
};

export type FolderSelection = {
  folderId: string;
  customName: string;
};

export type FolderSelectorProps = {
  selectedFormat: MediaFormat;
  selectedFolder: FolderSelection | null;
  folders: FolderOption[];
  onFolderChange: (folder: FolderSelection) => void;
  onContinue: () => void;
<<<<<<< HEAD
};
=======
};
>>>>>>> fix/responsive-layout-and-header
