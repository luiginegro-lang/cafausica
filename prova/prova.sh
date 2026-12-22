APP=/tmp/sim/Debug-iphonesimulator/Cafausica.app
ID=it.lucafausu.cafausica
[ -d "$APP" ] || { echo "app non compilata"; exit 1; }
scegli(){ xcrun simctl list devices available | grep -E "$1" | head -1 | grep -oE "[0-9A-F-]{36}"; }
giro(){ # nome udid misura
  D=/tmp/esiti/$1_$3; mkdir -p "$D"
  xcrun simctl ui "$2" content_size "$3"
  xcrun simctl terminate "$2" $ID 2>/dev/null; xcrun simctl uninstall "$2" $ID 2>/dev/null
  xcrun simctl install "$2" "$APP"; xcrun simctl launch "$2" $ID
  C=$(xcrun simctl get_app_container "$2" $ID data)
  for i in $(seq 1 60); do [ -f "$C/Documents/fine.txt" ] && break; sleep 3; done
  cp "$C"/Documents/* "$D"/ 2>/dev/null; echo "== $1 $3"; cat "$D/misure.txt"
}
if [ "$1" = breve ]; then MIS="extra-extra-large accessibility-extra-extra-extra-large"; else MIS="small large extra-extra-large accessibility-extra-extra-extra-large"; fi
xcrun simctl list devices available | grep -E "iPhone|iPad"
for c in "normale:iPhone 1[5-9] \(|iPhone 1[5-9] Pro \(" "max:Pro Max" "piccolo:iPhone SE|iPhone 1[67]e" "ipad:iPad"; do
  N=${c%%:*}; U=$(scegli "${c#*:}"); [ -z "$U" ] && { echo "manca $N"; continue; }
  if [ "$1" = breve ] && [ "$N" != normale ]; then continue; fi
  xcrun simctl boot "$U"; xcrun simctl bootstatus "$U" -b >/dev/null
  for m in $MIS; do giro $N "$U" $m; done
  xcrun simctl shutdown "$U"
done
exit 0
