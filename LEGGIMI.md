# Landing The OrderFlow Code

Pagina di download della guida, con contatore dei download.

## Cosa c'è
- `index.html`: la landing.
- `The-OrderFlow-Code.pdf`: la guida che si scarica. Per aggiornarla, sostituisci il file con lo stesso nome e ripubblica.
- `netlify/functions/download.mjs`: conta un download a ogni click su "Scarica il PDF".
- `netlify/functions/statistiche.mjs`: la pagina riservata con i numeri.

## Pubblicare su Netlify (prima volta)
1. Apri il terminale in questa cartella.
2. `npx netlify-cli login` e accedi con il tuo account Netlify.
3. `npx netlify-cli init` e scegli "Create & configure a new site" (oppure collega un sito esistente).
4. Imposta la chiave per le statistiche, scegliendone una lunga e personale:
   `npx netlify-cli env:set STATS_KEY "una-chiave-lunga-solo-tua"`
5. `npx netlify-cli deploy --prod`

## Vedere i download
Apri `https://IL-TUO-SITO.netlify.app/statistiche?chiave=LA-TUA-CHIAVE`
Trovi il totale, gli ultimi 7 giorni, oggi e la lista giorno per giorno. Senza chiave la pagina risponde "Accesso negato".

## Da sapere
- Un download viene contato quando qualcuno clicca "Scarica il PDF" sulla landing. Chi apre il link diretto al PDF non viene contato.
- Se la stessa persona clicca due volte, conta due download.
- I dati restano su Netlify (Netlify Blobs, incluso nel piano gratuito).
