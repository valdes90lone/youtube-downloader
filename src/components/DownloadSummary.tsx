import type { MediaFormat, VideoInfo } from "../types/download";
import type { FolderOption, FolderSelection } from "../types/folder";
import FolderSummary from "./FolderSummary";
import VideoScreen from "./VideoScreen";

export type DownloadSummaryProps = {
  videoInfo: VideoInfo;
  selectedFormat: MediaFormat | null;
  folderInfo: FolderSelection;
  folders: FolderOption[];
};

function DownloadSummary({
  videoInfo,
  selectedFormat,
  folderInfo,
  folders,
}: DownloadSummaryProps) {
  const selectedFolder = folders.find(
    (folder) => folder.id === folderInfo.folderId,
  );

  return (
    <div className="mx-auto mt-10 flex w-full min-w-0 max-w-4xl flex-col justify-center gap-4 rounded-2xl border border-base-300 bg-base-200 p-4 sm:p-5">
      <div className="flex min-w-0 flex-col gap-4 border-b border-base-300 p-2 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <VideoScreen {...videoInfo} />
        </div>
        <div className="min-w-0 w-full sm:max-w-sm">
          <FolderSummary
            fileName={folderInfo.customName}
            folder={selectedFolder}
            format={selectedFormat}
          />
        </div>
      </div>
    </div>
  );
}

export default DownloadSummary;
