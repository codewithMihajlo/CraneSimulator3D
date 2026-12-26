# Crane Simulator MS — V2.0

Originalna 3D igra za upravljanje zglobnim kamionskim kranom. Izrađena u React-u,
Vite-u i Three.js-u, bez naloga, API ključeva ili spoljašnjih modela i tekstura.
Kontrole i interfejs na srpskom (latinica).

## Pokretanje

Raspakuj ZIP, otvori folder `CRANE_SIMULATOR_MS` u Visual Studio Code-u i pokreni:

```bash
npm install
npm run dev
```

Otvori adresu koju Vite prikaže, najčešće http://127.0.0.1:5173/.
Preporučen Node.js LTS (22 ili noviji). Na Windows-u možeš pokrenuti i
`START_SIMULATOR.bat`. Prvo pokretanje zahteva pristup npm registru;
nakon instalacije simulator radi lokalno.

Ako PowerShell blokira npm.ps1, izaberi Command Prompt ili koristi
`npm.cmd install` i `npm.cmd run dev`.

## Početak svakog naloga

1. Uključi PTO.
2. Drži taster za izvlačenje stabilizatora dok svi indikatori ne postanu zeleni.
   Možeš izabrati sva četiri ili pojedinačne stabilizatore.
3. Pritisni taster za rasklapanje. Prikazuje se animacija rasklapanja.
4. Pokretima okretnice, 1. cilindra, 2. cilindra i teleskopa približi priključak
   teretu. Kuka je fiksirana za vrh grane, bez vitla.
5. Prihvati teret, podigni ga pomoću cilindara, prenesi u obeleženu zonu,
   precizno ga spusti i oslobodi. Sačekaj da se njihanje smiri.
6. Opcionalno sklopi kran i uvuci stabilizatore pre sledećeg naloga.
   Novi nalog automatski počinje sklopljenim kranom.

## Podrazumevani tasteri

| Taster | Funkcija |
|---|---|
| P | PTO |
| O / K | Izvuci i spusti / uvuci stabilizatore |
| B | Rasklopi / sklopi |
| Q / E | Okretnica levo/desno |
| S / W | 1. cilindar spusti/podigni |
| A / D | 2. cilindar spusti/podigni |
| F / R | Teleskop uvuci/izvuci |
| J / L | Rotator levo/desno (sa hvataljkom) |
| H | Prihvati / oslobodi teret |
| V | Gepard / Kornjača |
| X | STOP / reset STOP-a (ponovo uključi PTO za nastavak) |
| 1 / 2 / 3 / 4 | Kamere |

**Podešavanja → Tastatura:** izaberi bilo koje slovo A–Z za svaku komandu.
Ako je slovo zauzeto, tasteri se zamene. Izmene se čuvaju lokalno.
Možeš istovremeno držati više tastera; komande rade i pomoću miša.
U slobodnoj kameri levi klik i povlačenje rotira pogled, desni klik pomera,
točkić zumira.

## Radni nalozi

Slobodan rad i osam naloga: istovar materijala, čelični profili, čelične cevi,
betonska barijera, precizna montaža, automobil, kontejner i drveni trupci.
Hvataljka sa rotatorom se automatski bira za nalog sa trupcima. U slobodnoj
vežbi biraš priključak dok je kran sklopljen. Nema vitla, viljušaka ili servisnog režima.

## Simulacija

- Animirani teleskop, zglobovi, cilindri, hidraulična creva, rotator i hvataljka.
- Dve brzine komandi (Gepard i Kornjača), istovremeni pokreti više funkcija.
- Pojednostavljeni proračun momenta, pritiska, ugiba krana i njihanja tereta.
- U podešavanjima je uključen fiktivni ograničivač momenta. Kada se isključi,
  ekstremno preopterećenje u igri može izazvati vizuelno prevrtanje i neuspeh naloga.
- Četiri kamere, mini-mapa, ocena preciznosti i istorija rezultata.
- Viši/niži kvalitet grafike, pomoćne oznake i sintetički zvuk.

## Izvorni kod

- `src/App.jsx` — React interfejs i upravljanje aplikacijom.
- `src/controls.js` — konfiguracija tastature, provera zauzetih tastera.
- `src/scene.js` — 3D geometrija, materijali, svetla, kamera, animacije.
- `src/simulation.js` — kinematika, pravila, nalog, fizika i blokade.
- `src/audio.js` — sintetički zvuk, `src/style.css` — stilovi.
- `src/simulation.test.js` — automatizovani testovi.

```bash
npm test
npm run build
npm run preview
```

## Ograničenja

Nezvanična igra; nije sertifikovani trenažer, nije fabrički 3D model kamiona
i ne koristi stvarne hidraulične vrednosti, nosivost, stabilnost ili sekvence
proizvođača. Model krana i kabine je originalna proceduralna geometrija,
sa stilizovanim detaljima evropskog kamiona. Automatsko sklapanje/rasklapanje
je animacija igre. Prevrtanje, ugib, njihanje, moment i kolizije su
pojednostavljene mehanike; provera prepreka je osnovna i nije kompletan fizički
model. Ne koristiti podatke ili postupke iz igre za realni rad.
