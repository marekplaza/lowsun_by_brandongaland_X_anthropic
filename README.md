# Low Sun, kopia z trybem nocnym

Gra przeglądarkowa: zjazd na longboardzie trzema trasami (Forest, Canyon, Coast).

## Autor oryginału

Grę **Low Sun** stworzył **Brandon Galang** ([@brandongalang](https://x.com/brandongalang) na X, na stronie gry podpisany „MTS @ Anthropic”).

Oryginalna gra: https://claude.ai/artifact/Ad1AgixsAzWAp4y6p6zkCA

To repozytorium jest nieoficjalną kopią. **Trybu nocnego z czołówką nie ma w oryginale i nie jest on dziełem autora gry**: został dodany w tej kopii z pomocą Claude. Prawa do oryginalnej gry i jej zasobów należą do ich autorów, a repozytorium nie nadaje do nich żadnej licencji.

## Uruchomienie

Potrzebna jest przeglądarka z WebGPU, np. aktualny Chrome, oraz Python 3.

- **Mac:** kliknij dwukrotnie `start.command`.
- **Inny system:** uruchom `python3 -m http.server 8123 --bind 127.0.0.1` w folderze `game` i otwórz `http://localhost:8123`.

Gra nie działa po otwarciu samego pliku `index.html`, bo musi być podana przez serwer.

## Tryb nocny

Na ekranie startowym wybierz „After dark, with a head lamp” albo naciśnij `L`. „Sunset” to oryginalny wygląd.

Światło jest w `game/night.js`. Drobne zmiany są też w `main.js`, `start.js` i `index.html` w tym samym folderze.
