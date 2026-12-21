def _size_label(size):
    if not size or size <= 0:
        return None
    mb = size / (1024 * 1024)
    return f"≈ {mb:.1f} MB" if mb < 1024 else f"≈ {mb / 1024:.2f} GB"


def _estimate_size(item, duration):
    """Estimate bytes from yt-dlp's bitrate (kbps) and media duration."""
    direct_size = item.get("filesize") or item.get("filesize_approx")
    if direct_size:
        return direct_size
    bitrate = item.get("tbr") or item.get("abr")
    if duration and bitrate:
        return int((float(bitrate) * 1000 / 8) * float(duration))
    return None


def build_formats(info):
    raw = info.get("formats") or []
    duration = info.get("duration")
    videos, audios = [], []
    seen_video, seen_audio = set(), set()

    for item in sorted(
        raw,
        key=lambda f: (f.get("height") or 0, f.get("tbr") or 0),
        reverse=True,
    ):
        fmt_id = str(item.get("format_id", ""))
        vcodec, acodec = item.get("vcodec"), item.get("acodec")
        size = _size_label(_estimate_size(item, duration))

        if vcodec and vcodec != "none" and item.get("height"):
            height = item["height"]
            if height in seen_video:
                continue

            seen_video.add(height)
            videos.append({
                "kind": "video",
                "id": fmt_id,
                "quality": f"{height}p",
                "resolution": f'{item.get("width") or "?"} × {height}',
                "extension": "mp4" if item.get("ext") in {"mp4", "m4v"} else "webm",
                "fileSize": size or "Estimation indisponible",
                "hasAudio": bool(acodec and acodec != "none"),
            })

        elif acodec and acodec != "none" and (not vcodec or vcodec == "none"):
            abr = item.get("abr")
            bucket = round((abr or 0) / 32)
            if bucket in seen_audio:
                continue

            seen_audio.add(bucket)
            ext = item.get("ext") if item.get("ext") in {"mp3", "m4a", "wav"} else "m4a"
            audios.append({
                "kind": "audio",
                "id": fmt_id,
                "bitrate": f"{round(abr)} kbps" if abr else "Standard",
                "extension": ext,
                "fileSize": size or "Estimation indisponible",
            })

        if len(videos) >= 8 and len(audios) >= 5:
            break

    return {"video": videos, "audio": audios}
