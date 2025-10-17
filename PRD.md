# Trailcam Downloader

## Problem
We have many trailcams on our property & wish to optimize the process of downloading media and erasing the cards on the trailcams.

## Goal
Create a CLI that:

* Accepts a path for a directory to store images in.
* Creates a date-based folder in the specified directory YYYY-MM-DD
* Watches for when an SD card is mounted to the system (MacOS 15.7.2).
* When an SD card is mounted, find the DCIM folder on the SD card and use the fastest method possible to download the contents of the card into the created folder.
* When download has completed, erase the contents of the DCIM folder
* When erase has completed, beep to signify that the card has been processed.
* Unmount the card
* Show statistics for the copy.

## Notes
* Ensure that the program has the permissions it needs to see the mounted volume and read / write against it.