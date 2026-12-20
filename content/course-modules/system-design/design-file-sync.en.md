A file storage and sync service keeps users' files in the cloud and synchronised across their devices, with sharing and version history. The design hinges on separating **file content** (blocks in object storage) from **metadata** (a strongly consistent database), and on syncing efficiently.

## 1. Requirements

**Functional**: upload/download files of any size; automatic sync across devices (desktop, mobile, web); offline edits synced later; file versions and restore; sharing with other users; notifications of changes.

**Non-functional**: never lose data (very high durability); consistent view of a folder's metadata; efficient use of bandwidth (large files, small edits, mobile networks); scale to hundreds of millions of users and exabytes.

## 2. Estimates

- 500 M users, 10 GB average stored → 5 EB logical; deduplication and compression reduce it substantially.
- 50 M daily active devices, ~20 changes/day each → 1 B metadata changes/day ≈ 12 k/s.

## 3. Key idea: chunking and content addressing

Split each file into **blocks** (e.g. 4 MB, or content-defined chunks with rolling hashes so an insertion doesn't shift every boundary). Name each block by its **hash** (SHA-256).

- **Delta sync**: after an edit, only blocks whose hash changed are uploaded.
- **Deduplication**: identical blocks (same file in many accounts, unchanged parts of versions) are stored once.
- **Resumable transfers**: upload block by block; retry only missing blocks.
- A file version = an ordered list of block hashes.

## 4. Data model

```text
Block store (object storage): hash → bytes (encrypted, replicated / erasure-coded)
Metadata DB (sharded by namespace/user, strongly consistent):
  namespaces (a user's root or a shared folder)
  files: namespace_id, path, file_id, latest_version, deleted
  versions: file_id, version, block_hashes[], size, modified_by, modified_at
  journal: namespace_id, seq (monotonic), change (create/update/move/delete)
```

The **journal** per namespace is the source of truth for sync: each change gets the next sequence number.

## 5. Sync protocol

```text
Client watcher detects change ─► chunk & hash ─► ask server which blocks are missing ─► upload missing blocks
                               ─► commit new version (metadata) with expected base version
Server appends journal entry (seq N) ─► notification service (long poll / WebSocket) tells other devices "namespace changed"
Other devices ─► fetch journal since their cursor ─► download missing blocks ─► apply locally
```

- Clients keep a **cursor** (last seq applied) per namespace; reconnecting devices catch up from it.
- Commits are conditional on the base version (optimistic concurrency).

## 6. Conflicts

Two devices edit the same file offline. The second commit fails its version check. Common resolution: keep both, saving the losing version as "file (conflicted copy from Laptop, 2026-12-20)". Collaborative editors (documents) use OT/CRDTs instead, at a finer granularity.

## 7. Other deep dives

- **Durability**: blocks replicated across zones or erasure-coded (e.g. 6+3 fragments); metadata in a replicated database with backups; periodic integrity scrubbing (re-hash blocks).
- **Security**: encryption in transit and at rest; per-user or per-namespace keys; sharing via access control lists on namespaces; signed URLs for downloads.
- **Versions and trash**: keep N versions or 30 days; deleting marks files and versions; garbage collection removes blocks no version references (reference counting or mark-and-sweep). Careful: dedup means a block may be shared by many users.
- **Bandwidth**: compression, LAN sync between devices, throttling, mobile-friendly policies (sync on Wi-Fi only).
- **Large folders**: paginate journals; snapshot + incremental for new devices.

## 8. Wrap up

Content-addressed blocks give delta sync, dedup and resumability; a strongly consistent metadata journal gives every device the same ordered view of changes; notifications make sync feel instant. Metrics: sync latency (edit on device A → visible on B), upload bytes saved by dedup/delta, conflict rate, block store durability checks.
