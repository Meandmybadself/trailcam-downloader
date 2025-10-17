#!/usr/bin/env node

import { Command } from 'commander';
import * as path from 'path';
import { VolumeMonitor, VolumeInfo } from './volumeMonitor.js';
import { DownloadManager } from './downloadManager.js';
import { eraseDCIMContents, unmountVolume } from './cleanup.js';
import { checkDestinationPermissions, checkFullDiskAccess } from './permissions.js';
import { displayStats, playBeep } from './utils.js';

const program = new Command();

program
  .name('trailcam-downloader')
  .description('Automated SD card downloader for trail cameras')
  .version('1.0.0')
  .argument('<destination>', 'Destination directory for downloaded media')
  .action(async (destination: string) => {
    console.log('🎬 Trail Camera Downloader v1.0.0\n');

    // Resolve and validate destination path
    const destinationPath = path.resolve(destination);

    // Check permissions
    if (!checkFullDiskAccess()) {
      process.exit(1);
    }

    if (!checkDestinationPermissions(destinationPath)) {
      process.exit(1);
    }

    console.log(`💾 Destination: ${destinationPath}\n`);

    // Create download manager
    const downloadManager = new DownloadManager(destinationPath);

    // Define volume processing handler
    const handleVolume = async (volume: VolumeInfo): Promise<void> => {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`🚀 Processing SD card: ${volume.name}`);
      console.log(`${'='.repeat(60)}\n`);

      try {
        // Download files
        const stats = await downloadManager.downloadFromDCIM(volume.dcimPath, volume.name);

        // Display statistics
        displayStats(stats);

        // Erase DCIM contents
        await eraseDCIMContents(volume.dcimPath);

        // Unmount the volume
        unmountVolume(volume.path);

        // Play beep to signal completion
        playBeep();

        console.log(`\n${'='.repeat(60)}`);
        console.log(`✨ ${volume.name} processed successfully!`);
        console.log(`${'='.repeat(60)}\n`);
        console.log('🔍 Ready for next SD card...\n');
      } catch (error) {
        console.error(`\n❌ Error processing ${volume.name}:`);
        console.error(error instanceof Error ? error.message : String(error));
        console.log('\n⚠️  SD card was not unmounted. Please eject manually.\n');
      }
    };

    // Create and start volume monitor
    const monitor = new VolumeMonitor(handleVolume);
    monitor.start();

    // Handle graceful shutdown
    const shutdown = () => {
      console.log('\n\n👋 Shutting down...');
      monitor.stop();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  });

program.parse();
