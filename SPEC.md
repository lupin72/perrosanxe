# Gracias, perro — Spec

Fonte unica dei requisiti. Ogni richiesta del cliente finisce qui **prima** di toccare il codice.
Prima di ogni modifica: rileggere questo file. Dopo: verificare i punti toccati.

## Concept

- Sito per ringraziare Pedro Sánchez ("Perro Sanxe"). Livello Awwwards: "WOW, super WOW", ottima tipografia, animazioni da 10.
- Stack: Astro (static), three.js, GSAP. Repo pubblico GitHub, deploy su **Cloudflare Pages** con dominio **https://graciasperro.es** (www → senza www) e il sito **in root** (`base: '/'`, niente sottocartella `/perrosanxe/`). Tutti i percorsi passano da `import.meta.env.BASE_URL`.
- Flusso:
  1. Si apre con il modello 3D del cane, che si può ruotare trascinando.
  2. Click → la testa si apre ed escono tutte le riforme: **solo titoli**, con tipografia cool.
  3. Alla fine la testa si chiude, il modello torna allo stato iniziale e sopra compare «Gracias, perro.».
- **Release v2** (branch `release/v2`, non va su `main` finché il cliente non approva):
  1. **Show guidabile**: lo show va avanti da solo con i tempi di sotto, ma chi guarda può andare avanti/indietro (rotella, swipe verticale, frecce ←→↑↓) e saltare a un anno dalla timeline in basso (tacche 2018 → 2026 al posto della barra). La navigazione **non rompe le regole di fluidità**: un comando durante l'entrata aspetta che il titolo sia arrivato; durante la pausa fa partire subito l'uscita; il titolo successivo entra solo dopo l'uscita del precedente. Il titolo di destinazione si prepara un frame prima dell'uscita.
  2. **Capitoli per anno**: quando cambia l'anno, un anno gigante (solo contorno, dietro i titoli) cambia con translate in maschera + opacity.
  3. **Cane vivo** (in attesa): oltre a seguire il puntatore e respirare, scodinzola, inclina la testa e muove le orecchie quando il puntatore è sopra di lui; scodinzola forte quando lo si accarezza.
  4. **Indice finale**: pulsante «Todas las reformas» (in basso a destra, nella cella di «Saltar», mai insieme) che apre l'elenco completo per anno, ogni voce con link alla norma sul BOE. Su mobile il pulsante dice solo «Reformas ↗» (mai su due righe); con schermo basso (telefono in orizzontale) il suggerimento di navigazione sparisce.

## Testi e brand

- Niente logo «Perro Sanxe» e niente «Perro Sanxe» nel preloader: resta **solo come scritta di sfondo**.
- Niente «Un agradecimiento».
- Niente «Ábrele la cabeza»: si può leggere come violenza («abrir la cabeza» = spaccare la testa). Niente nemmeno «Mira qué tiene en la cabeza» (si legge come presa in giro: «guarda cosa ha in testa»). Il pulsante dice **«Acarícialo»** (si accarezza il cane e la testa si apre) e, dopo lo show, **«Acarícialo otra vez»**.
- «Gracias, perro.» su **una sola riga**, **senza sottolineato**.

## Contenuti — riforme

- Tutte le leggi e iniziative di rilievo **dal 2018 al 2026**, in ordine cronologico (`src/data/reforms.ts`).
- Ogni voce ha una fonte verificata (`source`) **sul BOE** (boe.es: testo della norma pubblicata), perché il marquee dichiara «Datos: Boletín Oficial del Estado». Niente fonti di La Moncloa, studi legali, giornali o Wikipedia. Una voce che non ha una norma sul BOE va segnalata al cliente, non inventata.
- Inclusi i **decreti-legge convalidati dalla Diputación Permanente** a Cortes sciolte (2019, 2023, 2026): la convalida è pubblicata sul BOE («la Diputación Permanente … acordó convalidar»). Si mettono quelli con contenuto sociale/economico riconoscibile. Restano fuori quelli puramente tecnici (entregas a cuenta, presupuesto de la Seguridad Social, administración digital) e quelli derogati (RDL 26, 27 e 28/2026). Tolta su richiesta anche la DANA (RDL 24/2026).
- Nomi popolari quando esistono: RDL 29/2026 = «Decreto Maricarmen». SMI 2027 (1.286 €, RD 1013/2026), con l'esenzione IRPF convalidata dalla Diputación Permanente (RDL 38/2026).
- Escluse:
  - Vaccinazione COVID: era un affare mondiale, non una riforma del governo.
  - Settimana di 37,5 ore: respinta dal Congreso.
  - Acogida del Aquarius: nessuna norma sul BOE (era un atto del Governo, fonte solo La Moncloa).

## Animazioni dei testi — REQUISITO RIPETUTO PIÙ VOLTE

La richiesta più ripetuta: «le scritte vanno a scatti, i tempi sono sbagliati, a tratti non si leggono». Deve essere super fluido.

### Tempi (per ogni riforma, costanti in `src/scripts/main.ts`)

| Fase | Intervallo | Regola |
|---|---|---|
| Entrata | 0 → 1,1 s | parole che salgono in maschera (0,8 s expo.out, stagger totale ≤ 0,3 s) |
| **Pausa di lettura** | 1,1 → 2,1 s | **titolo completamente fermo**: zero trasformazioni |
| Uscita | 2,1 → 2,5 s | parole che escono in maschera (0,35 s power3.in) |
| Riforma successiva | 2,5 s | entra solo **dopo** che la precedente è uscita: mai due titoli in movimento sovrapposti |

- L'uscita **non** deve mai iniziare prima che l'ultima parola sia arrivata. Il bug storico era questo: l'uscita partiva a 1,3 s con l'ultima lettera ancora in entrata fino a 1,45 s, quindi il titolo non era mai fermo.
- **Titoli su più righe** (es. «Reforma de las pensiones» su schermi stretti): le righe non devono mai «cozzare». Si anima **riga per riga**:
  - entrata: la riga sotto parte solo quando quella sopra è quasi arrivata (sfasamento tra righe, parole della stessa riga quasi insieme);
  - uscita: esce prima la riga che sta dal lato verso cui si esce (verso l'alto: prima la riga in alto; verso il basso: prima quella in basso), così nessuna riga spinge contro l'altra.
- Per allungare o accorciare lo show si cambia `HOLD`. Dalla v2 non c'è più `STEP`: la riforma successiva parte quando la timeline della precedente è finita (uscita completa).

### Fluidità — vietato

- Animare `scale`, `rotation`, `rotationX/Y`, `skew`, `blur`, `filter`, peso, tracking o `font-size` su testi grandi. Rasterizzano di nuovo il testo a ogni frame, lo sfocano o lo deformano.
- Derive lente (es. 1 px ogni tanto): su testi giganti si vedono tremolare a scatti.
- Animazione lettera per lettera sui titoli delle riforme: troppi layer GPU. Si anima **per parola**.
- Creare il DOM o fare SplitText nel frame in cui parte l'animazione. La riforma successiva si prepara (DOM, SplitText, timeline in pausa) durante la pausa di lettura della precedente.
- Animare lo `scale` delle scritte di sfondo (`.bgtype`): solo `opacity`.

### Fluidità — obbligatorio

- Solo `transform: translate` (yPercent) dentro maschere, più `opacity`.
- `will-change: transform` sugli elementi animati dei titoli, così il testo si rasterizza una volta sola.
- La maschera ha padding sufficiente per non tagliare accenti, discendenti e corsivo. Il padding laterale sta sulla maschera (`.line-mask`), compensato da margine negativo: **la riga non deve mai essere più stretta di come l'ha misurata SplitText**, altrimenti va a capo dentro una sola maschera e le due righe si muovono insieme cozzando (bug di «Reforma de las pensiones»).
- Verifica prima di dire «fatto»:
  - misurare i frame (rAF + `long-animation-frame`) su almeno 25 s di show;
  - controllare che durante la pausa nessuna parola abbia transform diverso dall'identità;
  - fare screenshot.

### Varianti tipografiche (ciclo di 4)

- **v0:** condensata crema.
- **v1:** serif corsiva rossa, entra dall'alto.
- **v2:** larga crema.
- **v3:** condensata rossa.

## Modello 3D

- La texture non deve sembrare pixelata.
- **Rosso = rosso PSOE `#E30613`** (fill reale del logo ufficiale su Wikimedia). Vale per mantello, fiocco, collare e per il rosso dell'interfaccia (`--red`), confetti e favicon. Il GLB porta un lampone `#E13468`: il colore va forzato nel codice (`PSOE_RED`).
- Nessun riflesso rosso/rosa sul bianco del cane. Il controluce era rosso, ora è neutro. Restano rossi solo il mantello e il fiocco.

## Coriandoli

- Non devono sembrare il default di three.js: niente rettangoli piatti tutti uguali che ruotano a caso su tre assi.
- Carta vera (`src/scripts/confetti.ts`):
  - tre forme curvate: stelle filanti arricciate, foglietti a tegola, dischetti;
  - dimensioni variabili;
  - esplosione rapida, poi caduta lenta oscillando e ribaltandosi;
  - a terra si posano piatti.
- Colori: rosso PSOE, rosso scuro, crema, nero. Niente rosa.

## UI

- Il pulsante «Acarícialo / o arrástralo para girarlo» non deve coprire il cane. Sta in basso a sinistra, nella stessa cella del contatore (non sono mai visibili insieme).
- **Marquee durante lo show** (solo mentre scorrono le riforme, entra con il contatore ed esce alla chiusura): striscia sottile in alto con **solo** «Datos: Boletín Oficial del Estado (BOE)» ripetuto. Niente frase sulla coalizione, niente elenco dei partiti. Testo piccolo, scorrimento CSS lineare solo con `transform` (mai competere con i titoli delle riforme).

## Analytics e cookie

- Google Tag Manager `GTM-NJD7NTRT` (snippet del cliente: `gtm.js` + `gtag('js', …)`).
- **Niente analytics prima del consenso** (GDPR, linee guida AEPD): Consent Mode v2 con tutto `denied` di default, e `gtm.js` si carica **solo** dopo «Aceptar». La scelta resta in `localStorage`.
- Banner in spagnolo, in basso, piccolo e coerente con l'interfaccia: «Aceptar» e «Rechazar» con lo **stesso peso visivo** (AEPD: rifiutare facile quanto accettare). Non copre il cane in modo permanente: sparisce appena si sceglie.
- La scelta si cambia in ogni momento dal pulsante «Cookies» in fondo all'indice delle riforme e dalla pagina dei cookie. Se si ritira il consenso si cancellano i cookie `_ga*`.
- Il testo del banner deve far capire **cosa** si raccoglie (visite in forma aggregata, non chi sei), **chi** lo fa (Google Analytics), che **senza consenso non parte nulla** e la web funziona uguale, quanto durano i cookie, che si può cambiare idea, con link a «Más información».
- **Pagina `/cookies/`** (spagnolo, stile del sito, scorrevole): cosa sono i cookie, quali usiamo (tabella: nome, fornitore, finalità, durata), base giuridica (consenso), Google come terzo e trasferimento negli USA (EU-US Data Privacy Framework), come cambiare scelta (pulsante sulla pagina) e come cancellarli dal browser, responsabile, data di aggiornamento, link per tornare al cane.

## Condivisione e SEO

- Description (spagnolo, ≤ 160 caratteri) uguale per `<meta name="description">`, Open Graph e Twitter.
- Immagine di condivisione `public/og.jpg` 1200×630: il cane 3D vero (render del modello), «Gracias, perro.» con la tipografia del sito, scritta di sfondo «Perro Sanxe» a contorno, dominio graciasperro.es. Con `og:image:alt`.
- Meta completi: canonical, `og:type`, `og:url`, `og:site_name`, `og:locale` `es_ES`, `twitter:card` `summary_large_image`. URL assoluti su https://graciasperro.es.

## Storico richieste (testuali)

1. Sito per ringraziare Pedro Sánchez… WOW, super WOW, ottima tipografia, animazioni da 10. Astro, GitHub pubblico.
2. Togli Perro Sanxe come logo e nel preloader; lascialo come sfondo. Togli «un agradecimiento». La texture del 3D è pixelata.
3. Gracias perro su una linea e togli il sottolineato.
4. I tempi di GSAP non sono corretti, le scritte vanno a scatti e a tratti non si leggono. Super fluido, da Awwwards.
5. La posizione del bottone abrelo/arrastralo crea problemi, trovane una migliore.
6. Tutte le leggi e iniziative dal 2018 al 2026. Render dei testi a scatti. Riflesso rosso del cane: da dove viene?
7. Verifica tutte le fonti. Elimina la vaccinazione. Ancora problemi di render nei font.
8. (30/11/2026) Le animazioni dei testi vanno a scatti e hanno i tempi sbagliati. Tenere tutto in un doc di spec.
9. Il mantello non è rosso PSOE.
10. I coriandoli sono troppo squadrati, da default di three.js.
11. «Reforma de las pensiones» ha i tempi d'animazione scorretti: la prima riga cozza con la seconda.
12. «Ábrele la cabeza» può essere mal interpretato.
13. «Mira qué tiene en la cabeza»: peggio andiamo. Usare «Acarícialo».
14. Marquee durante la presentazione: i dati vengono dal BOE e le leggi sono state approvate grazie al supporto dei partiti di coalizione.
15. Nel marquee: l'elenco dei partiti che hanno appoggiato la maggioranza.
16. Togliere l'elenco dei partiti, lasciare solo il BOE.
17. Sostituire tutte le fonti non BOE con link al BOE (scelta 2).
18. Mancano i decreti convalidati dalla Diputación Permanente dopo la convocatoria delle elezioni.
19. Togliere la DANA. Mancano il decreto Maricarmen e un altro aumento del salario minimo, approvati dalla Diputación Permanente.
20. (30/11/2026) «Ti sembra WOW da premio?» → nuovo branch con la nuova release (show guidabile, cane vivo, indice finale con fonti BOE).
21. Merge della v2 su main. Poi: prova su mobile, togli l'Aquarius, elimina il branch.
22. Mettere gli analytics (GTM-NJD7NTRT) e uno script per il banner cookie.
23. Fare la pagina dei cookie ed estendere il messaggio del banner (così non si capisce).
24. Il sito si apre in una sottocartella: metterlo in root. Pubblicarlo su Cloudflare.
25. Dominio graciasperro.es da collegare a Cloudflare.
26. Preparare un'immagine di condivisione e una description SEO.
