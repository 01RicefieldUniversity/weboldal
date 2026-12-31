# csik.app – munkaszabályok

Csík Dániel weboldala: ingyenes, böngészőben futó játékok és oktató programok. Statikus oldal, build nélkül. A felhasználóval magyarul beszélj, egyszerűen.

## Élesítés
- A `main` ág pár percen belül élő a csik.app címen (Cloudflare Pages). Új játék vagy app külön ágon készüljön, és csak Dániel kifejezett jóváhagyása után kerüljön a `main` ágba.
- Feltöltés előtt próbáld ki gép- és telefonméretben, utána nézd meg az élő oldalt.

## Hová mi kerül
- Minden program saját mappában él: `weboldal/<nev>/` → `csik.app/<nev>/`. Itt van a kód egyetlen példánya.
- A nyersanyag (képek, zenék, ötletek, promptok) külön repóban van. Onnan csak a ténylegesen használt fájlokat hozd át, tömörítve. Egy fájl legfeljebb 25 MB lehet.
- Kivétel: a `1956/`, `kinai/` és `manysi/` másolat, saját repójuk is van. Frissítéskor a README végén felsorolt kiegészítéseket meg kell tartani.

## Minden új programhoz kell
1. „← Csík App” sáv: `assets/vissza.css` + `csik-vissza` link (minta: `kinai/index.html`), teljes képernyős játéknál a menüben is.
2. Magyar `title`, `description`, `og:` adatok és 1200×630-as feliratos megosztási kép: `assets/og-<nev>.jpg`.
3. Kártya a kezdőlapon a Játékok vagy az Oktatás résznél, „Részletek” ablakkal. A magyar szöveg a HTML-ben, az angol a `data-en` attribútumban van.
4. Relatív hivatkozások, saját kiszolgálású betűk és könyvtárak; külső cégtől ne töltsön be semmit.
5. A haladás `localStorage`-ba mentődjön, saját kulccsal, try/catch-ben.

## Stílus és adatvédelem
- Sötétzöld felület, narancs Csík App logó (`assets/logo*.svg`), Inter betű. A színek az `index.html` elején, a `:root` alatt vannak.
- Személyes e-mail-cím ne kerüljön az oldalra; a nyilvános kapcsolat Dániel LinkedIn-profilja (az info@csik.app nem működik).
- Új adattárolás, mérés vagy külső szolgáltatás esetén frissítsd az `adatkezeles/index.html` oldalt mindkét nyelven.
