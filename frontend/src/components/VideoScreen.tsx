import type { VideoInfo } from "../types/download";

function VideoScreen(props: VideoInfo) {
  return (
    <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
      <img
        src={props.thumbnailUrl}
        alt={`Miniature de la vidéo : ${props.title}`}
        className="aspect-video w-full max-w-sm rounded-2xl object-cover shadow-xl sm:w-56 sm:shrink-0 hover:scale-105 transition duration-300"
      />

      <div className="flex min-w-0 flex-col items-start justify-center gap-3">
        <h2 className="line-clamp-2 wrap-break-words font-semibold">
          {props.title}
        </h2>

        <div className="flex flex-wrap gap-2">
          <span className="badge badge-primary badge-soft">
            {props.duration}
          </span>
          <span className="badge badge-accent">{props.author}</span>
          <span className="badge badge-error badge-soft">{props.platform}</span>
        </div>
      </div>
    </div>
  );
}
export default VideoScreen;
