# Magiske Mig

Agnes' spil i pap: en magisk by med Magiskolen, Arkaden, Dyreparken, Boblebutikken og Koncertsalen. Kører på GitHub Pages og kan installeres som app.

Siden i roden er udgivelsen. Den bygges fra `prototyper/pap` på grenen `pap-kort` (`python3 bygspil.py` laver mappen `app/`, og `udgiv.sh` lægger den her).

- `index.html`: hele spillet i én fil (uden note- og tiderknap; statistikken sender stadig)
- `sw.js`: offline-gemning. Spillet hentes nyt, når der er net; bibliotekerne og lydene gemmes, og en lyd, der er lavet om, hentes igen
- `manifest.webmanifest`, ikonerne: appen (fuld skærm, på langs)
- `udgave.txt`: udgavens nummer; spillet viser en knap, når der findes en nyere
- `lyd/`: alle lydene

Det gamle spil (før pap) ligger stadig i `src/` og i historikken.
