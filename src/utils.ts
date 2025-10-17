import { execSync, exec } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

export interface CopyStats {
  filesCount: number;
  totalBytes: number;
  startTime: number;
  endTime?: number;
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }
  return `${seconds}s`;
}

export function playBeep(): void {
  try {
    execSync('afplay /System/Library/Sounds/Glass.aiff', { stdio: 'ignore' });
  } catch (error) {
    console.warn('Could not play beep sound');
  }
}

export function displayStats(stats: CopyStats): void {
  const duration = stats.endTime ? stats.endTime - stats.startTime : 0;
  const speed = duration > 0 ? stats.totalBytes / (duration / 1000) : 0;

  console.log('\n=== Copy Statistics ===');
  console.log(`Files copied: ${stats.filesCount}`);
  console.log(`Total size: ${formatBytes(stats.totalBytes)}`);
  console.log(`Duration: ${formatDuration(duration)}`);
  console.log(`Average speed: ${formatBytes(speed)}/s`);
  console.log('======================\n');
}

export function getDateFolderName(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function ensureDirectoryExists(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export async function copyFileAsync(src: string, dest: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const readStream = fs.createReadStream(src);
    const writeStream = fs.createWriteStream(dest);
    let bytesWritten = 0;

    readStream.on('error', reject);
    writeStream.on('error', reject);

    readStream.on('data', (chunk) => {
      bytesWritten += chunk.length;
    });

    writeStream.on('finish', () => {
      resolve(bytesWritten);
    });

    readStream.pipe(writeStream);
  });
}

export function getAllFiles(dirPath: string, arrayOfFiles: string[] = []): string[] {
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else {
      arrayOfFiles.push(fullPath);
    }
  });

  return arrayOfFiles;
}
