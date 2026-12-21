def _size_label(size):
    if not size or size <= 0:
        return None
    mb = size / (1024 * 1024)
    return f"≈ {mb:.1f} MB" if mb < 1024 else f"≈ {mb / 1024:.2f} GB"


def _estimate_size(item, duration):
    """Return a measured size or a bitrate/resolution-based estimate."""
    direct_size = item.get("filesize") or item.get("filesize_approx")
    if direct_size:
        return direct_size
    if not duration or duration <= 0:
        return None

    bitrate = item.get("tbr") or item.get("abr")
    if bitrate:
        return int((float(bitrate) * 1000 / 8) * float(duration))

    # Fallback estimate when YouTube omits bitrate metadata.
    if item.get("vcodec") and item.get("vcodec") != "none":
        height = item.get("height") or 480
        estimated_mbps = (
            0.5 if height <= 360 else
            0.9 if height <= 480 else
            2.5 if height <= 720 else
            5.0 if height <= 1080 else
            9.0 if height <= 1440 else 16.0
        )
    else:
        estimated_mbps = 0.128
    return int((estimated_mbps * 1_000_000 / 8) * float(duration))


def build_formats(info):
    raw = info.get("formats") or []
    duration = info.get("duration")
    videos, audios = [], []
    seen_video, seen_audio = set(), set()

    for item in sorted(raw, key=lambda f: (f.get("height") or 0, f.get("tbr") or 0), reverse=True):
        fmt_id = str(item.get("format_id", ""))
        vcodec, acodec = item.get("vcodec"), item.get("acodec")
        estimated = _estimate_size(item, duration)\n        if item.get("vcodec") and item.get("vcodec") != "none" and (not acodec or acodec == "none") and best_audio:\n            estimated = (estimated or 0) + (_estimate_size(best_audio, duration) or 0)\n        size = _size_label(estimated)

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
                "fileSize": size or "Taille non estimée",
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
                "fileSize": size or "Durée non fournie",
            })

        if len(videos) >= 8 and len(audios) >= 5:
            break

    return {"video": videos, "audio": audios}
