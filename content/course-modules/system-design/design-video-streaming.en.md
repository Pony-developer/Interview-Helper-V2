A video platform lets creators upload videos and viewers watch them on any device and network. The design splits cleanly into an **upload and processing pipeline** (write path) and a **delivery path** dominated by CDNs.

## 1. Requirements

**Functional**: upload videos (up to several GB); watch with smooth playback on phones, TVs and browsers; adaptive quality; video metadata, search, likes, comments, view counts; recommendations (out of scope or brief).

**Non-functional**: playback starts fast (< 2 s) with minimal rebuffering; global audience; uploads can take minutes to process; huge storage and bandwidth at low cost; high availability of playback.

## 2. Estimates

- 500 k uploads/day × 300 MB average original = 150 TB/day of originals; transcoded renditions add ~1–2× more.
- 1 B views/day × 10 minutes × ~3 Mbit/s ≈ 225 PB/day of egress (1 B × 600 s × 3 Mbit/s / 8 = 225 PB). Delivery cost is the dominant economic factor: a CDN (often with caches inside ISPs) is mandatory.
- Popularity is extremely skewed: a small fraction of videos gets most views.

## 3. Upload and processing pipeline

```text
Creator ─► API: create video (metadata, status=uploading) ─► pre-signed multipart upload URL
        ─► object storage (originals bucket), resumable upload in chunks
Storage event ─► queue ─► processing orchestrator (DAG):
     validate & virus scan → probe (codec, duration) → split into chunks
     → parallel transcoding workers (H.264/H.265/AV1 × 240p…4K) → package (HLS/DASH segments + manifests)
     → thumbnails, captions (speech-to-text), content moderation, fingerprinting (copyright)
     → write renditions to object storage → update metadata (status=ready) → notify creator
```

- **Resumable uploads**: large files upload in parts; a lost connection resumes from the last part.
- **Parallel transcoding**: split the video into GOP-aligned chunks, encode chunks in parallel on many workers (CPU/GPU), then stitch. Turns a 2-hour encode into minutes.
- The orchestrator (a workflow engine) tracks each step, retries failed tasks idempotently, and can reprocess (e.g. when a new codec is added).
- Cost trade-off: encode popular videos in more formats (AV1 saves bandwidth), long-tail videos in fewer.

## 4. Adaptive bitrate streaming

Each rendition is cut into **segments** of 2–6 s; a **manifest** (HLS `.m3u8`, DASH `.mpd`) lists renditions and segment URLs. The player measures bandwidth and buffer level and picks the best rendition for the next segment, switching up or down seamlessly. Segments are ordinary static files: perfect for CDNs.

## 5. Delivery path

```text
Player ─► API: get playback info (manifest URL, signed token, ads, resume position)
       ─► CDN edge (segments, manifests) ─► mid-tier/shield ─► origin (object storage)
```

- Popular content is pre-positioned at the edge (push) before demand; long-tail content is pulled on first request.
- Signed URLs or tokens protect paid or private content; DRM for premium content.
- Multi-CDN with real-time steering by performance and cost.
- Start-up latency: small first segments, low initial bitrate, preload the manifest with the page.

## 6. Metadata, views and engagement

- Video metadata (title, owner, status, renditions) in a sharded database with a cache; search via a search engine fed by events.
- **View counts**: players send heartbeat events to an ingestion pipeline (Kafka); stream aggregation updates counters periodically; deduplicate and filter bots. Exact real-time counts aren't needed.
- Comments, likes: separate services, often wide-column stores.

## 7. Deep dives

- **Live streaming** differs: ingest (RTMP/SRT/WebRTC) → real-time transcoding → short segments (low-latency HLS/CMAF) → CDN; latency of seconds; no time to precompute.
- **Storage tiers**: move originals and rarely watched renditions to cheaper tiers; regenerate renditions on demand if needed.
- **Copyright**: audio/video fingerprints matched against a reference database during processing.

## 8. Wrap up

The write path is a resilient asynchronous pipeline; the read path is "static files on a CDN" made adaptive by the player. Metrics: video start time, rebuffering ratio, average bitrate delivered, processing time per minute of video, CDN hit ratio and cost per GB.
