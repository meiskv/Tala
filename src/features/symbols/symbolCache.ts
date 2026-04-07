import { Paths, Directory, File } from "expo-file-system";
import { getSymbolImageUrl } from "./arasaacApi";

const symbolsDir = new Directory(Paths.document, "symbols");

export function getLocalSymbolPath(arasaacId: number): string {
  return new File(symbolsDir, `${arasaacId}.png`).uri;
}

export function ensureSymbolsCacheDir(): void {
  if (!symbolsDir.exists) {
    symbolsDir.create();
  }
}

export function isSymbolCached(arasaacId: number): boolean {
  const file = new File(symbolsDir, `${arasaacId}.png`);
  return file.exists;
}

async function downloadSymbolWithRetry(
  arasaacId: number,
  maxAttempts = 3
): Promise<string> {
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const url = getSymbolImageUrl(arasaacId);
      const destination = new Directory(symbolsDir);
      const file = await File.downloadFileAsync(url, destination);
      return file.uri;
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
      }
    }
  }
  throw lastError;
}

export async function downloadSymbol(arasaacId: number): Promise<string> {
  ensureSymbolsCacheDir();
  return downloadSymbolWithRetry(arasaacId);
}

export async function downloadSymbolBatch(
  arasaacIds: number[],
  onProgress?: (done: number, total: number) => void
): Promise<void> {
  ensureSymbolsCacheDir();
  const total = arasaacIds.length;
  let done = 0;
  const batchSize = 10;

  for (let i = 0; i < total; i += batchSize) {
    const batch = arasaacIds.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (id) => {
        try {
          if (!isSymbolCached(id)) {
            await downloadSymbolWithRetry(id);
          }
        } catch (error) {
          console.warn(`Failed to download symbol ${id} after retries:`, error);
        }
        done++;
        onProgress?.(done, total);
      })
    );
  }
}
