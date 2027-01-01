#!/usr/bin/env bash
# Maine Trail: The Long Road North - Linux Mint installer
# Installs/updates the game to ~/Games/maine-trail and adds a menu + desktop launcher.
set -e
DIR="$HOME/Games/maine-trail"
ZIP_URL="https://github.com/me1983jt/maine-trail/archive/refs/heads/main.zip"
TMP="$(mktemp -d)"
echo "Downloading latest Maine Trail..."
if command -v curl >/dev/null; then curl -fsSL "$ZIP_URL" -o "$TMP/mt.zip"; else wget -qO "$TMP/mt.zip" "$ZIP_URL"; fi
command -v unzip >/dev/null || sudo apt install -y unzip
unzip -q "$TMP/mt.zip" -d "$TMP"
mkdir -p "$DIR"
cp -r "$TMP"/maine-trail-main/. "$DIR"/
rm -rf "$TMP"

# Launcher: app window in Chromium/Chrome if present (fullscreen), else Firefox.
cat > "$DIR/play.sh" <<'LAUNCH'
#!/usr/bin/env bash
URL="file://$HOME/Games/maine-trail/index.html"
for b in chromium chromium-browser google-chrome google-chrome-stable brave-browser; do
  if command -v "$b" >/dev/null; then exec "$b" --app="$URL" --start-fullscreen --allow-file-access-from-files; fi
done
if command -v firefox >/dev/null; then exec firefox --new-window "$URL"; fi
exec xdg-open "$URL"
LAUNCH
chmod +x "$DIR/play.sh"

ICON="$DIR/assets/spr-rig.png"
[ -f "$ICON" ] || ICON="applications-games"
mkdir -p "$HOME/.local/share/applications"
cat > "$HOME/.local/share/applications/maine-trail.desktop" <<DESK
[Desktop Entry]
Type=Application
Name=Maine Trail: The Long Road North
Comment=Post-apocalyptic trail survival, Miami to Fort Kent
Exec=$DIR/play.sh
Icon=$ICON
Terminal=false
Categories=Game;
DESK
chmod +x "$HOME/.local/share/applications/maine-trail.desktop"
if [ -d "$HOME/Desktop" ]; then
  cp "$HOME/.local/share/applications/maine-trail.desktop" "$HOME/Desktop/"
  chmod +x "$HOME/Desktop/maine-trail.desktop"
  gio set "$HOME/Desktop/maine-trail.desktop" metadata::trusted true 2>/dev/null || true
fi
update-desktop-database "$HOME/.local/share/applications" 2>/dev/null || true
echo "Installed. Find 'Maine Trail' in Menu > Games or on your Desktop. Run this script again anytime to update."
