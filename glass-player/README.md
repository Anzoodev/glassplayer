# Glass Player (Windows .exe)
1. Zainstaluj Node.js 20+ (https://nodejs.org)
2. W tym folderze:  npm install
3. Test:            npm start
4. Budowa .exe:     npm run dist   ->  folder dist/ (instalator + wersja portable)

SoundCloud: kliknij ⚙ w aplikacji i wpisz client_id oraz client_secret z Twojej aplikacji
na SoundCloud (https://soundcloud.com/you/apps). Potem wpisz w pole nazwe utworu i Enter.
YouTube / Spotify: wklej link.

## Budowa w chmurze (bez Node na swoim komputerze)
1. Utworz repo na github.com i wrzuc do niego cala zawartosc tego folderu.
2. Zakladka Actions -> "Build Windows exe" -> Run workflow (buduje tez sam po pushu).
3. Po paru minutach otworz zakonczony przebieg i pobierz "GlassPlayer-windows" z Artifacts (w srodku .exe).
