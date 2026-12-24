#!/bin/zsh
set -euo pipefail

if [[ $# -ne 1 ]]; then
  echo "Usage: $0 EXTENSION_ID" >&2
  exit 1
fi

extension_id="$1"
root="${0:A:h}"
host_dir="$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts"
host_path="$host_dir/com.local.desktop_download.json"

mkdir -p "$host_dir"
chmod +x "$root/native-host.js"

python3 - "$host_path" "$root/native-host.js" "$extension_id" <<'PY'
import json, sys
path, script, extension_id = sys.argv[1:]
manifest = {
    "name": "com.local.desktop_download",
    "description": "Launches the local dl command for Chrome",
    "path": script,
    "type": "stdio",
    "allowed_origins": [f"chrome-extension://{extension_id}/"]
}
with open(path, "w") as f:
    json.dump(manifest, f, indent=2)
    f.write("\n")
PY

echo "Installed native host: $host_path"
