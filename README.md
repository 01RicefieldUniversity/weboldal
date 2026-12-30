# csik.app

Csík Dániel weboldala. Statikus oldal, nincs build lépés.

- `index.html` – a kezdőlap; a magyar szöveg a HTML-ben, az angol a `data-en` attribútumokban van
- `assets/` – képek, betűtípus (Inter, SIL OFL)
- `assets/logo.svg`, `logo-jel.svg`, `logo-allo.svg` – a Csík App logó (fekvő, csak a jel, álló)
- `1956/` – az „1956 – A Pincében és a Barikádon” játék futtatható másolata a `01RicefieldUniversity/1956` repóból
- `kinai/` – a „Nǐ hǎo!” kínai nyelvlecke futtatható másolata a `01RicefieldUniversity/china` repóból
- `manysi/` – a „Ма̄ньси ла̄тыӈ” magyar–manysi kezdő nyelvlecke futtatható másolata a `01RicefieldUniversity/Manysi` repóból (a `tools/` mappa nélkül)

Cloudflare Pages beállítás: Framework preset `None`, Build command üres, Build output directory `/`.
