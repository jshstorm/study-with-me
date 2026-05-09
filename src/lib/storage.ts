import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export type StoredImage = {
  /** Public URL the browser can fetch (e.g. /uploads/<userId>/<file>.jpg). */
  url: string;
  /** Storage key for later deletion (driver-specific format). */
  key: string;
};

export interface StorageDriver {
  putImage(args: { folder: string; file: File }): Promise<StoredImage>;
  deleteByUrl(url: string): Promise<void>;
}

/**
 * Local filesystem driver — writes into `public/uploads/<folder>/...` so
 * Next.js serves them statically. Suitable for local dev. For production
 * we'd swap this with an S3/R2 driver behind the same interface.
 */
class LocalStorageDriver implements StorageDriver {
  private readonly root = path.join(process.cwd(), "public", "uploads");

  async putImage({ folder, file }: { folder: string; file: File }) {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      throw new StorageError("지원하지 않는 이미지 형식이에요. (jpg/png/webp/gif)");
    }
    if (file.size > MAX_BYTES) {
      throw new StorageError("이미지는 5MB 이하만 올릴 수 있어요.");
    }

    const safeFolder = sanitizeFolderSegment(folder);
    const ext = extensionFromMime(file.type);
    const filename = `${randomUUID()}.${ext}`;
    const dir = path.join(this.root, safeFolder);
    await mkdir(dir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(dir, filename), buffer);

    const url = `/uploads/${safeFolder}/${filename}`;
    return { url, key: url };
  }

  async deleteByUrl(url: string) {
    if (!url.startsWith("/uploads/")) return; // not ours, ignore
    const rel = url.slice("/uploads/".length);
    const full = path.join(this.root, rel);
    // resolve and ensure we're still under root (guards against traversal)
    const resolvedRoot = path.resolve(this.root);
    const resolvedTarget = path.resolve(full);
    if (!resolvedTarget.startsWith(resolvedRoot + path.sep)) return;
    await unlink(resolvedTarget).catch(() => null);
  }
}

export class StorageError extends Error {}

function sanitizeFolderSegment(s: string): string {
  // CUIDs are already safe, but be defensive.
  return s.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64) || "misc";
}

function extensionFromMime(mime: string): string {
  switch (mime) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    default:
      return "bin";
  }
}

export const storage: StorageDriver = new LocalStorageDriver();
