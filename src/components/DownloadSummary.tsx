import type { VideoInfo } from "../types/download";
import type { FolderSelection } from "../types/folder";
import FolderCard from "./FolderCard";
import FolderSummary from "./FolderSummary";
import VideoScreen from "./VideoScreen";

export type DownloadSummaryProps = {
  videoInfo: VideoInfo;
  folderInfo: FolderSelection;
};

function DownloadSummary({ videoInfo, folderInfo }: DownloadSummaryProps) {
  console.log(folderInfo);

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-4xl flex-col justify-center gap-4 rounded-2xl border border-base-300 bg-base-200 p-4 sm:p-5 mt-10">
      <div className="flex border border-white border-x-0 border-t-0 p-2">
        <VideoScreen {...videoInfo} />
        <FolderSummary
          fileName={folderInfo.customName}
          folder={folderInfo}
          format={videoInfo.videoFormats[1]}
        />
      </div>
    </div>
  );
}
export default DownloadSummary;
