# Emotikon FX – emoji na fotku

Aplikace se jmenuje **Emotikon FX** (rozhraní, `<title>`, manifest PWA, `apple-mobile-web-app-title`). Repozitář, klíče úložiště (`emojikon-*`), databáze IndexedDB a mezipaměti service workeru si ponechávají původní název `emojikon` – neměnit, jinak by se ztratila uložená data.

Jednoduchá webová aplikace s jedinou funkcí: uživatel nahraje fotku, umístí na ni emoji (posun, změna velikosti) a výsledek exportuje jako jeden plochý obrázek PNG nebo JPEG v plném rozlišení fotky.

Vše běží v prohlížeči, fotka se nikam neodesílá. Žádný backend, žádný build, žádné závislosti. Aplikace je instalovatelná PWA a po prvním spuštění funguje i offline.

## Soubory

- `index.html` – celá aplikace (HTML + CSS + JS, cca 920 řádků).
- `fonts/` – vlastní hostovaná písma: písmo rozhraní `SS3Web-VF.woff2` (≈ 33 kB) a písma emoji `OpenMoji.woff2` (≈ 1 MB), `FluentEmojiColor.woff2` (≈ 3 MB), `Twemoji.woff2` (≈ 0,56 MB) + licenční soubory `LICENSE-SourceSans3.txt`, `LICENSE-OpenMoji.txt`, `LICENSE-FluentEmoji.txt`, `LICENSE-Twemoji.txt` (popis původu a úprav).
- `manifest.json` – manifest PWA (název, ikony, `display: standalone`, barvy, `categories`), nastavený pro kořen `https://emo.formanek.name/`.
- `sw.js` – service worker (mezipaměť pro offline).
- `icons/` – `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (obsah v bezpečné zóně 80 %), `apple-touch-icon.png` (180 px), `favicon-32.png`. Motiv: natočená fotka s krajinou a 😀 na akcentové ploše `#ff5a36`, vykresleno přes canvas fontem Noto Color Emoji.
- `licence.html` – česká stránka s přehledem licencí (aplikace MIT, tabulka převzatých písem s autory a odkazy na `fonts/LICENSE-*.txt`, doporučené uvedení autora u OpenMoji a Twemoji, plné znění MIT); odkaz „Licence“ na konci poznámky v panelu (`target=_blank`), je v `CORE` service workeru.
- `LICENSE` – MIT pro vlastní soubory aplikace (© 2026 Jakub Formánek) s poznámkou, že písma ve `fonts/` a z Google Fonts mají vlastní licence.
- `.htaccess` – `AddDefaultCharset UTF-8`, aby Apache na WEDOS posílal `.txt` licence se správnou češtinou.
- `CLAUDE.md` – tento popis.

## Nasazení

Statické soubory. Finální umístění je kořen subdomény `https://emo.formanek.name/` (WEDOS webhosting; dříve testovací `https://formanek.name/apps/emo/`) – přes FTP nahrát do kořene subdomény `index.html`, `licence.html`, `manifest.json`, `sw.js`, `.htaccess` a složky `icons/` a `fonts/` (`CLAUDE.md` není potřeba). Cesty v HTML a `sw.js` jsou relativní, ale `manifest.json` je nastavený pro kořen domény: `id`, `start_url` i `scope` jsou `/` a ikony mají absolutní cesty `/icons/…` (`id` = identita nainstalované PWA, neměnit, jinak ji prohlížeč bere jako jinou aplikaci). Při nasazení do podsložky vrátit v manifestu `./` a relativní cesty k ikonám. HTTPS je pro PWA nutné (service worker běží jen na HTTPS nebo localhost). Aplikace funguje i jako artefakt na claude.ai (viz Export níže).

## Externí zdroje

Jediný externí požadavek je stylesheet z Google Fonts (jen Noto Color Emoji):

- **Noto Color Emoji** – barevný emoji font, licence SIL OFL 1.1. Google Fonts ho dělí na podmnožiny podle `unicode-range`, prohlížeč stahuje jen potřebné části.

### Písmo rozhraní

- **SS3 Web VF** (`fonts/SS3Web-VF.woff2?v=1`) – variabilní podmnožina **Source Sans 3** (Adobe, verze 3.052, osa `wght` 200–900, Latin, Latin-1, Latin Extended-A), licence **SIL OFL 1.1**. Název „Source“ je vyhrazený (Reserved Font Name), odvozená podmnožina proto nese jiný název; v CSS je rodina `"SS3 Web"`. Dodal uživatel (soubor + OFL).
- Načtení bez probliknutí: `<link rel="preload" as="font" type="font/woff2" crossorigin>` jako první požadavek v `<head>` (URL i s `?v=` musí přesně odpovídat `@font-face`) a `font-display: block`. Text se tak vykreslí rovnou v cílovém písmu (ověřeno: v prvním snímku je font `loaded`). Totéž v `licence.html`.
- Záložní systémová písma v proměnné `--ui` (všechny prvky používají `font: … var(--ui)`): macOS/iOS `-apple-system`, `BlinkMacSystemFont` (SF), Windows `"Segoe UI Variable Text"`, `"Segoe UI"`, Android/ChromeOS `Roboto`, Linux `"Noto Sans"`, `Ubuntu`, `Cantarell`, pak `system-ui`, `"Helvetica Neue"`, `Arial`, `sans-serif`.
- Service worker ukládá písmo rozhraní už při instalaci (`UI_FONT` → mezipaměť `emojikon-fonts`). Při změně souboru zvýšit `?v=` na všech místech (`index.html` 2×, `licence.html` 2×, `sw.js`).

Fallback fontů pro emoji: `"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif` (konstanta `FONT`). Pokud by se Noto nenačetl (např. Safari a formát fontu), vykreslí se systémové emoji.

### Volitelná písma emoji (vlastní soubory v `fonts/`)

Přepínač „Písmo:“ vedle nadpisu Emoji (`#styleSeg`, `STYLES = {noto, openmoji, fluent, twemoji}`, uloženo v `localStorage` `emojikon-style-v1`, výchozí Noto). Písmo platí pro celou scénu – nabídku (CSS proměnná `--efont`), plátno i export (`fontStack()` = zvolené písmo + záložní Noto). Chybějící znaky (Fluent nemá vlajky států, vlastní znaky mimo podmnožinu) se vykreslí Noto.

- **OpenMoji** (openmoji.org, verze 17) – licence **CC BY-SA 4.0**: vyžaduje uvedení autora a sdílení pod stejnou licencí. Font `OpenMoji-color-glyf_colr_0` (COLRv0 – funguje i v Safari). **Upraven**: do GSUB doplněny ligatury ZWJ sekvencí i bez `U+FE0F` (`/tmp/fixom.py` v historii práce: pro každou ligaturu obsahující glyf FE0F přidána kopie bez něj, seřazeno od nejdelší) – Chromium VS16 před tvarováním vynechává a 🐻‍❄️, 🏳️‍🌈, 🏴‍☠️ by se jinak rozpadly na dva znaky.
- **Fluent Emoji Color** (Microsoft, licence **MIT**) z webfontu tetunori/fluent-emoji-webfont (MIT). Zmenšeno fontTools: všechny jednoznakové emoji bez odstínů pleti + sekvence z nabídky (`layout_closure = False`), bez bitmapových tabulek CBDT/CBLC; ponechány COLRv1 (Chrome, Firefox) i SVG (Safari). Fluent nemá vlajky států → Noto.
- **Twemoji** (jdecked/twemoji v17.0.3, pokračování Twitter Twemoji) – grafika **CC BY 4.0** (uvedení autora, bez podmínky stejné licence), kód projektu MIT. Hotový webfont neexistuje, font je **sestavený** nástrojem `nanoemoji --color_format glyf_colr_0 --upem 1024 --ascender 950 --descender -250 --width 1275` (stejné proporce jako Noto) ze SVG `assets/svg` přejmenovaných na `emoji_u<kódy bez fe0f>.svg`, bez variant odstínu pleti (1949 SVG, sestavení ≈ 10 min). Potom doplněn prázdný glyf `U+FE0F` a ligatury i s FE0F (147 sekvencí), aby fungovaly v Chromiu (FE0F vynechává) i v Safari (ponechává). COLRv0 → funguje i v Safari. Obsahuje i vlajky.
- U OpenMoji a Twemoji (licence CC) se pod přepínačem ukáže poznámka (`#styleNote`, název písma a licence podle volby): „Poznámka: Tvoří-li emoji … (licence …) převládající obsah obrázku, uveďte při dalším sdílení jejich autora. Podrobnosti jsou v metadatech souboru a v patičce aplikace.“ Výklad uživatele: emoji s vedlejší funkcí (např. zakrytí obličeje) uvedení autora při sdílení nevyžadují. Licence se píše oficiálně „CC BY 4.0“ / „CC BY-SA 4.0“ (bez spojovníku za CC).
- `@font-face` s `font-display: swap` a verzí v URL (`?v=17b`, `?v=1`, Twemoji `?v=17`) – při změně souboru verzi zvýšit, service worker je ukládá cache-first do trvalé mezipaměti `emojikon-fonts` (až při prvním použití, nejsou v `CORE`). Offline zahřátí (`warm()`) načte glyfy nabídky i ve zvoleném písmu.
- Po načtení fontu překreslí plátno `document.fonts` `loadingdone`. „Smazat všechna data“ vrací Noto.

Možné vylepšení kvůli GDPR: self-hosting fontů. Celý Noto Color Emoji má přes 20 MB – vhodné je podmnožit ho jen na emoji z nabídky (řádově stovky kB).

## Rozhraní

Dvousloupcová mřížka `.app`:

- **Levý panel** (`aside.panel`, šířka `clamp(300px, 30vw, 440px)`): nadpis „Emotikon FX“ + tlačítko „Vybrat soubor“ (`<input type=file accept="image/*">`), záložky skupin emoji (`#tabs`, zalamují se, poslední je „Vlastní“), mřížka emoji (`#grid`), posuvník velikosti (`#size`, 3–80 %), tlačítka Odebrat / Odebrat vše, export Uložit PNG / Uložit JPEG, poznámka o licencích písem (11,5 px, odkaz na openmoji.org) a pod ní odkaz „Smazat všechna data“ (`#wipe`).
- **Plocha** (`main.stage`) s jedním `<canvas id="cv">`, lištou nahoře (`.bgbar`: štítek ukázkového obrázku `#pill` – jen dokud není nahraná fotka, na vzorovém pozadí a širších displejích – a tlačítka `#bgChips`: název nahrané fotky a vzorová pozadí) nápovědou (`#hint`, 52 px nad spodním okrajem, skryje se po prvním dotyku plátna) a vpravo dole ovládáním přiblížení (`.zoom`: `#zOut` −, `#zFit` s aktuálním přiblížením v %, klepnutí = celý obrázek, `#zIn` +).
- Pod 720 px šířky: plátno nahoře (55 dvh), panel pod ním.

Prvky rozhraní jsou záměrně kompaktní (na přání uživatele zmenšeno o 30 %): tlačítka 31 px, záložky 25 px, dlaždice emoji 32 px s glyfem 20 px, vlastní posuvník (dráha 3 px, kolečko 13 px, styly pro WebKit i Firefox). Text tlačítek, záložek a drobných popisků 12 px. Nadpis „Emotikon FX“ 26 px, tloušťka 490 (variabilní písmo; uživatel ji ladil 700 → 350 → 490). Poznámky (`.note`, `.stylenote`, `.cnote`) 11,5 px.

Všechny oválky a tlačítka (`.btn`, `.seg button`, `.tab`, `.bgc`, `.pill`) mají společné pravidlo `display:inline-flex; align-items:center; justify-content:center; line-height:1` – text je vodorovně i svisle na středu stejně všude (na reálném Androidu se dřív lišil štítek `#pill` od tlačítek pozadí). Tlačítka písma a pozadí mají `flex:none` (globální `*{min-width:0}` by je jinak zúžilo pod šířku textu a text by přetekl doprava); `.seg` se při nedostatku místa zalamuje. Výjimka: tlačítko s názvem fotky `.bgc.photo` se smí zúžit (`flex:0 1 auto`, výpustka).

Barvy přes CSS proměnné s `light-dark()` (světlý i tmavý režim, respektuje `data-theme` na `<html>`). Akcent `#ff5a36`.

## Datový model

```js
items = [{ ch: '🦊', x: 0.56, y: 0.7, s: 20 }, ...]
```

- `ch` – emoji (řetězec, může obsahovat VS16, tj. U+FE0F).
- `x`, `y` – střed emoji jako podíl šířky/výšky obrázku (0–1, ořezáno funkcí `c01`).
- `s` – velikost v procentech kratší strany obrázku (`MIN` 3 – `MAX` 80). Velikost písma v px = `s / 100 * min(šířka, výška)`.

Díky relativním souřadnicím je náhled i export ve stejné kompozici nezávisle na rozlišení. Vybraný prvek je v `sel`, výchozí velikost nových emoji v `nextSize`. Pořadí v poli = pořadí vykreslení (poslední je nahoře; uchopený prvek se přesune na konec).

Načtení nové fotky emoji ponechá (souřadnice jsou relativní). `isSample` říká, zda je na ploše ukázkový obrázek. Nahraná fotka je v `photo = {img, w, h, file}` (zůstává v paměti i při přepnutí na vzorové pozadí).

## Nabídka emoji

Objekt `EMOJI` – klíč je název skupiny (Zvířátka, Obličeje, Symboly, Příroda – včetně fází měsíce a slunce, Jídlo a pití, Aktivity, Vlajky, Věci; klíč `'Jídlo a\u00a0pití'` obsahuje pevnou mezeru), hodnota je řetězec emoji oddělených **mezerou** (dělí se `split(' ')`, aby se nerozbily sekvence s VS16, vlajky z regionálních indikátorů ani ZWJ sekvence jako 🏳️‍🌈). Každé emoji má být jen v jedné skupině. Přidání skupiny/emoji = úprava tohoto objektu.

### Kategorie Vlastní

Poslední záložka (`CUSTOM = 'Vlastní'`) není v `EMOJI`, `drawTabs()` ji vykresluje zvlášť:

- První řádek mřížky je formulář `#cForm`: pole `#cIn` (písmo 16 px kvůli zoomu v iOS) → náhled `#cPrev` → tlačítko `#cAdd` „Přidat“ (neaktivní, dokud vstup není platný). Enter = Přidat.
- `parseCustom(v)` přijme vložený znak (vezme první grafém přes `Intl.Segmenter`, takže drží i ZWJ sekvence a vlajky) nebo kód: `U+1F600`, `0x1F600`, `\u{1F600}`, `&#x1F600;`, `&#128512;`, nebo samotné hex číslice (4–6, např. `1f600`). Víc kódů oddělených mezerou/čárkou se spojí (`U+1F3F3 U+FE0F U+200D U+1F308` → 🏳️‍🌈). Odmítne prázdný vstup, samé řídicí/formátovací znaky a náhradní páry.
- Pod formulářem poznámka `.cnote` „Poznámka: Přehled všech Unicode znaků pro emoji naleznete na stránce unicode.org.“ (odkaz `#uniLink`, iframe i „Otevřít v prohlížeči“ vedou natvrdo na https://unicode.org/emoji/charts/emoji-list.html – odkazy z rozcestníku /emoji/charts/ se otevíraly mimo iframe). Klepnutí otevře `<dialog id="uniDlg" class="full">` přes celou aplikaci: lišta s tlačítkem „← Zpět“ (`#uniBack`, zavře), odkazem „Otevřít v prohlížeči“ a návodem (zkopírovat znak, vrátit se, vložit), pod ní `<iframe id="uniFrame">` (src se nastaví až při prvním otevření a pak zůstává, aby se uživatel vrátil na stejné místo). Esc zavírá. Důvod: v PWA by obyčejný odkaz vedl mimo aplikaci. Kdyby unicode.org zakázal vkládání do iframe (nešlo ověřit, kontejner na unicode.org nedosáhne), zůstává odkaz „Otevřít v prohlížeči“. Jako artefakt na claude.ai se dialog nepoužije (sandbox iframy cizích webů blokuje), odkaz se otevře normálně.
- Přidat = uložit na začátek seznamu (duplicitní se přesune dopředu) **a** rovnou umístit na fotku.
- Seznam v `localStorage` pod klíčem `emojikon-custom-v1` (pole řetězců), nejvýš `CMAX = 100`; při překročení se odebere nejstarší a zobrazí se hláška. Počítadlo `n / 100` vedle tlačítka „Upravit seznam“.
- Režim úprav (`cEdit`, tlačítko „Upravit seznam“ / „Hotovo“): dlaždice mají červený rámeček s ×, klepnutí znak ze seznamu odebere.
- Vlastní znaky se do HTML vkládají přes `esc()` (jsou to uživatelská data). Mohou se shodovat s emoji z ostatních skupin – pravidlo jedinečnosti platí jen pro `EMOJI`.
- Neemoji znaky (písmena, ★, →) se na plátně vykreslí záložním písmem v černé barvě.

Klik na emoji → `addEmoji(ch)`: přidá doprostřed s malým rozptylem, vybere ho, zavolá `document.fonts.load()` pro daný glyf a po načtení překreslí.

## Vykreslování

- `layout()` přes `ResizeObserver` nastaví rozměr canvasu podle `devicePixelRatio`.
- `computeFit()` spočítá umístění obrázku na ploše (`fit = {x, y, s}`): základ `baseS()` = celý obrázek s okrajem 20 px (pod 500 px šířky 8 px), krát přiblížení `vz`.
- **Přiblížení zobrazení** (jen náhled, export i souřadnice emoji se nemění): `vz` 1–`VMAX = 8`, `vcx`/`vcy` = bod obrázku (0–1) ve středu plochy. Menší obrázek se centruje, větší se ořízne tak, aby po stranách nezůstal prázdný okraj (hodnoty `vcx`/`vcy` se po ořezu přepočtou). `placeAt(u, v, px, py, nz)` nastaví přiblížení tak, aby bod obrázku (u, v) ležel pod bodem plochy (px, py) – na tom stojí pinch, posun, Ctrl + kolečko i tlačítka (`zoomStep()` → `zoomTo()` kolem středu plochy, krok na další násobek 50 %: 100, 150, 200 … 800 %; z necelé hodnoty, např. 130 % po pinchi, na 150 % nebo 100 %). `toImg(p)` převádí bod plochy na souřadnice obrázku. `resetView()` při každém `setImage()` (nová fotka, přepnutí pozadí, smazání dat); přiblížení se neukládá.
- `render()` nakreslí obrázek a emoji; výběr je čárkovaný čtverec (bílá + akcent posunuté o fázi, viditelné na jakékoli fotce). Volá se throttlovaně přes `schedule()` (requestAnimationFrame).
- `drawEmoji(ctx, ch, cx, cy, px)` – `fillText` s `textBaseline='alphabetic'` a svislým vycentrováním podle `measureText().actualBoundingBoxAscent/Descent` (emoji fonty mají nespolehlivou `middle` baseline).
- `geom(it)` vrací pozici a velikost v pixelech plochy; `hit(x, y)` testuje shora dolů, zásahová oblast je čtverec ±0,62 × velikost písma (min. 22 px).

## Ovládání

Pointer Events na canvasu (`touch-action: none`), aktivní ukazatele v mapě `pts`:

- **1 ukazatel na emoji** → výběr a tažení (`drag`).
- **1 ukazatel mimo emoji** → `pendingDeselect` + `pan`: když se ukazatel pohne o víc než 6 px, posouvá se (přiblížený) obrázek a výběr zůstane; bez pohybu se výběr při puštění zruší. Funguje prstem i myší.
- **2 ukazatele**: je-li aspoň jeden prst na vybraném emoji (zásahová oblast + 16 px), → `pinch` emoji: velikost podle poměru vzdáleností prstů, posun podle středu, po zvednutí jednoho prstu pokračuje tažení zbylým. Jinak → `vpinch` = přiblížení fotky kolem středu prstů (zároveň i posun), po zvednutí jednoho prstu pokračuje posun.
- **Ctrl + kolečko** (v Chromiu i stažení/roztažení prstů na touchpadu) nebo kolečko bez vybraného emoji → přiblížení fotky u ukazatele (`exp(-d · 0,002)`, `d` omezené na ±100); zabrání i přiblížení celé stránky prohlížečem.
- **Kolečko myši** (s vybraným emoji, bez Ctrl) → velikost vybraného po krocích **1 bod** (%) na jeden zub, hodnota se zaokrouhlí na celé číslo (`Math.round(sel.s) ± 1`). Velké `deltaY` (≥ 25 px po převodu `deltaMode`) = jeden krok na událost; malé posuny touchpadu se sčítají v `wAcc` a krok proběhne po 25 px (změna směru součet nuluje).
- **Křížek** v pravém horním rohu rámečku vybraného emoji (`delPos()`, `hitDel()`; poloměr `DR` 11 px, na dotyku 13 px, zásahová oblast +6 px) emoji odebere. Kreslí se jen na plátně, ne do exportu, a posouvá se dovnitř plochy, aby byl vždy celý vidět. Má přednost před zásahem do emoji.
  - **Myš** (`touchMode = false`): křížek je u vybraného emoji vidět vždy.
  - **Dotyk/pero** (`touchMode = true`; určuje se podle `pointerType` posledního ukazatele, výchozí podle `(pointer: coarse)`): křížek je skrytý a `hitDel()` nereaguje, aby se při gestu roztažení nedal omylem trefit. Ukáže se až po **přidržení prstu na emoji** `LP_MS = 500` ms bez pohybu (> `LP_MOVE = 8` px ruší) a bez druhého prstu (krátká vibrace, je-li k dispozici); zmizí `HIDE_MS = 1500` ms po zvednutí prstu (`delShown`, `hideDel()`). Druhý prst, pohyb, výběr jiného emoji nebo smazání ho skryje hned. Nápověda na dotykových zařízeních to zmiňuje.
- **Klávesy**: Delete/Backspace odebere, šipky posouvají (Shift = větší krok).
- Posuvník `#size` mění vybrané emoji i výchozí velikost nových.
- Kurzor `grab`/`grabbing` nad emoji (jen myš). Myš reaguje jen na levé tlačítko (`e.button === 0`).
- **Kontextové menu je vypnuté** (`contextmenu` → `preventDefault`) všude kromě textových polí (vkládání ze schránky) a dialogu s náhledem exportu (ukládání obrázku pravým tlačítkem / dlouhým stiskem).
- **Výběr textu je vypnutý** na celé stránce (`user-select: none`, `-webkit-touch-callout: none`, bez zvýraznění při klepnutí); znovu povolený jen v `input`/`textarea` a pro obrázek v dialogu. Tlačítka mají `touch-action: manipulation` (bez zoomu dvojklepnutím).

## Načtení fotky

`loadFile(f)` – objekt URL → `Image` → `decode()`. EXIF orientaci aplikují moderní prohlížeče automaticky. HEIC nepodporuje většina prohlížečů (hláška uživateli). Funguje i drag & drop na plochu.

Při startu se zobrazí vzorové pozadí Les s liškou, aby šlo aplikaci hned vyzkoušet.

## Vzorová pozadí

Aplikace slouží i jako jednoduchý editor pro malé děti – místo fotky lze vybrat jedno z pěti kreslených pozadí nebo prázdnou plochu. `SCENES = {les, hory, mesto, plaz, ostrov, prazdny}` (klíč → popisek), aktuální v `bg`. Tlačítka v liště nahoře na ploše (`drawChips()`, aktivní má `aria-pressed=true` a akcentovou barvu), přepnutí `showScene(k)`. Emoji při přepnutí zůstávají.

Po nahrání fotky se štítek „Ukázkový obrázek – nahrajte vlastní fotku“ skryje a jako první tlačítko lišty se objeví **název souboru** (oválek `.pchip`, aktivní `.on`; uvnitř tlačítko `.bgc.photo` s data-photo a textem ve `.pname` zkráceným výpustkou – oválek nejvýš 240 px / 170 px na mobilu, celý název v `title`; vedle něj samostatně křížek `.pdel`, takže se název a křížek nikdy nepřekrývají). Klepnutí vrátí fotku (`showPhoto()`), takže omylem zvolené pozadí nic nezničí. Nová fotka nahradí předchozí. Křížek na konci oválku fotku smaže z paměti (`deletePhoto()`: uvolní objektovou URL, `idbDel('photo')`, `photo = null`) a plocha přejde na naposledy zvolené vzorové pozadí `bg`; emoji zůstávají, zobrazí se hláška. Bez potvrzení, stejně jako křížek u emoji.

`sampleImage(kind)` kreslí na canvas 1600 × 1067 (export má tento rozměr, název souboru `<klíč>-emoji.png`), náhodná čísla z pevného semínka (`rnd()`), takže obrázek je pokaždé stejný:

- **Les** – obloha, slunce, tři vrstvy zelených kopců, čtyři jehličnany.
- **Hory** – obloha, slunce, dvě vrstvy šedých zubatých hor (`ridge()`), před nimi zelené kopce bez stromů.
- **Město** – obloha, dvě vrstvy siluet výškových budov (světlejší vzadu, tmavší vpředu, nejvyšší s anténou), dole šedá plocha s obrubníkem.
- **Pláž** – obloha se sluncem, zleva pruh zeleně, písek a moře; zvlněné rozhraní, u břehu bílá pěna.
- **Ostrov** – pohled shora: modrá plocha (radiální přechod), zvlněný žlutý písečný ostrov se světlejším mělčím okrajem, nic dalšího.
- **Prázdný** – jen šedá plocha `#d8d3c9` (barva pozadí plochy ve světlém režimu), export `prazdny-emoji.png`.

## Export

`exportAs('png' | 'jpg')`:

1. Rozměr = původní rozlišení fotky; nad 16 Mpx se zmenší (limit canvasu v iOS Safari), uživatel dostane hlášku.
2. Počká na načtení glyfů všech použitých emoji.
3. Vykreslí na samostatný canvas obrázek a emoji ve stejných relativních souřadnicích (bez rámečku výběru). U JPEG nejdřív bílé pozadí (kvůli průhledným PNG).
4. `toBlob` (JPEG kvalita 0,92), název souboru `<původní-název>-emoji.png|jpg`.

**Metadata exportu** (`addMeta()`, bez knihoven, při chybě se uloží soubor bez nich). Obsah z `metaInfo()`, anglicky (EXIF ASCII neumí diakritiku, `ascii()` ji odstraní): aplikace „Emotikon FX“, datum a čas vytvoření, pozadí (vlastní fotka / název vzorového pozadí – bez názvu souboru), uvedení autora zvoleného písma (`CREDIT[style]`) a v XMP i seznam použitých emoji (`dc:subject`). Polohu ani EXIF původní fotky nepřenáší (canvas je zahodí).

- **PNG**: hned za IHDR chunky `tEXt` Software, Creation Time a `iTXt` (UTF-8) Description, Comment (= uvedení autora), `XML:com.adobe.xmp`; CRC32 počítá `crc32()`.
- **JPEG**: JFIF APP0 z canvasu se vynechá, hned za SOI APP1 EXIF (TIFF little-endian, IFD0: ImageDescription, Orientation = 1, Software, DateTime) a APP1 XMP (`xmp:CreatorTool`, `xmp:CreateDate`, `photoshop:Credit`, `dc:description`, `dc:subject`).
- Ověřeno Pillow: `Image.verify()` (CRC), `im.text`, `getexif()`, průchod segmentů JPEG.

`deliver(blob, name)` – tři cesty:

- **Mimo claude.ai** (vlastní server): klasické stažení přes `<a download>`.
- **Jako artefakt na claude.ai**: sandbox blokuje přímé stahování, používá se capability `downloads` (`window.claude.use('downloads')` → `save({filename, data})`); artefakt ji má deklarovanou. Ošetřeno `declined` a `rate_limited`.
- **Záloha**: dialog s náhledem obrázku a instrukcí „podržte / pravé tlačítko → Uložit obrázek“.

Na iPhonu se stažený soubor uloží do aplikace Soubory, do Fotek přes Sdílet → Uložit obrázek.

## Automatické ukládání

Mobilní systém nainstalovanou PWA v pozadí často ukončí a po návratu se stránka načte znovu – rozdělaná práce se proto průběžně ukládá a při startu obnoví.

- **Fotka**: původní soubor (`File`, včetně EXIF) se při načtení uloží do IndexedDB (databáze `emojikon`, úložiště `kv`, klíč `photo`) – `idbSet()` se čeká před `setImage()`, aby uložený stav nikdy neodkazoval na starou fotku.
- **Scéna**: `localStorage` klíč `emojikon-scene-v1` = `{items, sel, sample, bg, name, tab, size}` (`tab` může být i `Vlastní`, `bg` je klíč vzorového pozadí) (synchronní zápis, spolehlivý i těsně před uspáním).
- **Kdy**: `render()` volá `queueSave()` (debounce 400 ms), přepnutí záložky taky; okamžitě `saveScene()` při `visibilitychange → hidden` a `pagehide`.
- **Obnova**: `restore()` při startu načte uloženou fotku vždy (i když je zvolené vzorové pozadí), aby tlačítko s jejím názvem fungovalo i po znovuotevření; název se bere z uloženého `File.name`.
- `restore()`: dokud neskončí, je `restoring = true` a nic se neukládá. Hodnoty z úložiště se validují (typy, rozsahy `c01`, `MIN`–`MAX`). Když obnova selže nebo nic uloženo není, zobrazí se pozadí Les s liškou.
- V nainstalované aplikaci se volá `navigator.storage.persist()`, aby prohlížeč uložená data sám nemazal.
- Jako artefakt na claude.ai může úložiště chybět nebo vyhazovat výjimky – vše je v `try/catch`, aplikace pak jen neukládá.
- **Smazat všechna data** (`#wipe`, tlačítko vzhledu odkazu: šedý text 12 px, podtržení 1 px světle modré `#a9d3f7`, po najetí tmavší `#1d6fc4`). Pojistka: první klepnutí změní text na „Opravdu smazat vše? Klepněte znovu.“ (akcentová barva), bez druhého klepnutí se do 4 s vrátí. `wipeAll()` smaže z `localStorage` všechny klíče `emojikon-*` (scéna, Vlastní), z IndexedDB fotku, vyprázdní seznam Vlastní, vrátí první záložku, velikost, pozadí Les s liškou a nápovědu. Mezipaměť service workeru (aplikace, fonty) zůstává – nejsou to data uživatele. Po smazání se výchozí stav hned zase uloží jako běžná scéna.
- Uložená je vždy jen poslední rozdělaná práce, na jednom zařízení a v jednom prohlížeči. Při změně formátu scény zvýšit verzi klíče (`-v2`).

## PWA

- V `<head>`: `<link rel="manifest">`, `theme-color` pro světlý/tmavý režim, favicon, `apple-touch-icon`, `apple-mobile-web-app-title`.
- **Instalace**: Chromium (Android, desktop) vyvolá `beforeinstallprompt` → zobrazí se tlačítko „Nainstalovat aplikaci“ (`#installBox`, `#install`), po instalaci (`appinstalled`) zmizí. Na iOS/iPadOS mimo režim standalone se místo toho ukáže návod „Sdílet → Přidat na plochu“ (`#iosHint`). Jako artefakt na claude.ai se nic z toho nezobrazuje.
- **Registrace** `sw.js` jen na HTTPS nebo localhost a ne jako artefakt (sandbox service workery nepovoluje).
- **Strategie mezipaměti v `sw.js`**:
  - navigace (stránka) – nejdřív síť, offline z mezipaměti; aktualizace `index.html` se tak projeví hned,
  - vlastní soubory (ikony, manifest) – stale-while-revalidate v mezipaměti `VERSION`,
  - vlastní fonty `fonts/` – cache-first v `emojikon-fonts` (písmo rozhraní předem při instalaci, písma emoji až při použití),
  - `fonts.googleapis.com` (CSS) – stale-while-revalidate, `fonts.gstatic.com` (soubory fontů, verze v URL) – cache-first; obojí v trvalé mezipaměti `emojikon-fonts`.
- **Offline emoji**: Google Fonts dělí Noto Color Emoji na podmnožiny. Jakmile service worker stránku ovládá, aplikace jednou zavolá `document.fonts.load()` se všemi emoji z `EMOJI` → stáhnou se právě potřebné podmnožiny a service worker je uloží. Nové emoji v nabídce se tak dostanou do mezipaměti samy.
- **Při každém vydání zvýšit `VERSION` v `sw.js`** (`emojikon-v1` → `v2` …), jinak ikony/manifest zůstanou ze staré mezipaměti. Při přidání nového souboru ho doplnit do `CORE`.
- Mezipaměť fontů se nečistí; když Google změní verzi fontu, staré soubory v ní zůstanou (zanedbatelné).

## Testování

Ověřeno v Chromiu (desktop 1534 × 773, 1100 × 700, mobilní emulace 390 × 780 s dotykem) a uživatelem v reálném provozu na serveru. PWA: přes `python3 -m http.server` na localhostu – `Page.getInstallabilityErrors` (CDP) bez chyb, service worker aktivní, offline reload a offline export fungují. Autosave: nahrát fotku, přidat a posunout emoji, zavřít stránku a otevřít znovu → export je pixelově shodný s exportem před zavřením; po „Odebrat vše“ a znovunačtení zůstane plocha bez emoji. Vlastní: převod všech formátů kódu, limit 100 (102 přidání → 100 a hláška), odebírání v režimu úprav, obnova seznamu i záložky po znovunačtení; kontextové menu zablokované na plátně a záložkách, v poli povolené. Pozadí: všech pět přepnout a prohlédnout, po znovunačtení se obnoví zvolené, export `hory-emoji.png`; křížek odebere vybrané emoji. Fotka: nahrát, přepnout na pozadí, tlačítkem s názvem souboru zpět (export v rozměru fotky), totéž po znovunačtení. Křížek u názvu: fotka zmizí z lišty i z IndexedDB, plocha přejde na poslední pozadí, po znovunačtení se nevrátí. Dotykový křížek (CDP `Input.dispatchTouchEvent`): krátké klepnutí na místo křížku ani roztažení s prstem na něm emoji nesmaže; přidržení 0,7 s + klepnutí na křížek smaže (i 1,3 s po zvednutí prstu); po 1,8 s od zvednutí prstu už křížek nereaguje; tažení křížek neukáže; myší se maže hned. Kolečko: 3 zuby nahoru = +3 body, pět malých posunů po 10 px = +2 body. Přiblížení: roztažení dvěma prsty mimo emoji přiblíží (velikost emoji beze změny), s prstem na emoji mění velikost emoji (přiblížení beze změny); posun jedním prstem výběr nezruší, klepnutí mimo emoji ano; export při přiblížení pixelově shodný; tlačítka +, − a 100 %; na desktopu Ctrl + kolečko přibližuje, samotné kolečko s vybraným emoji mění velikost. Písma: přepnutí Noto/OpenMoji/Fluent/Twemoji změní nabídku, plátno i export; 🐻‍❄️ a 🏳️‍🌈 mají v každém písmu šířku jednoho znaku (měřeno `measureText`); vlajky ve Fluent přes Noto; volba přežije znovunačtení, smazání dat vrátí Noto. Smazat všechna data: první klepnutí jen ptá a po 4 s se vrátí, dvě klepnutí smažou fotku, Vlastní, záložku i velikost, stav po znovunačtení je výchozí. Pozor: v testovacím kontejneru Claude je `fonts.googleapis.com` blokovaný, emoji se tam vykreslují lokálně nainstalovaným Noto. Při změnách kontrolovat: tažení, pinch na mobilu, kolečko, export PNG i JPEG (rozměr = rozměr fotky), viditelnost všech záložek a emoji v panelu, světlý i tmavý režim.

## Konvence

- Celé rozhraní je česky. Pro výzvy k akci se používá „klepněte“ (ne „klikněte“ ani „ťukněte“), na mobilu i na desktopu.
- Pevné mezery podle českého pravopisu: za jednopísmennými předložkami a spojkami (v, s, z, k, o, u, a, i), mezi číslem a jednotkou či znakem (`18 %`, `1600 × 1067 px`), v názvu s číslem verze a před pomlčkou uprostřed věty. V HTML jako `&nbsp;`, v JS řetězcích jako `\u00a0` (ne doslovný neviditelný znak).
- Vlastní kód je pod MIT (`LICENSE`); při přidání převzaté části doplnit `licence.html` (tabulka) a licenční soubor.
- Logika aplikace zůstává v jednom souboru `index.html`, vedle něj jen soubory PWA. Bez knihoven a build kroku.
- Skript je obalen blokem `{ ... }` a umístěn na konci `<body>`.
