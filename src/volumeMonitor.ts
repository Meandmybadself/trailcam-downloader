import chokidar, { type FSWatcher } from 'chokidar';
import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export interface VolumeInfo {
  name: string;
  path: string;
  dcimPath: string;
}

export async function isRemovableVolume(volumePath: string): Promise<boolean> {
  try {
    const { stdout } = await execAsync(`diskutil info "${volumePath}"`);

    // Check for removable media or external protocol (USB, SD, etc.)
    const isRemovable = stdout.includes('Removable Media:') && stdout.includes('Removable');
    const isExternal = stdout.includes('Device Location:') && stdout.includes('External');
    const isUSB = stdout.includes('Protocol:') && (
      stdout.includes('USB') ||
      stdout.includes('SD Card') ||
      stdout.includes('Secure Digital')
    );

    return isRemovable || (isExternal && isUSB);
  } catch (error) {
    return false;
  }
}

export function findDCIMFolder(volumePath: string): string | null {
  try {
    // Common DCIM locations
    const possiblePaths = [
      path.join(volumePath, 'DCIM'),
      path.join(volumePath, 'dcim'),
    ];

    for (const dcimPath of possiblePaths) {
      if (fs.existsSync(dcimPath) && fs.statSync(dcimPath).isDirectory()) {
        return dcimPath;
      }
    }

    return null;
  } catch (error) {
    return null;
  }
}

export class VolumeMonitor {
  private watcher: FSWatcher | null = null;
  private processedVolumes = new Set<string>();
  private onVolumeDetected: (volume: VolumeInfo) => Promise<void>;

  constructor(onVolumeDetected: (volume: VolumeInfo) => Promise<void>) {
    this.onVolumeDetected = onVolumeDetected;
  }

  start(): void {
    console.log('🔍 Monitoring for SD card mounts...');
    console.log('📍 Watching /Volumes directory');
    console.log('Press Ctrl+C to exit\n');

    this.watcher = chokidar.watch('/Volumes', {
      persistent: true,
      ignoreInitial: false,
      depth: 0,
      awaitWriteFinish: {
        stabilityThreshold: 2000,
        pollInterval: 100,
      },
    });

    this.watcher.on('addDir', async (volumePath: string) => {
      // Skip if it's the /Volumes directory itself
      if (volumePath === '/Volumes') {
        return;
      }

      // Skip if we've already processed this volume
      if (this.processedVolumes.has(volumePath)) {
        return;
      }

      const volumeName = path.basename(volumePath);

      // Skip macOS system volumes
      if (volumeName === 'Macintosh HD' || volumeName.startsWith('.')) {
        return;
      }

      console.log(`💾 Detected volume: ${volumeName}`);

      // Wait for the volume to be fully mounted before querying diskutil
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Check if it's a removable volume
      const isRemovable = await isRemovableVolume(volumePath);
      if (!isRemovable) {
        console.log(`   Skipping (not removable media)\n`);
        return;
      }

      // Look for DCIM folder
      const dcimPath = findDCIMFolder(volumePath);
      if (!dcimPath) {
        console.log(`   No DCIM folder found, skipping\n`);
        return;
      }

      console.log(`📸 Found DCIM folder at: ${dcimPath}`);

      // Mark as processed before starting
      this.processedVolumes.add(volumePath);

      // Process the volume
      try {
        await this.onVolumeDetected({
          name: volumeName,
          path: volumePath,
          dcimPath,
        });
      } catch (error) {
        console.error(`❌ Error processing volume: ${error instanceof Error ? error.message : String(error)}`);
        // Remove from processed set so it can be retried if mounted again
        this.processedVolumes.delete(volumePath);
      }
    });

    this.watcher.on('unlinkDir', (volumePath: string) => {
      // Clean up processed volumes when they're unmounted
      this.processedVolumes.delete(volumePath);
    });

    this.watcher.on('error', (error: unknown) => {
      console.error(`Watcher error: ${error}`);
    });
  }

  stop(): void {
    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
    }
  }
}
