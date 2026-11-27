import fs from 'fs';
import path from 'path';
import { env } from '../config/env';

export interface StorageProvider {
  providerName: string;
  resolvePublicUrl(relativeOrAbsoluteUrl: string): string;
  getLocalVideoPath(filename: string): string | null;
}

/**
 * Configurable video & asset storage abstraction.
 * Defaults to local disk storage for development, structured so an S3/GCS provider
 * can be swapped in cleanly via STORAGE_PROVIDER without changing controllers.
 */
class LocalStorageProvider implements StorageProvider {
  public readonly providerName = 'local';

  resolvePublicUrl(relativeOrAbsoluteUrl: string): string {
    return relativeOrAbsoluteUrl;
  }

  getLocalVideoPath(filename: string): string | null {
    const safeBase = path.basename(filename);
    const fullPath = path.join(env.uploadDir, 'videos', safeBase);
    if (fs.existsSync(fullPath)) {
      return fullPath;
    }
    return null;
  }
}

export const storageService: StorageProvider = new LocalStorageProvider();
