# Desktop Download Chrome extension

This uses Chrome Native Messaging. Chrome starts `native-host.js` only for the click, so no local server or always-running process is needed. The extension is named `aria2-download` and its command is editable from the extension options.

## Install on macOS

1. Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select this directory.
2. Copy the extension ID shown by Chrome.
3. Run:

   ```sh
   ./install-native-host.sh EXTENSION_ID
   ```

4. Right-click any HTTP(S) link and choose **Download with dl**.

The default command is `/opt/homebrew/bin/aria2c -x 16 -s 16 -d ~/Desktop {url}`. Edit it through the extension’s **Details → Extension options** page. Use `{url}` as the link placeholder. Commands are tokenized and executed directly, not through a shell.

For diagnostics, inspect `~/Library/Logs/desktop-download-native-host.log` after trying a download. The service worker console also logs the connection and message-send stages.
