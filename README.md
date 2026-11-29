# Local Organizer

Local Organizer is a small Windows app for reviewing file-organization suggestions before moving anything.

## Run it

1. Install Python 3 if it is not already installed.
2. Double-click `start_organizer.cmd`.
3. Use a current version of Microsoft Edge or Google Chrome and choose a folder.

The app runs a small web server on `127.0.0.1` and opens it in your browser. Close the console window or press Ctrl+C in it to stop the app.

## What it does

- Scans files directly inside the folder you choose; it does not scan nested folders.
- Groups suggestions by file extension and explains the rule used.
- Lets you search, change destinations, and select which files to move.
- Shows name conflicts and never intentionally replaces an existing destination file.
- Moves files only after you review and confirm the selected moves.

File names, extensions, and sizes are inspected locally. File contents are not read, and nothing is sent to an AI service or uploaded. The browser asks for access to the folder you choose.

## License

This project is distributed under the MIT License. See `LICENSE` for details.
