#!/usr/bin/env bash
# SGC Command · tools/shoot-ui.sh — Headless-Edge-Screenshots für README/Portal
# Nutzung: bash tools/shoot-ui.sh
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
EDGE="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
OUT="$ROOT/blog/screenshots"
mkdir -p "$OUT"
shot() { # $1=url $2=out.png $3=w $4=h $5=budget(ms)
  "$EDGE" --headless=new --disable-gpu --no-sandbox --hide-scrollbars \
    --screenshot="$OUT/$2" --window-size="$3,$4" --virtual-time-budget="$5" "$1" >/dev/null 2>&1
  if [ -f "$OUT/$2" ]; then echo "OK $2 $(stat -c%s "$OUT/$2")"; else echo "FAIL $2"; fi
}
shot "file:///G:/AgentHome/SGC-Command/portal.html"     ui_portal.png       1600 900  9000
shot "file:///G:/AgentHome/SGC-Command/game/index.html" ui_game_title.png   1600 900 12000
shot "file:///G:/AgentHome/SGC-Command/hub.html"        ui_hub.png          1600 900  9000