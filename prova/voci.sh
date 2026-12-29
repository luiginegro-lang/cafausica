mkdir -p /tmp/voci /tmp/esiti; say -v '?' | grep -E ' (it_IT|en_US|en_GB|zh_TW) ' > /tmp/esiti/voci.txt
fai(){ # lingua, regione, quante voci, coppie atteso|frase
 L=$1; R=$2; N=$3; shift 3
 say -v '?' | grep -E " ($R) " | sed -E "s/ +($R) .*//" | grep -vE 'Bad News|Bells|Boing|Bubbles|Cellos|Wobble|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Zarvox|Bahh|Albert' | awk -F' \\\\(' '!v[$1]++' | head -$N | while read -r V; do
  for q in "$@"; do F="${q#*|}"; say -v "$V" -o "/tmp/voci/${L}__$(echo "$V" | sed 's/ (.*//')__${q%%|*}__${F}.wav" --data-format=LEI16@16000 "$F"; done; done; }
fai it it_IT 10 "stop|stop" "vai|vai" "stop|pausa" "vai|riprendi" "niente|vai a prendere le tazze"
fai en 'en_US|en_GB' 8 "stop|stop" "vai|continue"
fai zh zh_TW 3 "stop|暫停" "vai|繼續"
ls /tmp/voci | wc -l
