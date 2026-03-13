# Debbie – Teknisk opgave

## Intro

Sæt omkring 2 timer af. Vi forventer ikke en produktionsklar løsning — vi vil gerne se hvordan du tænker og træffer beslutninger, og at du lægger mærke til de problemer og edge cases der dukker op undervejs, også dem du ikke når at løse.

Du må gerne bruge AI-værktøjer. Vi forventer at du kan forklare alt du afleverer og beslutningerne bag det.

---

## Baggrund

Debbie er en platform til inddrivelse af gæld. Vores kunder opretter sager i systemet når en debitor skylder penge.

Starter-projektet indeholder et simpelt sags- og posteringssystem. En sag repræsenterer en debitor der skylder penge. Alle bevægelser på en sag registreres som vouchers med en type:

- `principal` – det oprindelige skyldige beløb (positivt)
- `interest` – en rentepostering (se nedenfor)
- `payment` – en indbetaling fra debitor (negativt beløb)

Denne opgave handler om at implementere renteberegning oven på det eksisterende system.

---

## Hvad du skal bygge

### Renteberegning

En interest-voucher har en `annual_interest_rate` og en `reference_voucher_id` der peger på den principal-voucher den beregner rente af. Renten skal beregnes dagligt fra interest-voucherens dato og frem, baseret på den refererede vouchers udestående saldo den pågældende dag.

Brug simpel rente: `daglig_rente = udestående_saldo * (årlig_rentesats / 365)`.

Betalinger dækker rente først, derefter hovedstol. Betaler en debitor 500 kr og der er påløbet 200 kr i rente, dækkes renten først og de resterende 300 kr reducerer hovedstolen.

### Sagsstatus

Der skal være et endpoint (og tilhørende frontend) der viser en sags beregnede status: hvad skylder debitor? Hvor meget er rente, og hvor meget er hovedstol?

### Frontend

Frontend'en skal gøre det muligt at se en sags status og registrere betalinger. Du bestemmer selv hvordan du strukturerer den. Der er inkluderet et udgangspunkt, men du er fri til at omstrukturere det.

### Bonus: Afdragsordning

Hvis du har tid, kan du også implementere en afdragsordning. Det er ikke et krav. En afdragsordning oprettes på en sag med et antal afdrag og en startdato. Afdragene forfalder månedligt. Hvis en rate ikke er betalt senest på forfaldsdatoen, er ordningen misligholdt og bortfalder.

---

## Forretningsregler

Det her er de basale regler og et udgangspunkt. Du vil støde på situationer der ikke er beskrevet. Når det sker, forventer vi at du tager en beslutning og dokumenterer den.

---

## Starter-projektet

Projektet er et TypeScript-monorepo med tre pakker:

- `packages/common` – delte typer (`Case`, `Voucher`, `VoucherType`)
- `packages/server` – Express API med PostgreSQL
- `packages/client` – React SPA (Vite) med styled-components

PostgreSQL kører via Docker. Se `README.md` for opsætning.

Projektet er bevidst holdt simpelt og er ikke produktionsklart – det er en del af opgaven at lægge mærke til hvad der mangler. Vi opfordrer dig til at notere dine observationer i refleksionsdelen.

Sæt dig ind i den eksisterende kode og byg videre på den. Du er fri til at tilføje filer, ændre struktur og installere pakker.

---

## Aflevering

Aflever dit projekt som et Git-repository (zip eller link). Vi skal kunne køre det.

Udfyld også refleksionsdelen nedenfor.

---

## Refleksioner

Skriv frit. Vi vil gerne forstå din tankegang.

1. Hvilke edge case eller problemer har du lagt mærke til som du ikke nåede at håndtere?
2. Hvad ville du gøre for at gøre løsningen produktionsklar? Tænk både på din egen kode og det udleverede projekt.
3. Er der beslutninger i din løsning du var i tvivl om? Hvad overvejede du?
