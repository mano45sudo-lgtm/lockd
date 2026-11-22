import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Private file storage. Prototype: local disk (apps/web/storage, git-ignored).
 * Production: swap for S3 / R2 with the same two functions. Files are never served
 * directly; routes check who is asking and what state the job is in first.
 */
const ROOT = path.resolve(process.env.STORAGE_DIR ?? "storage");

function resolveKey(key: string) {
  const full = path.resolve(ROOT, key);
  if (!full.startsWith(ROOT + path.sep)) throw new Error("Invalid storage key");
  return full;
}

export async function putFile(key: string, data: Buffer) {
  const full = resolveKey(key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, data);
}

export async function getFile(key: string): Promise<Buffer> {
  return readFile(resolveKey(key));
}
