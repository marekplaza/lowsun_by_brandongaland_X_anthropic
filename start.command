#!/bin/bash
# Double-click to play the local copy of Low Sun. Close this window to stop it.
cd "$(dirname "$0")/game" || exit 1
PORT=8123
(sleep 1; open -a "Google Chrome" "http://localhost:$PORT/" || open "http://localhost:$PORT/") &
exec python3 -m http.server "$PORT" --bind 127.0.0.1
