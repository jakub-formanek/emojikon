# Emojikon – emoji na fotku

Jednoduchá webová aplikace s jedinou funkcí: uživatel nahraje fotku, umístí na ni emoji (posun, změna velikosti) a výsledek exportuje jako jeden plochý obrázek PNG nebo JPEG v plném rozlišení fotky.

Vše běží v prohlížeči, fotka se nikam neodesílá. Žádný backend, žádný build, žádné závislosti.

## Soubory

- `index.html` – celá aplikace v jednom souboru (HTML + CSS + JS, cca 400 řádků).
- `CLAUDE.md` – tento popis.

## Nasazení

Statický soubor. Produkčně běží na WEDOS webhostingu na `https://formanek.name/apps/emo/` – stačí nahrát `index.html` přes FTP do cílové složky. Doporučeno HTTPS (kvůli stahování exportu). Aplikace funguje i jako artefakt na claude.ai (viz Export níže).

## Externí zdroje

Jediný externí požadavek je stylesheet z Google Fonts:

- **Noto Color Emoji** – barevný emoji font, licence SIL OFL 1.1. Google Fonts ho dělí na podmnožiny podle `unicode-range`, prohlížeč stahuje jen potřebné části.
- **Rubik** (400/500/700) – písmo rozhraní.

Fallback fontů pro emoji: `"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif` (konstanta `FONT`). Pokud by se Noto nenačetl (např. Safari a formát fontu), vykreslí se systémové emoji.

Možné vylepšení kvůli GDPR: self-hosting fontů. Celý Noto Color Emoji má přes 20 MB – vhodné je podmnožit ho jen na emoji z nabídky (řádově stovky kB).

## Rozhraní

Dvousloupcová mřížka `.app`:

- **Levý panel** (`aside.panel`, šířka `clamp(300px, 30vw, 440px)`): nadpis + tlačítko „Vybrat fotku“ (`<input type=file accept="image/*">`), záložky skupin emoji (`#tabs`, zalamují se), mřížka emoji (`#grid`), posuvník velikosti (`#size`, 3–80 %), tlačítka Odebrat / Odebrat vše, export Uložit PNG / Uložit JPEG, poznámka o licenci (10,5 px).
- **Plocha** (`main.stage`) s jedním `<canvas id="cv">`, štítkem ukázkového obrázku (`#pill`) a nápovědou (`#hint`, skryje se po prvním dotyku plátna).
- Pod 720 px šířky: plátno nahoře (55 dvh), panel pod ním.

Prvky rozhraní jsou záměrně kompaktní (na přání uživatele zmenšeno o 30 %): tlačítka 31 px, záložky 25 px, dlaždice emoji 32 px s glyfem 20 px, vlastní posuvník (dráha 3 px, kolečko 13 px, styly pro WebKit i Firefox). Text tlačítek 11 px.

Barvy přes CSS proměnné s `light-dark()` (světlý i tmavý režim, respektuje `data-theme` na `<html>`). Akcent `#ff5a36`.

## Datový model

```js
items = [{ ch: '🦊', x: 0.56, y: 0.7, s: 20 }, ...]
```

- `ch` – emoji (řetězec, může obsahovat VS16, tj. U+FE0F).
- `x`, `y` – střed emoji jako podíl šířky/výšky obrázku (0–1, ořezáno funkcí `c01`).
- `s` – velikost v procentech kratší strany obrázku (`MIN` 3 – `MAX` 80). Velikost písma v px = `s / 100 * min(šířka, výška)`.

Díky relativním souřadnicím je náhled i export ve stejné kompozici nezávisle na rozlišení. Vybraný prvek je v `sel`, výchozí velikost nových emoji v `nextSize`. Pořadí v poli = pořadí vykreslení (poslední je nahoře; uchopený prvek se přesune na konec).

Načtení nové fotky emoji ponechá (souřadnice jsou relativní).

## Nabídka emoji

Objekt `EMOJI` – klíč je název skupiny (Zvířátka, Obličeje, Symboly, Příroda – včetně fází měsíce a slunce, Jídlo a pití, Aktivity, Vlajky, Věci; klíč `'Jídlo a\u00a0pití'` obsahuje pevnou mezeru), hodnota je řetězec emoji oddělených **mezerou** (dělí se `split(' ')`, aby se nerozbily sekvence s VS16, vlajky z regionálních indikátorů ani ZWJ sekvence jako 🏳️‍🌈). Každé emoji má být jen v jedné skupině. Přidání skupiny/emoji = úprava tohoto objektu.

Klik na emoji → `addEmoji(ch)`: přidá doprostřed s malým rozptylem, vybere ho, zavolá `document.fonts.load()` pro daný glyf a po načtení překreslí.

## Vykreslování

- `layout()` přes `ResizeObserver` nastaví rozměr canvasu podle `devicePixelRatio`.
- `computeFit()` spočítá umístění obrázku na ploše (`fit = {x, y, s}`, okraj 20 px, pod 500 px šířky 8 px).
- `render()` nakreslí obrázek a emoji; výběr je čárkovaný čtverec (bílá + akcent posunuté o fázi, viditelné na jakékoli fotce). Volá se throttlovaně přes `schedule()` (requestAnimationFrame).
- `drawEmoji(ctx, ch, cx, cy, px)` – `fillText` s `textBaseline='alphabetic'` a svislým vycentrováním podle `measureText().actualBoundingBoxAscent/Descent` (emoji fonty mají nespolehlivou `middle` baseline).
- `geom(it)` vrací pozici a velikost v pixelech plochy; `hit(x, y)` testuje shora dolů, zásahová oblast je čtverec ±0,62 × velikost písma (min. 22 px).

## Ovládání

Pointer Events na canvasu (`touch-action: none`), aktivní ukazatele v mapě `pts`:

- **1 ukazatel na emoji** → výběr a tažení (`drag`).
- **1 ukazatel mimo emoji** → `pendingDeselect`; výběr se zruší až při puštění, pokud mezitím nepřibyl druhý prst (aby šlo pinchovat i s prvním prstem mimo emoji).
- **2 ukazatele + vybrané emoji** → `pinch`: velikost podle poměru vzdáleností prstů, posun podle středu. Po zvednutí jednoho prstu pokračuje tažení zbylým.
- **Kolečko myši** → velikost vybraného (`exp(-deltaY * 0.0015)`).
- **Klávesy**: Delete/Backspace odebere, šipky posouvají (Shift = větší krok).
- Posuvník `#size` mění vybrané emoji i výchozí velikost nových.
- Kurzor `grab`/`grabbing` nad emoji (jen myš).

## Načtení fotky

`loadFile(f)` – objekt URL → `Image` → `decode()`. EXIF orientaci aplikují moderní prohlížeče automaticky. HEIC nepodporuje většina prohlížečů (hláška uživateli). Funguje i drag & drop na plochu.

Při startu se zobrazí vygenerovaný ukázkový obrázek (`sampleImage()` – obloha, slunce, kopce, stromy, 1600 × 1067) s liškou, aby šlo aplikaci hned vyzkoušet.

## Export

`exportAs('png' | 'jpg')`:

1. Rozměr = původní rozlišení fotky; nad 16 Mpx se zmenší (limit canvasu v iOS Safari), uživatel dostane hlášku.
2. Počká na načtení glyfů všech použitých emoji.
3. Vykreslí na samostatný canvas obrázek a emoji ve stejných relativních souřadnicích (bez rámečku výběru). U JPEG nejdřív bílé pozadí (kvůli průhledným PNG).
4. `toBlob` (JPEG kvalita 0,92), název souboru `<původní-název>-emoji.png|jpg`.

`deliver(blob, name)` – tři cesty:

- **Mimo claude.ai** (vlastní server): klasické stažení přes `<a download>`.
- **Jako artefakt na claude.ai**: sandbox blokuje přímé stahování, používá se capability `downloads` (`window.claude.use('downloads')` → `save({filename, data})`); artefakt ji má deklarovanou. Ošetřeno `declined` a `rate_limited`.
- **Záloha**: dialog s náhledem obrázku a instrukcí „podržte / pravé tlačítko → Uložit obrázek“.

Na iPhonu se stažený soubor uloží do aplikace Soubory, do Fotek přes Sdílet → Uložit obrázek.

## Testování

Ověřeno v Chromiu (desktop 1534 × 773, 1100 × 700, mobilní emulace 390 × 780 s dotykem) a uživatelem v reálném provozu na serveru. Při změnách kontrolovat: tažení, pinch na mobilu, kolečko, export PNG i JPEG (rozměr = rozměr fotky), viditelnost všech záložek a emoji v panelu, světlý i tmavý režim.

## Konvence

- Celé rozhraní je česky. Pro výzvy k akci se používá „klepněte“ (ne „klikněte“ ani „ťukněte“), na mobilu i na desktopu.
- Pevné mezery podle českého pravopisu: za jednopísmennými předložkami a spojkami (v, s, z, k, o, u, a, i), mezi číslem a jednotkou či znakem (`18 %`, `1600 × 1067 px`), v názvu s číslem verze a před pomlčkou uprostřed věty. V HTML jako `&nbsp;`, v JS řetězcích jako `\u00a0` (ne doslovný neviditelný znak).
- Vše zůstává v jednom souboru, bez knihoven a build kroku.
- Skript je obalen blokem `{ ... }` a umístěn na konci `<body>`.
