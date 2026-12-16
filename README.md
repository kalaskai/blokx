# Blokx

[Spela Blokx](https://kalaskai.github.io/blokx/) i webbläsaren på dator eller mobil.

## Testa lokalt

Kör från repots rot med Python 3.

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Öppna [Blokx på localhost](http://localhost:3000/).

## Publicera

Testa ändringen lokalt först. När den är godkänd, lägg upp den på `main`. GitHub Pages publicerar automatiskt. Kontrollera sedan ändringen på [spellänken](https://kalaskai.github.io/blokx/).

## Offlinespel

Höj versionsnumret i `cacheName` i [sw.js](sw.js) när en ny spelversion publiceras. Öppna spelet online för att hämta den nya versionen inför offlinespel.

## Gemensam topplista

Topplistan aktiveras när en server för poänglagring har kopplats in. [Topplistans kod och installationssteg](backend/README.md).
