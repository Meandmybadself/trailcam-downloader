# Trail Camera Downloader

Automated SD card downloader for trail cameras. Continuously monitors for SD card insertions, automatically downloads media files to date-organized folders, erases the card, and safely ejects it.

## Features

- 🔄 **Continuous Monitoring** - Runs indefinitely, processing multiple SD cards sequentially
- 📸 **Automatic Detection** - Detects removable media with DCIM folders
- 📅 **Date Organization** - Creates folders named `YYYY-MM-DD` for each download
- ⚡ **Fast Copying** - Efficient file transfer with real-time progress tracking
- 📊 **Statistics** - Displays file count, total size, duration, and transfer speed
- 🗑️ **Auto Cleanup** - Erases DCIM contents after successful download
- 🔔 **Audio Feedback** - Plays system beep when download completes
- ⏏️ **Safe Ejection** - Automatically unmounts the SD card when done
- 🛡️ **Error Handling** - Graceful handling of failures and edge cases

## Requirements

- macOS (uses `diskutil` for volume detection)
- Node.js 16 or higher
- Full Disk Access permission for your terminal application

## Installation

```bash
# Clone or download this repository
cd trailcam-downloader

# Install dependencies
npm install

# Build the project
npm run build

# Optional: Install globally
npm link
```

## Setup

### Grant Full Disk Access

Before running the application, you must grant Full Disk Access to your terminal:

1. Open **System Settings**
2. Go to **Privacy & Security** > **Full Disk Access**
3. Click the **+** button
4. Add your terminal application (Terminal.app, iTerm.app, etc.)
5. Restart your terminal

## Usage

```bash
# Run with npm
npm start /path/to/destination

# Or if installed globally
trailcam-downloader /path/to/destination

# Or run directly with ts-node (development)
npm run dev /path/to/destination
```

### Example

```bash
trailcam-downloader ~/Pictures/TrailCam
```

This will:
1. Start monitoring `/Volumes` for SD card insertions
2. When an SD card with a DCIM folder is detected:
   - Copy all files to `~/Pictures/TrailCam/YYYY-MM-DD/`
   - Show progress during copy
   - Display statistics
   - Erase the DCIM folder contents
   - Play a beep sound
   - Safely eject the SD card
3. Wait for the next SD card
4. Repeat until you press **Ctrl+C** to exit

## Workflow

```
┌─────────────────────────────────────────────────────┐
│  Insert SD Card                                      │
└──────────────────┬──────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────┐
│  Detect Volume Mount                                 │
│  ✓ Check if removable media                         │
│  ✓ Check for DCIM folder                            │
└──────────────────┬──────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────┐
│  Create Destination Folder                           │
│  ~/destination/YYYY-MM-DD/                           │
└──────────────────┬──────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────┐
│  Copy Files                                          │
│  Progress: 150/150 (100%) - IMG_0150.JPG            │
└──────────────────┬──────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────┐
│  Display Statistics                                  │
│  Files: 150 | Size: 2.4 GB | Time: 45s              │
└──────────────────┬──────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────┐
│  Erase DCIM Contents                                 │
└──────────────────┬──────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────┐
│  Unmount SD Card + Beep                              │
└──────────────────┬──────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────┐
│  Ready for Next SD Card                              │
└─────────────────────────────────────────────────────┘
```

## Demo

![Trail Camera Downloader in action](demo.jpg)

## Output Example

```
🎬 Trail Camera Downloader v1.0.0

💾 Destination: /Users/you/Pictures/TrailCam

🔍 Monitoring for SD card mounts...
📍 Watching /Volumes directory
Press Ctrl+C to exit

💾 Detected volume: BROWNING
📸 Found DCIM folder at: /Volumes/BROWNING/DCIM

============================================================
🚀 Processing SD card: BROWNING
============================================================

📂 Copying to: /Users/you/Pictures/TrailCam/2025-10-17
📋 Found 150 files to copy
⏳ Progress: 150/150 (100%) - IMG_0150.JPG
✅ Copy completed

=== Copy Statistics ===
Files copied: 150
Total size: 2.4 GB
Duration: 45s
Average speed: 54.6 MB/s
======================

🗑️  Erasing DCIM folder contents...
✅ DCIM contents erased
⏏️  Unmounting BROWNING...
✅ Volume unmounted

============================================================
✨ BROWNING processed successfully!
============================================================

🔍 Ready for next SD card...
```

## Project Structure

```
trailcam-downloader/
├── src/
│   ├── index.ts           # CLI entry point
│   ├── volumeMonitor.ts   # SD card detection & monitoring
│   ├── downloadManager.ts # File copying logic
│   ├── cleanup.ts         # Erase & unmount functionality
│   ├── permissions.ts     # Permission checking
│   └── utils.ts           # Helper functions
├── dist/                  # Compiled JavaScript
├── package.json
├── tsconfig.json
└── README.md
```

## Troubleshooting

### "Full Disk Access required" Error

Grant Full Disk Access to your terminal (see Setup section above).

### SD Card Not Detected

- Verify the SD card mounts at `/Volumes/[NAME]`
- Check that the SD card has a `DCIM` folder
- Ensure the SD card is formatted as ExFAT, FAT32, or NTFS

### Permission Errors

- Verify you have write access to the destination directory
- Check that the destination path exists or can be created

### Files Not Copying

- Ensure sufficient disk space in destination
- Check that files aren't locked or in use

## Development

```bash
# Install dependencies
npm install

# Run in development mode with ts-node
npm run dev /path/to/destination

# Build TypeScript
npm run build

# Run built version
npm start /path/to/destination
```

## License

ISC

## Contributing

Issues and pull requests welcome!
