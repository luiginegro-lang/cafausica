APP=/tmp/sim/Debug-iphonesimulator/Cafausica.app
ID=it.lucafausu.cafausica
[ -d "$APP" ] || { echo "app non compilata"; exit 1; }
MIS="extra-extra-large"
[ "$1" = forzata ] && MIS="large"
[ "$1" = vecchia ] && MIS="large extra-extra-large"
RT=$(xcrun simctl list runtimes | grep iOS | tail -1 | grep -oE "com\.apple\.CoreSimulator\.SimRuntime\.iOS[-0-9]+"); echo "runtime $RT"
case "$2" in
 mini) T="iPhone-13-mini iPhone-12-mini iPhone-11-Pro";; max) T="iPhone-16-Pro-Max iPhone-17-Pro-Max";;
 se) T="iPhone-SE-3rd-generation iPhone-16e";; ipad) T="iPad-Pro-11-inch-M4-8GB iPad-Air-11-inch-M3 iPad-A16 iPad-10th-generation";; esac
for t in $T; do U=$(xcrun simctl create prova-$2 com.apple.CoreSimulator.SimDeviceType.$t $RT 2>/dev/null) && break; done
echo "dispositivo $t $U" | tee /tmp/esiti/dispositivo.txt
xcrun simctl boot "$U"; xcrun simctl bootstatus "$U" -b >/dev/null
for m in $MIS; do
  D=/tmp/esiti/$2_$m; mkdir -p "$D"
  xcrun simctl ui "$U" content_size "$m"
  xcrun simctl terminate "$U" $ID 2>/dev/null; xcrun simctl uninstall "$U" $ID 2>/dev/null
  xcrun simctl install "$U" "$APP"; xcrun simctl privacy "$U" grant location $ID; xcrun simctl location "$U" set 40.3062095,18.1662979; 
  if [ "$1" = voce ]; then
    xcrun simctl privacy "$U" grant microphone $ID
    DB="$HOME/Library/Developer/CoreSimulator/Devices/$U/data/Library/TCC/TCC.db"
    sqlite3 "$DB" ".schema access" | head -3 > /tmp/esiti/tcc.txt; sqlite3 "$DB" "select * from access" >> /tmp/esiti/tcc.txt
    sqlite3 "$DB" "insert or replace into access (service,client,client_type,auth_value,auth_reason,auth_version,flags) values ('kTCCServiceSpeechRecognition','$ID',0,2,2,1,0)" 2>&1 | tee -a /tmp/esiti/tcc.txt
    C=$(xcrun simctl get_app_container "$U" $ID data); mkdir -p "$C/Documents"; cp /tmp/voci/*.wav "$C/Documents/"
  fi
  xcrun simctl launch "$U" $ID
  T0=$(date +%s); for i in $(seq 1 12); do xcrun simctl io "$U" screenshot --type=jpeg "$D/avvio_$(printf %02d $i)_$(( $(date +%s) - T0 ))s.jpg" >/dev/null 2>&1; sleep 2; done
  C=$(xcrun simctl get_app_container "$U" $ID data)
  for i in $(seq 1 230); do [ -f "$C/Documents/fine.txt" ] && break; sleep 3; done
  rm -f "$C"/Documents/*.wav; cp "$C"/Documents/*.* "$D"/; xcrun simctl io "$U" screenshot "$D/schermo.png"; cat "$D/misure.txt"
done
exit 0
