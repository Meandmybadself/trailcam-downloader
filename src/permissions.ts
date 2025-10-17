import * as fs from 'fs';
import { execSync } from 'child_process';

export function checkDestinationPermissions(destinationPath: string): boolean {
  try {
    // Check if directory exists and is writable
    if (fs.existsSync(destinationPath)) {
      fs.accessSync(destinationPath, fs.constants.W_OK);
    } else {
      // Try to create the directory
      fs.mkdirSync(destinationPath, { recursive: true });
    }
    return true;
  } catch (error) {
    console.error(`❌ Cannot write to destination directory: ${destinationPath}`);
    console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
}

export function checkVolumeAccess(): void {
  const volumesPath = '/Volumes';

  try {
    fs.accessSync(volumesPath, fs.constants.R_OK);
  } catch (error) {
    console.warn('⚠️  Warning: Cannot access /Volumes directory');
    console.warn('You may need to grant Full Disk Access to your terminal application.');
    console.warn('Go to: System Settings > Privacy & Security > Full Disk Access');
  }
}

export function checkFullDiskAccess(): boolean {
  try {
    // Attempt to read a protected location
    fs.readdirSync('/Volumes');
    return true;
  } catch (error) {
    console.error('❌ Full Disk Access required');
    console.error('Please grant Full Disk Access to your terminal application:');
    console.error('1. Open System Settings');
    console.error('2. Go to Privacy & Security > Full Disk Access');
    console.error('3. Add your terminal application (Terminal, iTerm, etc.)');
    console.error('4. Restart your terminal and try again');
    return false;
  }
}
