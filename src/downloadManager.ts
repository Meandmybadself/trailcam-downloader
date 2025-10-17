import * as fs from 'fs';
import * as path from 'path';
import {
  CopyStats,
  getAllFiles,
  copyFileAsync,
  ensureDirectoryExists,
  getDateFolderName,
} from './utils.js';

export class DownloadManager {
  private destinationRoot: string;

  constructor(destinationRoot: string) {
    this.destinationRoot = destinationRoot;
  }

  async downloadFromDCIM(dcimPath: string, volumeName: string): Promise<CopyStats> {
    const stats: CopyStats = {
      filesCount: 0,
      totalBytes: 0,
      startTime: Date.now(),
    };

    // Create date-based folder
    const dateFolderName = getDateFolderName();
    const destinationFolder = path.join(this.destinationRoot, dateFolderName);
    ensureDirectoryExists(destinationFolder);

    console.log(`📂 Copying to: ${destinationFolder}`);

    // Get all files from DCIM
    const files = getAllFiles(dcimPath);
    const totalFiles = files.length;

    if (totalFiles === 0) {
      console.log('⚠️  No files found in DCIM folder');
      stats.endTime = Date.now();
      return stats;
    }

    console.log(`📋 Found ${totalFiles} files to copy`);

    // Copy each file
    for (let i = 0; i < files.length; i++) {
      const sourceFile = files[i];
      if (!sourceFile) continue;
      const relativePath = path.relative(dcimPath, sourceFile);
      const destFile = path.join(destinationFolder, relativePath);

      // Ensure destination subdirectory exists
      const destDir = path.dirname(destFile);
      ensureDirectoryExists(destDir);

      try {
        const bytes = await copyFileAsync(sourceFile, destFile);
        stats.filesCount++;
        stats.totalBytes += bytes;

        // Show progress
        const progress = Math.round(((i + 1) / totalFiles) * 100);
        process.stdout.write(`\r⏳ Progress: ${i + 1}/${totalFiles} (${progress}%) - ${path.basename(sourceFile)}`);
      } catch (error) {
        console.error(`\n❌ Error copying ${sourceFile}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    console.log('\n✅ Copy completed');

    stats.endTime = Date.now();
    return stats;
  }
}
