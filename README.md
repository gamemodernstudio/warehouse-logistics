# Oversize Warehouse — Iterácia 1 (MVP)

Hrateľný 3D simulátor vychystávania nadrozmerných paliet. Cieľom je vyzdvihnúť správnu paletu podľa WMS terminálu a doviezť ju na určený bod v návesu.

Sklad obsahuje tri rady po 35 pozícií a každá pozícia má päť vrstiev. Náves na rampe 2 sa nakladá od čela v mriežke 2 × 8; po zaplnení šestnástich miest sa pripočíta 30 € a pribudne transakcia v Banke. Hodnotenie rastie s počtom úspešných paletových úloh a kamiónov. Zostatok, transakcie aj hodnotenie sa ukladajú iba počas aktuálneho hrania a po obnovení stránky sa vynulujú. Údaj výšky vidlíc v termináli je v metroch. Stožiar pri zdvíhaní nad kabínu vysúva vnútornú časť; pred vjazdom do návesu je potrebné vidly spustiť. Počasie v telefóne je offline ukážka, nie živé údaje.

## Spustenie lokálne

Stačí mať nainštalovaný Node.js. Three.js je uložený priamo v priečinku `vendor/`, preto hra po stiahnutí projektu nepotrebuje CDN ani externé API.

V priečinku projektu spustite:

```powershell
node server.mjs
```

Potom otvorte `http://localhost:5173`. Prípadne možno použiť aj ľubovoľný jednoduchý lokálny HTTP server alebo Vite.

## Ovládanie

- `W`/`S` alebo šípky hore/dole: jazda dopredu/dozadu
- `A`/`D` alebo šípky vľavo/vpravo: otáčanie vozíka
- `U` / `J`: zdvihnutie / spustenie vidlíc na výšku zadanej samostatnej police (A–E)
- `E`: zdvihnúť správnu paletu alebo ju položiť na správny bod návesu
- `M`: otvoriť alebo zatvoriť telefón; v aplikácii Oversize možno vybrať miesto a cez „Začať prácu“ prijať prvú zákazku
- Podržanie ľavého alebo pravého tlačidla myši a pohyb: rozhliadanie
- `O` / `L`: plynulé priblíženie / oddialenie kamery; pri otvorenom telefóne sa nemení

## Zverejnenie cez GitHub Pages

1. Prihláste sa na [GitHub](https://github.com/) a vytvorte nový verejný repozitár, napríklad `skladova-hra`.
2. V repozitári zvoľte **Add file → Upload files**. Nahrajte `index.html` a celé priečinky `src` a `vendor` vrátane oboch súborov `three.module.js` a `three.core.js`. Ponechajte štruktúru priečinkov a potvrďte **Commit changes**. `server.mjs` a Node.js nie sú na hostingu potrebné.
3. Otvorte **Settings → Pages**. Pri **Build and deployment** vyberte **Deploy from a branch**, vetvu `main` a priečinok `/ (root)`, potom uložte **Save**.
4. Po dokončení publikovania sa v **Settings → Pages** zobrazí adresa typu `https://POUZIVATEL.github.io/skladova-hra/`. Otvorte ju a skopírujte kamarátovi alebo vyučujúcemu. Zmeny publikovanej hry sa prejavia po nahratí nových súborov a dokončení aktualizácie Pages.

## Iterácia 2 — konkrétne rozšírenia

1. **Skutočné skenovanie v termináli:** po stlačení `E` otvoriť kamerový režim (WebRTC `getUserMedia`) a overiť QR/čiarový kód palety knižnicou ZXing; nesprávny kód má vytvoriť incident.
2. **Plnohodnotný WMS workflow:** telefón pridá prihlásenie obsluhy, potvrdenie lokácie skenom adresy, stav úlohy a front úloh s prioritami / časovým limitom.
3. **Prevádzkové detaily:** regály s viacúrovňovými pozíciami, chodci a bezpečnostné zóny, presnejší model elektrického paleťáka vrátane batérie a hodnotenia bezpečnej jazdy.
