import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';
import { getAllFiles } from './utils.js';

export async function eraseDCIMContents(dcimPath: string): Promise<void> {
  console.log('🗑️  Erasing DCIM folder contents...');

  const files = getAllFiles(dcimPath);

  for (const file of files) {
    try {
      fs.unlinkSync(file);
    } catch (error) {
      console.error(`❌ Error deleting ${file}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Remove empty subdirectories
  removeEmptyDirectories(dcimPath);

  console.log('✅ DCIM contents erased');
}

function removeEmptyDirectories(dirPath: string): void {
  const items = fs.readdirSync(dirPath);

  for (const item of items) {
    const fullPath = path.join(dirPath, item);
    if (fs.statSync(fullPath).isDirectory()) {
      removeEmptyDirectories(fullPath);
      // Try to remove the directory if it's now empty
      try {
        fs.rmdirSync(fullPath);
      } catch (error) {
        // Directory not empty or error, skip
      }
    }
  }
}

export function unmountVolume(volumePath: string): void {
  console.log(`⏏️  Unmounting ${path.basename(volumePath)}...`);

  try {
    execSync(`diskutil unmount "${volumePath}"`, { stdio: 'ignore' });
    console.log('✅ Volume unmounted');
  } catch (error) {
    console.error(`❌ Error unmounting volume: ${error instanceof Error ? error.message : String(error)}`);
    console.error('Please manually eject the SD card');
  }
}
