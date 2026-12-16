# Blokx topplista

Spelet körs på GitHub Pages. Topplistan använder en separat HTTPS-adress.

1. Skapa en Cloudflare D1-databas och kör [schema.sql](schema.sql) i databaskonsolen.
2. Skapa en Cloudflare Worker med koden i [worker.mjs](worker.mjs). Anslut D1-databasen som bindningen `DB` och publicera Workern.
3. Kontrollera att `/api/leaderboard` på Workerns adress returnerar `{"entries":[]}`.
4. Ange hela HTTPS-adressen till Workerns `/api/leaderboard` i metataggen `blokx-leaderboard-api` i `index.html`. Höj cacheversionen i `sw.js` och publicera på GitHub Pages.

[Cloudflares guide för att ansluta en D1-databas](https://developers.cloudflare.com/d1/best-practices/remote-development/)
