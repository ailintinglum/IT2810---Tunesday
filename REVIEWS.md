# Review Summary P2: IT2810-H25-T08

*Generated on 2025-11-11*

**Takk for at du leser tilbakemeldingene fra medstudentvurderingene!**
Vi vil gjerne høre din mening om de oppsummerte tilbakemeldingene. Bruk dette [spørreskjemaet](https://nettskjema.no/a/565641). Etter å ha svart på skjemaet har du mulighet til å være med i trekking av 3 gavekort á 200 kroner.

---

## Tilgjengelighet

**Modaldialog mangler fokuslås og ESC-støtte**  
SelectedSongWindow er riktig merket som dialog, men mangler fokus-trapping og eksplisitt ESC-støtte, noe som gjør det utfordrende for tastaturnavigasjon å bruke modalen. Dette ble påpekt av Stefan27 og Yasmin; Ian foreslo at bruken av Radix React Dialog kunne løse dette ved å tilby innebygd fokusstyring og riktig ESC-støtte. Manglende fokuslås gjør at brukere som kun benytter tastaturet riskerer å miste fokus eller å havne utenfor modalen, noe som forringer interaksjonen. For å forbedre tilgjengeligheten bør dere implementere fokus-trapping, sikre at ESC lukker modal, og vurdere å bruke et robust dialogbibliotek som Radix. 

Reviewer(s): [Stefan27](#tilgjengelighet-stefan27), [Ian](#tilgjengelighet-ian), [Yasmin](#tilgjengelighet-yasmin)

----------------------------------------

**Favoritt- og legg-til-i-spilleliste-måter er ikke tastaturnavigerbare**  
Beau og Ian beskriver at det er vanskelig å bruke favoritt- og “åpne +”-handlingen (innenfor sangen) via tastaturet, noe som gjør disse viktige handlingene utilgjengelige uten mus. Selv om hovednavigasjonen fungerer med tastatur, må brukeren tabbe gjennom mange elementer for å nå disse kontrollene. Dette reduserer tilgjengeligheten for brukere som kun bruker tastaturet og hindrer rask interaksjon. Løsningen er å gjøre disse kontrollene til ordentlige knapper med tydelige ARIA-attributter og sikre at de kan aktiveres med Enter/Space, samt at tilhørende popups også kan lukkes med Escape. Beau og Ian antyder også å vurdere semantiske elementer og bedre fokusflyt for disse kontrollene.

Reviewer(s): [Beau](#tilgjengelighet-beau), [Ian](#tilgjengelighet-ian)

----------------------------------------

**For få semantiske elementer og for mye div-bruk**  
Beau og Zoe peker på at grensesnittet fortsatt bruker mange div-elementer i stedet for semantiske tagger som main, nav og aside. Dette gjør det vanskeligere for skjermlesere å forstå side-strukturen og for brukere som navigerer med tastatur. Det blir mindre intuitivt å finne viktige interaksjoner når strukturen ikke er tydelig markert semantisk. Anbefalingen er å bytte til semantiske elementer der det gir mening og dermed forbedre navigasjonen for alle brukere.

Reviewer(s): [Beau](#tilgjengelighet-beau), [Zoe](#tilgjengelighet-zoe)

----------------------------------------

**Små tilgjengelighetdetaljer som bør forbedres**  
Stefan27 peker på flere mindre detaljer som påvirker tilgjengeligheten, blant annet manglende alt-tekst på enkelte bilder, manglende “skip to content”-lenke og små touch-targets på mobil. Slike detaljer kan skape barrierer for skjermlesere og for brukere som opererer på berøringsenheter. Tiltakene består i å legge til alt-tekst på bilder som mangler det, implementere en tydelig skip-to-content-lenke og utvide touch-targetene slik at de er komfortable på mobil.

Reviewer(s): [Stefan27](#tilgjengelighet-stefan27)

----------------------------------------

**Lesevisning og zoom påvirker svaksynte brukere**  
Zoe peker på at zoom-fordelingen blir upraktisk: når man zoomer inn blir mellomrom og bilder dominerende, noe som gjør lesingen vanskelig for svaksynte. Hun påpeker også at lesevisningen ikke fungerer optimalt, selv om appen generelt er tastaturnavigerbar. For å forbedre tilgjengeligheten bør dere optimalisere lesevisning og typografi for høy zoom, samt sikre at lesemodus fungerer like bra som vanlig visning.

Reviewer(s): [Zoe](#tilgjengelighet-zoe)

----------------------------------------

**Detaljvisningen mangler tilgjengelighet og tastaturnavigasjon**  
Penny beskriver at når en sang er valgt og man kommer inn i detaljvisningen, finnes det ikke en måte å få tilgang til den detaljerte visningen; brukeren ender opp med å bytte sang i bakgrunnen. Dette hindrer full interaksjon med sangens detaljer og gjør det vanskelig å få et fullstendig bilde av valget. En løsning er å sikre at detaljvisningen åpner riktig og at den er fullt tastaturnavigerbar, inkludert muligheten til å lukke den med Escape.

Reviewer(s): [Penny](#tilgjengelighet-penny)

---

## Funksjonalitet

**Bedre visuell tilbakemelding og tydeligere klikkbare elementer**
Deteks: Brukeropplevelsen lider litt fordi hover-effekter og ikoner ikke er tydelige nok for å signalisere klikkbare elementer, spesielt i sidepanelet og ved handlinger som å legge til i spilleliste eller favoritt. Dette gjør det vanskelig å se nøyaktig hvilke elementer som kan trykkes. Forslag: innfør tydelig hover-effekter, sterkere visuell feedback og statusindikatorer når en sang legges til eller markeres som favoritt. Slike forbedringer vil gi en mer profesjonell og responsiv opplevelse uten å ofre stabilitet.

Reviewer(s): [Penny](#funksjonalitet-penny), [Stefan27](#funksjonalitet-stefan27), [Ian](#funksjonalitet-ian), [Taylor](#funksjonalitet-taylor)

------------------------------

**Navigasjons- og lastetilstandskonsistens**
Prosjektet viser rom for bedre konsistens i navigasjon og lastetider, særlig med tanke på keyboard-navigasjon og lastetilstander som kunne vært mer konsekvente. Noen komponenter mangler tydelig visuell feedback og animerte signaler som viser hva som skjer ved interaksjoner eller ved lasting. Zoe påpeker at navigasjonen var litt vanskelig å forstå til å begynne med. Dette påvirker tilgjengelighet og den generelle brukeropplevelsen, fordi nybegynnere kan miste oversikten over interaksjonene. Forslagene peker mot mer konsekvent keyboard-navigasjon, klare lastetilstander og bedre visuell feedback som gir rask bekreftelse når handlinger er utført.

Reviewer(s): [Stefan27](#funksjonalitet-stefan27), [Zoe](#funksjonalitet-zoe)

------------------------------

**Brukerautentisering og personlige spillelister/favoritter**
I dag er spillelister og favoritter felles tilgjengelig for alle brukere, noe som innebærer manglende bruker-spesifikk kontekst og tilgangstyring. Dette gjør at en annen bruker kan endre andres innhold, noe som ikke er ideelt for en sosialisert app. Beau peker på dette og foreslår behov for bruker-sporbarhet, eventuell autentisering eller per-bruker data. Ian nevner at de løste dette midlertidig med en enkel innlogging lagret i lokal lagring for å knytte innhold til et brukernavn. En langsiktig løsning vil være å innføre ekte brukerautentisering og koble spillelister og favoritter til den enkelte bruker.

Reviewer(s): [Beau](#funksjonalitet-beau), [Ian](#funksjonalitet-ian)

------------------------------

**Unødvendig scrolling på startsiden**
Yasmin påpeker at radene med sanger på startsiden lar brukeren scrolle vertikalt inne i hver rad, noe som ikke virker nødvendig og kan gjøre bruksopplevelsen mindre smidig. Dette medfører ekstra bevegelse og kan kreve at man flytter musen for å navigere mellom elementer. En løsning kan være å begrense eller fjerne intern scrolling, og heller la lenkene og interaksjonene være konsistente i hele siden. Justeringene vil gjøre startsiden raskere å skanne og mer brukervennlig.

Reviewer(s): [Yasmin](#funksjonalitet-yasmin)

------------------------------

**Avspillingsfeil og lydproblemer**
Ian rapporterer at avspilling av sanger ikke fungerer og får feilmeldingen Couldn’t start to play song: NotSupportedError: Failed to load because no supported source was found, og ingen lyd blir avspilt. Dette blokker kjernefunksjonen i appen og hindrer brukere i å høre musikk. Feilen tyder på at lydkilde eller støttede formater ikke lastes riktig, og bør undersøkes nærmere i avspillingslogikken. Forslag er å feilsøke audio-koden, sikre at lydkilder er kompatible og at tilkobling til avspilleren håndteres riktig.

Reviewer(s): [Ian](#funksjonalitet-ian)

------------------------------

**Desktop-søkefilter mangler**
Ian peker på at søkefiltreringen ikke er synlig når man bruker desktop-størrelse; på mobil vises filtrene når man trykker på søk, men på desktop mangler dette. Dette gjør at brukere ikke enkelt kan begrense søket når de sitter foran en datamaskin. En løsning er å gjøre filteret tydelig tilgjengelig på desktop, eller å tilby en konsistent filteropplevelse på tvers av enheter.

Reviewer(s): [Ian](#funksjonalitet-ian)

------------------------------

**Mulighet for å spille av direkte fra søkeresultater**
Ian foreslår å legge til en spilleknapp på hver sang i søkeresultatene og på startsiden slik at man kan spille av uten å legge sangen i en spilleliste. Dette vil gjøre det raskere og mer intuitivt å strømmes. Dette er en mindre endring, men vil forbedre brukeropplevelsen ved å gi et direkte kontrollpunkt for avspilling.

Reviewer(s): [Ian](#funksjonalitet-ian)

------------------------------

**Mangel på avanserte interaksjoner**
Stefan27 påpeker at for å gjøre applikasjonen enda mer interaktiv og skalerbar, kunne man lagt inn drag-and-drop, autocomplete og virtualization. Dette er ikke nødvendige for første versjon, men vil være viktige for videre utvikling.

Reviewer(s): [Stefan27](#funksjonalitet-stefan27)

---

## Design og utforming

**Responsiveness og breakpoints**
Designet har en tydelig mobil-først tilnærming, men det oppstår utfordringer ved bestemte bredder. Ved omtrent 775px bredde går tittelen bak sidebaren og forsvinner litt, og ved enda smalere skjerm blir sidebaren borte slik at funksjonaliteten blir utilgjengelig. Dette påvirker brukere på mobile enheter ved at navigasjon og tilgang til innhold blir vanskelig. Forslagene som ble nevnt inkluderer å optimalisere breakpoints og gjøre kritiske elementer tilgjengelige uten å blokkere innholdet, samt å vurdere en omstrukturering av menyen for bedre balanse og tilgang. Det anbefales også å teste på virkelige enheter (for eksempel Galaxy Z Fold 5) og vurdere innføring av en enhetlig design-token for bedre konsistens på tvers av skjermstørrelser.

Reviewer(s): [Penny](#design-og-utforming-penny), [Ian](#design-og-utforming-ian), [Zoe](#design-og-utforming-zoe), [Beau](#design-og-utforming-beau)

----------------------------------------

**Inkonsistent spacing og typografi på tvers av sider**
Det er variasjon i spacing, bakgrunnsfarger og fontstørrelser mellom ulike sider og komponenter, noe som noen ganger gir et ujevnt og mindre kohesivt inntrykk. Dette kan få grensesnittet til å føles fragmentert og mindre profesjonelt. For å løfte helheten bør dere innføre et mer sentralt designsystem (for eksempel via Tailwind-konfig eller CSS-variabler) slik at farger, spacing og typografi er konsistente på tvers av applikasjonen, og rydde opp i potensielle konflikter mellom global CSS (som body-margin i App.css) og layout-komponenter. En enhetlig tilnærming vil gjøre vedlikehold og videreutvikling enklere og gi et jevnere inntrykk.

Reviewer(s): [Penny](#design-og-utforming-penny), [Stefan27](#design-og-utforming-stefan27), [Yasmin](#design-og-utforming-yasmin), [Zoe](#design-og-utforming-zoe)

----------------------------------------

**Manglende sentral design- og CSS-konsistens**
En tydelig kommentar er at det mangler et sentralisert designsystem, og at globale CSS-konflikter kan påvirke layout og konsistens. Å innføre et felles sett med design-tokens for farger, spacing og typografi (for eksempel gjennom Tailwind-konfig eller CSS-variabler) vil gjøre det lettere å vedlikeholde og sikre likt uttrykk i hele applikasjonen. Det bør også ryddes opp i potensielle overlappinger eller margin-konflikter mellom global CSS og de individuelle layoutkomponentene for å unngå uforutsigbare resultater.

Reviewer(s): [Stefan27](#design-og-utforming-stefan27)

----------------------------------------

**Visuell balanse i navigasjonen: kollapsbar meny og venstremeny**
Yasmin påpeker at pilen for den kollapsbare menyen konkurrerer visuelt om oppmerksomhet og kunne vært mindre eller bedre plassert, og at fonten i venstremenyen virker litt stor i forhold til helheten. Dette påvirker balansen og lesbarheten i navigasjonsområdet og gir et mindre raffinert uttrykk. Forslagene er å redusere ikonets størrelse eller endre plasseringen, samt å justere tekst-spacing og marger i venstremenen for et mer harmonisk utseende.

Reviewer(s): [Yasmin](#design-og-utforming-yasmin)

----------------------------------------

**Graf og tekst på små skjermer blir vanskelig å lese**
Ian peker på at grafen med statistikk blir uleselig på smale skjermer (spesielt x-aksen) og at tittelen overartist i søk og favoritter kan overløpe. Dette reduserer lesbarheten og gjør det vanskelig å tolke data på små enheter. Løsninger kan være å gjøre grafen mer responsiv med justert tekststørrelse og klare etiketter, samt å håndtere tekst-overløp ved bruk av wrapping eller ellipsis.

Reviewer(s): [Ian](#design-og-utforming-ian)

---

## Bruk av kunstig intelligens

Konkretisering av KI-bruken i prosjektet mangler
Flere anmeldere peker på at beskrivelsen av KI-bruken i prosjektet er for generell og mangler konkrete eksempler på hva KI faktisk bidro med. Dette blir spesielt tydelig i README og i utviklingsdokumentasjonen, der det ikke alltid kobler KI-bruken til spesifikke komponenter, hooks, testkoder eller andre deler av koden. Mangelen reduserer transparens og læringsverdi, og gjør det vanskelig å vurdere hvordan KI påvirket beslutninger og kodekvalitet. Forslagene er å inkludere konkrete eksempler på hvilke funksjoner eller moduler som ble påvirket, hvordan det påvirket beslutninger, og å demonstrere om AI førte til endringer i koden. Noen kritikere foreslår også å bruke KI mer systematisk til ting som testgenerering og forslag til refaktorering, samt å vise endringer som ble gjort av mennesker etter AI-forslag.

Reviewer(s): [Penny](#bruk-av-kunstig-intelligens-penny), [Stefan27](#bruk-av-kunstig-intelligens-stefan27), [Ian](#bruk-av-kunstig-intelligens-ian), [Zoe](#bruk-av-kunstig-intelligens-zoe)

---

---

## Bærekraft

Dokumentasjon av bærekraftstiltak mangler eller er inkonsekvent
Det pekes på at bærekraftige tiltak ikke er dokumentert entydig, spesielt i forhold til hvilke valg som er tatt og hvorfor. Yasmin nevner at gruppen ikke har dokumentert bærekraftige tiltak. Stefan27 etterlyser mer konkret dokumentasjon i README om valg som bildebruk, lydstrategi og eventuelle trade-offs. Samtidig blir det bemerket av Zoe at dokumentasjonen er bra beskrevet, noe som viser at opplevelsen er blandet. Dette påvirker transparens og muligheten til å vurdere og gjenta bærekraftbeslutninger i fremtidig arbeid. For å forbedre dette bør README få en kort seksjon som beskriver bærekraftstrategier, inkludert bilde- og lydvalg, caching og paging, samt hvilke trade-offs som ble vurdert.

Reviewer(s): [Yasmin](#b-rekraft-yasmin), [Stefan27](#b-rekraft-stefan27), [Zoe](#b-rekraft-zoe)

---

Bildeoptimalisering og lastetid trenger bedre håndtering
Stefan27 peker på at bildene lastes uten lazy loading, og mangler responsive varianter eller eksplisitt bildedokumentasjon, noe som fører til unødvendig datamengde og tregere lastetider. Ian påpeker at noen albumcovere er svært store (opp til 1900x1900), og foreslår lavere oppløsning eller annen optimering for å spare båndbredde. Yasmin støtter behovet for bedre caching og paging samt responsive bilder og lazy loading for å redusere datamengden i drift. Dette påvirker brukeropplevelsen og kostnader knyttet til nettverk og lastetid. Foreslåtte tiltak er å implementere lazy loading, generere og levere billedvarianter til ulike skjermstørrelser, vurdere maks oppløsning og dokumentere hvilke valg som tas og hvorfor.

Reviewer(s): [Stefan27](#b-rekraft-stefan27), [Ian](#b-rekraft-ian), [Yasmin](#b-rekraft-yasmin)

---

## Tekniske valg

**Ubrukte avhengigheter og unødvendig kompleksitet i frontend**  
Det er identifisert at enkelte avhengigheter ikke blir brukt i prosjektet, spesielt Tanstack React Query (Tanstack Query) og Radix UI, som finnes i package.json og tilsynelatende ikke aktiveres i koden. Dette bidrar til unødvendig kompleksitet og kan gjøre vedlikehold og onboarding mer utfordrende for nye bidragsytere. I tillegg viser README at Tanstack Query nevnes, men blir ikke brukt i implementasjonen. Løsningen er å fjerne ubrukte biblioteker eller sikre at de faktisk blir brukt på en systematisk måte hvis behovet er reelt. Dette ble påpekt av Stefan27, Ian og Yasmin som forbedringer.

Reviewer(s): [Stefan27](#tekniske-valg-stefan27), [Ian](#tekniske-valg-ian), [Yasmin](#tekniske-valg-yasmin)

---

**Forbedre feilhåndtering og logging**  
Stefan27 peker på at feilhåndteringen i applikasjonen fungerer, men kunne styrkes gjennom frontend-lånds. Han foreslår bruk av React Error Boundaries, tydeligere og mer brukervennlige feilmeldinger samt eventuell sentral logging for å lette feilsøking. Forbedringer på feilhåndtering vil påvirke brukeropplevelse og pålitelighet i systemet og gi bedre støtte for debugging og vedlikehold. Implementering av disse tiltakene vil gjøre applikasjonen mer robust i møte med feil og uventede tilstander.

Reviewer(s): [Stefan27](#tekniske-valg-stefan27)

---

**Indeksering og paginering i MongoDB og caching**  
Yasmin foreslår å legge inn indekser i MongoDB for felter som ofte søkes og filtreres, og å vurdere cursor-basert paginering samt en mer robust Apollo-caching med stabile keyArgs og unngå duplikater. Dette vil forbedre ytelsen ved søk og visning av facets/analytics i grensesnittet. For å gjennomføre dette bør teamet legge til de relevante indeksene, vurdere cursor-basert paginering og justere caching-strategiene i Apollo for å unngå duplikasjoner og sikre konsistente nøkkelargumenter.

Reviewer(s): [Yasmin](#tekniske-valg-yasmin)

---

**Tilgjengelighet og bruk av Radix-komponenter**  
Ian peker på at tilgjengelighet er en viktig utfordring, og at riktig bruk av tilgjengelige komponenter kan hjelpe betydelig. Han påpeker også at det finnes Radix-komponenter i package.json som ikke ser ut til å være brukt, noe som kan være en mulighet til å forbedre accessibility. Dette vil gjøre applikasjonen mer inkluderende og brukervennlig. Løsningen er å integrere relevante Radix-komponenter og gjøre tilgjengelighet til en tydelig del av utviklingsprosessen.

Reviewer(s): [Ian](#tekniske-valg-ian)

---

## Kodekvalitet

**Kodekvalitet og struktur: behov for oppdeling av komponenter og bedre vedlikeholdbarhet**  
Det anbefales å dele opp stadig større komponenter og hooks i mindre, mer fokuserte enheter, og å flytte lange inline-funksjoner ut i egne konstanter eller hjelpefunksjoner. Ian peker spesielt på SelectetSongWindow og nevner at koden blir mer oversiktlig hvis innholdet rundt {menuOpen && ...} flyttes til en egen komponent, samt at lange onClick-handlere bør defineres som const før retur. Stefan27 legger til at noen filer burde splittes opp i mindre deler og at det finnes duplisert styling og inkonsekvenser i eksport-typen (default vs named) og ubrukte avhengigheter. Samlet sett vil en mer modulær komponent- og hook-struktur redusere vedlikeholdsbelastningen, forbedre lesbarheten og gjøre testing enklere. For å gjennomføre dette kan man identifisere logikk og presentasjonslogikk som egne enheter, trekke ut felles logikk til hooks, og sikre konsekvent eksportpraksis, samt fjerne eller erstatte ubrukte avhengigheter.  
Reviewer(s): [Stefan27](#kodekvalitet-stefan27), [Ian](#kodekvalitet-ian)

---

**Avhengigheter og ytelse: rydde unødvendige avhengigheter og vurdere caching/paginering**  
Yasmin peker på at noen avhengigheter virker unødvendige og bør gjennomgås for å redusere kompleksitet. I tillegg nevnes at caching og paginering potensielt ikke er like robuste som ønsket, noe som kan påvirke ytelse og brukeropplevelse under faktiske forhold. Dette påvirker prosjektets vedlikeholdbarhet og skalerbarhet hvis avhengigheter blir utdatert eller konflikter oppstår. For å adressere dette bør man kartlegge og fjerne unødvendige pakker, og evaluere eksisterende caching- eller pagineringsløsninger for potensielle forbedringer.  
Reviewer(s): [Yasmin](#kodekvalitet-yasmin)

---

**Dokumentasjon av arkitektur: README bør utdypes for enklere onboarding**  
Penny påpeker at dokumentasjonen av kodearkitekturen i README kunne vært utdypet for enklere onboarding og nyutviklere. Dette gjelder spesielt hvordan frontend og backend er strukturert, og hvilke hovedkomponenter og mønstre som brukes. En forbedret README vil gjøre det lettere å sette seg inn i prosjektet raskere, spesielt for nye bidragsytere. Forslaget er å legge til en arkitekturoversikt, beskrive mabbestrukturen og hvordan hovedkomponentene fungerer sammen, samt eventuelle retningslinjer for utvikling.  
Reviewer(s): [Penny](#kodekvalitet-penny)

---

**Stil og vedlikehold: unngå styling i HTML og bruk CSS**  
Zoe mener at styling som er direkte i HTML gjør koden rotete og mer tunglest å lese. Dette bør endres ved å flytte styling ut av markup og inn i separate CSS-filer (eller tilsvarende stilhåndteringsløsning). Dette vil gjøre koden mer ren og lettere å vedlikeholde, samt forbedre samlet lesbarhet. På sikt vil det også gjøre det enklere å gjøre stilendringer uten å påvirke strukturen i komponentene.  
Reviewer(s): [Zoe](#kodekvalitet-zoe)

---


# Original Feedback

## Tilgjengelighet

<a id="tilgjengelighet-penny"></a>
**Reviewer Penny:**

> Applikasjonen løser kravene godt. Man kan trykke seg gjennom nesten hele prosjektet med keyboard, men når man har valgt en sang og kommer inn på detailedview så er det ikke noe måte å komme inn på den. Man fortsetter bare  å bytte sang i backgrunnen. De skårer bra på lighthouse men ikke sliter litt med best practises.

<a id="tilgjengelighet-stefan27"></a>
**Reviewer Stefan27:**

> Jeg opplever at dere har en tydelig bevissthet rundt tilgjengelighet, og det kommer godt fram i løsningen deres. Bruken av ARIA-attributter er gjennomgående solid, med gode aria-labels, states og roller på knapper, dialoger og filtre. Dere har også gjort en god jobb med tastaturnavigasjon, særlig i søkefeltet, der Enter og Escape oppfører seg intuitivt, og med konsistente og tydelige fokusmarkeringer via focus-visible. I tillegg er det positivt at dere bruker semantiske elementer som <main>, <nav> og <aside>, og at kontrast og typografi ser ut til å være godt ivaretatt, både når det gjelder lesbarhet og valg av fonter.
> 
> Samtidig ser jeg noen ting som dere kan forbedre for å komme enda nærmere “fullverdig” universell utforming. Den viktigste er håndteringen av modaler: SelectedSongWindow er riktig merket som dialog, men mangler fokus-trapping og eksplisitt ESC-støtte, slik at brukere som kun navigerer med tastatur kan havne “utenfor” modalen. Jeg vil også anbefale å rydde opp i et par detaljer, som tom alt-tekst på enkelte bilder, manglende “skip to content”-lenke og litt små touch-targets på mobil. 

<a id="tilgjengelighet-beau"></a>
**Reviewer Beau:**

> Prosjektet viser bevissthet rundt universell utforming. Alle knapper har aria-labels, tydelig fokusmarkering og støtte for tastaturnavigasjon. Fontvalg og kontrast er tilpasset lesbarhet.
> 
> Google lighthouse rapporten viser at applikasjonen scorer bra på Performance, Accessibility og SEO, men noe dårligere på Best Practices.
> 
> Når jeg Navigerer meg rundt på siden med kun tastaturet så funker dette veldig bra! Men jeg får dessverre ikke til å legge til favoritt eller åpne + tegnet \(inne på låten\) ved hjelp av tastaturet. 
> 
> Skulle gjerne sett at dere brukte semantiske elementer istedenfor div-elementer for å bedre tilgjengeligheten deres.
> 
> Men absolutt mye bra her og i prosjektet generelt:\)

<a id="tilgjengelighet-yasmin"></a>
**Reviewer Yasmin:**

> Lighthouse gav score 93 på tlf og data, som betyr gruppen har jobbet godt med tilgjengelighet. De siste poengene kan komme av redusert tastaturnavigasjon, da jeg sliter med å escape noen elementer med esc. Knappen
> 

<a id="tilgjengelighet-ian"></a>
**Reviewer Ian:**

> Gruppen har eksplisitt valgt en font som er enklere for personer med dysleksi å lese, noe som er veldig bra for tilgjengelighet.
> 
> Det skrives at man kan bruke applikasjonen med bare tastatur, men jeg har store problemer med å lagre favoritter og legge sanger i spillelisten med tastaturet. Hovedproblemet er at focus-context ikke låses til popupen, men forblir på elementet i listen. Hvis man er på hjemmesiden, tabber til første sang og klikker enter, så kommer sangen opp i en popup. For å få focus på favorittknappen må jeg tabbe forbi de 200 neste sangene på siden, og så kan jeg endelig legge til i favoritt eller spilleliste. Det bør også være mulig å lukke popup ved å trykke "escape". Hele dette problemet hadde vært løst ved bruk av radix react dialog, som allerede er installer i prosjektet.
> 
> Ellers får applikasjonen god score på lighthouse accessibility, og bruker flittig aria labels for beskrivelser til skjermlesere. 

<a id="tilgjengelighet-taylor"></a>
**Reviewer Taylor:**

> Jeg synes at tilgjengeligheten er god. I kodebasen kan man se at alle knapper har aria-labels og det er lagt ved støtte for tastaturnavigasjon. Fargene står i kontrast til hverandre, som gjør ting mer lesbart. Valg av font er også god, da ting er enkelt å lese. Ved kjøring av Lighthouse-testene innen Accessibility, får jeg generelt opp resulater mellom 94-100, som jeg anser som bestått.

<a id="tilgjengelighet-zoe"></a>
**Reviewer Zoe:**

> Som nevnt tidligere fungerer denne dårlig for svaksynte fordi det blir vanskelig å lese teksten. Innzoomet versjon er upraktisk da det er store mellomrom og bilder når jeg zoomer inn nokk.
> 
> Det ser ut som det er gjort et godt forsøk på å gjøre appen tilgjengelig med leselist/skjermlerser. Dette fungerer, men kan bli bedre hvis dere reduserer bruken av  <div>. Lesevisning fungerer ikke. Appen er tastaturnavigerbar.

---

## Funksjonalitet

<a id="funksjonalitet-penny"></a>
**Reviewer Penny:**

> Tunesday viser en tydelig inspirasjon fra etablerte musikkplattformer, og de interaktive elementene er både gjenkjennelige og funksjonelle. Navigasjonen i venstre sidebar er intuitiv med tydelige ikoner, og bruken av en kollapsbar meny er et godt valg som gir brukeren kontroll over visningen. Det gir et ryddig og moderne uttrykk som fungerer bra på store skjermer, samtidig som løsningen kan skaleres til mindre formater med små justeringer.
> 
> Playlist-håndteringen i sidepanelet virker brukervennlig, spesielt med muligheten til å opprette og vise lister direkte. Det interaktive plusstegnet for å legge til ny liste er godt plassert. Hover-effekter og ikoner kunne derimot vært mer tydelige for å signalisere klikkbare elementer. I profesjonelle applikasjoner som Spotify er det ofte mer visuell feedback på handlinger som “add to playlist” og “favorite”, noe som styrker opplevelsen.
> 
> Scrollbar i hoveddelen er enkel og funksjonell, men layouten mangler litt dynamikk. En mer flytende overgang mellom seksjonene \(f.eks. animert fade eller lazy load ved sjangerbytte\) kunne gjort brukeropplevelsen mer levende.
> 
> Helhetlig viser løsningen gode interaktive prinsipper og forståelse for skalerbarhet. Gruppen har valgt realistiske, men trygge løsninger. De har prioritert stabilitet og tydelighet fremfor eksperimentell interaktivitet, noe som gir en profesjonell, men noe konservativ brukeropplevelse.

<a id="funksjonalitet-stefan27"></a>
**Reviewer Stefan27:**

> Prosjektet deres viser god forståelse for interaktive elementer og moderne webutvikling. Dere har tatt i bruk React-mønstre som custom hooks, context og render props på en god måte, og det er tydelig at dere har hatt fokus på både ytelse, brukeropplevelse og tilgjengelighet. Spesielt audio-spilleren skiller seg ut som en teknisk krevende og godt løst komponent med god state-håndtering, GraphQL-integrasjon og gjennomtenkt livssyklus-logikk. Det samme gjelder søkefeltet og modalkomponenten, som begge viser høy kvalitet og god forståelse av UX-prinsipper.
> 
> Samtidig finnes det områder med rom for videre utvikling. Keyboard-navigasjon og loading states kunne vært mer konsekvent implementert, og enkelte komponenter mangler visuell feedback og animasjoner som ville løftet helhetsinntrykket. I tillegg kunne funksjonalitet som drag-and-drop, autocomplete og virtualisering gjort applikasjonen enda mer interaktiv og skalerbar. Likevel fremstår prosjektet som gjennomført, strukturert og profesjonelt, og det er tydelig at dere har prioritert utfordrende og læringsrike løsninger fremfor enkle snarveier. Totalt sett et solid arbeid.

<a id="funksjonalitet-beau"></a>
**Reviewer Beau:**

> Funksjonaliteten funker bra! Man har mulighet til å se ulike sanger. Disse er sortert etter sjanger på forsiden. Man kan klikke seg inn på de ulike sangene og man får da opp sangnavn, Artist, Album og tid. Her har man også mulighet til å legge sangen til en playlist. Man kan selv opprette playlists. 
> 
> Noe som hadde hevet applikasjonen er om det hadde vært en "bruker-funksjonalitet" slik at alt blir brukerspesifikt. Nå er alt av favoritter og playlist felles for alle brukere av applikasjonen. En annen bruker kan derfor endre på mine playlists og mine favoritter. 
> 
> Søkefunksjonaliteten funker som den skal. Her kan dere gjerne presisere at man både kan søke på sang- og artist-navn da begge disse funker. 
> 
> 

<a id="funksjonalitet-yasmin"></a>
**Reviewer Yasmin:**

> Applikasjonen er utformet på en måte man forventer at slike nettsider skal være \(som spotify\), og jeg føler jeg får alle de funksjonalitetene jeg trenger for å bruke nettsiden slik den er tenkt. Jeg får ikke spillet av sanger men det er kanskje ikke en tiltenkt funksjonalitet enda.
> 
> Skalerbarheten er ivaretatt :\)
> 
> Vil pirke litt på hovedsiden, der radene med sangene er vist, for per nå kan man scrolle vertikalt inne på disse radene, og det tror jeg ikke er nødvendig. Det gjør også at brukeropplevelsen blir litt dårligere, fordi dersom man scroller på hovedsiden kan man måtte flytte musen for å komme videre opp eller ned.
> 

<a id="funksjonalitet-ian"></a>
**Reviewer Ian:**

> Konseptet med spillelister og avspilling av sanger er veldig kult. Dessverre når jeg prøver å spille sanger får jeg "Couldn't start to play song: NotSupportedError: Failed to load because no supported source was found." i konsollen, og ingen lyd kommer.
> 
> Jeg synes det er kult at dere har statistikk over toppliste og hvor mange minutter som har blitt hørt på i dag.
> 
> Jeg savner muligheten for filter når man søker fra hjemmesiden \(dette gjelder bare desktop, for på mobil-størrelse kommer filter opp når man trykker på "search" siden\).
> 
> Det hadde vært nyttig å ha en "play"-knapp på hver sang i søkeresultat og på hjemmesiden slik at man kan spille av sang uten å legge til i en spilleliste.
> 
> Spillelistene er per nå ikke koblet til noen bruker, så hvis noen lager en spilleliste vil alle andre kunne se den. Jeg ser dere skriver i readme at dere bestemte å ikke implementere autentisering, noe som er forståelig. Jeg løste dette ved å ha en enkel login som bare lagrer et brukernavn i localstorage, og så brukes dette for å knytte brukergenerert content som f.eks. spillelister til et username. 

<a id="funksjonalitet-taylor"></a>
**Reviewer Taylor:**

> Gruppen har laget en app hvor man kan søke, filtrere og sortere etter sanger. Man kan også lage og redigere spillelister, legge til favorittsanger og få statistikk over egen lytting. Funksjonaliteten er omfattende og viser god forståelse for hvordan man bygger interaktive elementer i en webapplikasjon. I kodebasen ser man at backend håndterer søk og filtering, noe som gir en skalerbar og effektiv løsning. 
> Gruppen har også benyttet seg av Apollo Client og React Query, som er positivt når det kommer til dynamisk lasting og caching innen funksjonalitet. Dette bidrar til at all søk, filtrering og endringer i spillelistene kan oppdateres raskt. Som medstudent oppleves appen som svær brukervennlig, da jeg føler at jeg er på en ekte musikk-app. Denne webapplikasjonen viser svært høy grad av funksjonalitet når det kommer til delinnlevering 3 sine krav, da det er lagt til flere funksjoner som "shuffle" og å vise statistikk. Prototypen viser et høyt nivå. 
> Hvis noe kunne vært forbedret, kan det f.eks. være visuell feedback ved interasjon. Dette i form av animasjoner eller statusindikatorer av at en sang er lagt til i en spilleliste og markeres som favoritt.  
> 

<a id="funksjonalitet-zoe"></a>
**Reviewer Zoe:**

> Jeg brukte litt tid på å forstå hvordan den skulle brukes. Litt vanskelig å forstå navigering. Når jeg først fant ut av det fant jeg all funksjonalitet som er nødvendig for en god brukeropplevelse. Dette er en app jeg kunne tenkt meg å bruke! Veldig enkel og oversiktlig når man først har forstått den.

---

## Design og utforming

<a id="design-og-utforming-penny"></a>
**Reviewer Penny:**

> Tunesday har et gjennomført og visuelt tiltalende design som passer godt til musikktemaet. Den mørke bakgrunnen kombinert med neonrosa detaljer gir et moderne uttrykk og en sterk identitet. Fargebruken skaper god kontrast mellom innhold og bakgrunn, og de varme hvite fontene bidrar til lesbarhet uten å virke skarpe.
> 
> Elementene er godt balansert. Overskriften “Tunesday” er sentrert og dominerer på en måte som gir klar struktur i grensesnittet. Inndelingen i sjangere med horisontale seksjoner fungerer oversiktlig og er lett å navigere. Sidebaren er tydelig avgrenset og har passende luft mellom elementene, noe som gjør menyen lett å lese og bruke.
> 
> Bruken av albumcover gir visuelt liv og fungerer som klikkbare elementer uten å kreve ekstra forklaring. Samtidig kunne enkelte mellomrom mellom rader og kolonner vært mer konsekvente for å oppnå bedre visuell rytme. Fontvalget passer til temaet og gir et uttrykk som minner om moderne musikkapper, men overskriften kunne vært noe mindre for bedre balanse i layouten.
> 
> Når bredden blir cirka 775px bred går Tittel bak sidebaren og forsvinner litt vekk. Også når den blir mindre en det forsvinner sidebaren og all funksjonalitet blir borte. slik at man ikke får brukt det. Ville tatt en titt på dette for å optimalisere det bedre for mobil og mindre skjermer.

<a id="design-og-utforming-stefan27"></a>
**Reviewer Stefan27:**

> Prosjektet deres har et tydelig visuelt uttrykk med en gjennomført mørk fargepalett og gode kontraster. Den mobile først-tilnærmingen fungerer veldig godt, og det er tydelig at dere har tenkt på hvordan layout, navigasjon og komponenter skal tilpasse seg ulike skjermstørrelser. Bruken av grid- og flex-layout, faste navigasjonselementer og et eget MainButton-designsystem gjør at grensesnittet oppleves moderne og ryddig. Også bildehåndtering med object-fit, placeholders og alt-tekster er godt løst og bidrar til et profesjonelt preg.
> 
> Det noen områder hvor dere kan stramme inn for å løfte helheten ytterligere. Spacing, bakgrunnsfarger og fontstørrelser varierer en del mellom sider og komponenter, noe som noen ganger gir et litt ujevnt inntrykk. Her kunne et mer sentralisert design system \(for eksempel via Tailwind-konfig eller CSS-variabler for farger, spacing og typografi\) gjort det enklere å holde alt helt konsistent. I tillegg kan dere vurdere å rydde opp i potensielle konflikter mellom global CSS \(som body-margin i App.css\) og layout-komponenter som allerede styrer marger. 

<a id="design-og-utforming-beau"></a>
**Reviewer Beau:**

> Utformingen av applikasjonen er for det meste veldig fin. Applikasjonen er responsiv og tilpasser seg en mindre skjerm på en veldig fin måte. Blant annet ved at menyen til venstre og høyre går ned til bunnen og får et annet utseende. Jeg foretrekker faktisk dette utseende \(på mindre skjerm\) over det normale. Synes det er mer oversiktlig. Kanskje dere kan implementere dette utseende på den "normale" siden?
> 
> Jeg liker fargevalgene deres. Det er tydelig hvilke sanger som tilhører de ulike sjangerene. Fargene har også bra kontrast opp i mot hverandre. Fontene ser bra ut og er fult lesbare. 

<a id="design-og-utforming-yasmin"></a>
**Reviewer Yasmin:**

> Fint design. Opsettet med venstremeny, hovedseksjon og høyreikonene føles ryddig og lett å orientere seg i. Applikasjonen er også responsiv. 
> 
> Samtidig er det noen punkter som kan forbedres: Noen elementer, som pilen til den kollapsbare menyen, konkurrerer visuelt om oppmerksomhet og kunne vært gjort litt mindre eller flyttet for bedre balanse. Fonten i menyen virker også litt stor i forhold til helheten, og tekst-spacing/margene kunne vært justert for et mer raffinert uttrykk.

<a id="design-og-utforming-ian"></a>
**Reviewer Ian:**

> Jeg liker fargekombinasjonen med den mørke bakgrunnen og rosa+oransje kontraster. 
> Det er et moderne design som har en sidebar på desktop, og på mobil får man en tab-bar nederst på skjermen.  Visningen over filmene er fine med albumcover, sangtittel og artist. Dette ligner på hvordan Spotify og de andre musikktjenestene viser sin data, men "if it ain't broke, don't fix it".
> 
> Applikasjonen funger fint på ulike skjermstørrelser med responsivt design. Noen unntak er grafen med statistikk der x-aksen blir uleselig på smalere skjermer, og at tittel overflower på artist i søk og favorites visning. Anbefaler å teste med Galaxy Z fold 5 i chrome devtools, da dette er blant de smaleste reelle skjermene som er i bruk \(344px\).
>  
> 

<a id="design-og-utforming-taylor"></a>
**Reviewer Taylor:**

> Førsteinntrykket av nettsidens design er at den ser estetisk bra ut. Bakgrunnen er mørk, og det er kontrast i hvit skrift, samt rosa og oransje detaljer. Nettsiden ser moderne ut, og personlig synes jeg den ligner på andre profesjonelle musikk-apper. Det er god balanse generelt, hvor man tydelig kan se flere størrelser på tekst som passer bra og margene fyller siden godt. Gruppen har også lagt ved Figma-prototypen, og man kan tydelig se at layout og grensesnitt er tidlig planlagt. Valget av Tailwind fungerer også her, da layouten er fleksibel til flere skjermstørrelser. Alt i alt ser nettsiden fin ut. 

<a id="design-og-utforming-zoe"></a>
**Reviewer Zoe:**

> Jeg liker fargevalget deres. svart med hvit tekst gir god kontrast. Samtidig som detaljer i andre farger gjør at det ikke blir kjedelig. For meg som ser litt dårlig er allikevel mye av teksten vanskelig å lese fordi dere bruker en fet font som gjør det vanskelig. Kunne kanskje også ønsket meg litt større skrift under bilder.
> 
> Halvstor skjerm fungerer ikke, noe av innholdet havner på utsiden.

---

## Bruk av kunstig intelligens

<a id="bruk-av-kunstig-intelligens-penny"></a>
**Reviewer Penny:**

> Gruppen har brukt generativ KI på en gjennomtenkt og relevant måte. De oppgir bruk av ChatGPT og Claude Sonnet 4 som støtte under utviklingen, spesielt for å få forslag til tekniske løsninger og feilsøking. Dette viser en moden og ansvarlig tilnærming, hvor KI brukes som et supplement til egen kompetanse, ikke som erstatning for den. Dokumentasjonen forklarer formålet tydelig og viser refleksjon rundt hvordan KI bidro til effektivitet og bedre kodekvalitet.
> 
> De kunne likevel utdypet mer konkret hvordan KI ble brukt i praksis, for eksempel hvilke funksjoner eller komponenter som ble påvirket, og hvordan det påvirket beslutningene i prosjektet. Det ville gitt bedre transparens og læringsverdi. Samtidig viser prosjektet høy teknisk kvalitet og struktur, noe som tyder på at KI-bruken har vært godt integrert i utviklingsprosessen. Gruppen demonstrerer dermed både forståelse og kritisk vurdering av KI som utviklingsverktøy.

<a id="bruk-av-kunstig-intelligens-stefan27"></a>
**Reviewer Stefan27:**

> Jeg synes det er bra at dere er åpne om bruken av generativ KI i prosjektet og faktisk nevner både ChatGPT og Claude i README. Det gir et ærlig bilde av arbeidsprosessen deres, og det er tydelig at dere har brukt AI på en fornuftig måte til å utforske løsninger og til debugging, heller enn å lene dere ukritisk på det. Kodekvaliteten, arkitekturen og dokumentasjonen deres tyder også på at dere har hatt god kontroll selv, og ikke bare limt inn svar fra et verktøy uten å forstå dem.
> 
> Det hadde styrket både transparens og refleksjon om dere var mer konkrete på hva KI faktisk hjalp dere med, for eksempel spesifikke komponenter, hooks, testkode eller deler av dokumentasjonen. I tillegg kunne dere med fordel brukt KI mer systematisk til ting som testgenerering og kanskje til å foreslå refaktoreringer der dere har litt duplisert logikk. 

<a id="bruk-av-kunstig-intelligens-beau"></a>
**Reviewer Beau:**

> Gruppen har brukt generativ KI på en bevisst og konstruktiv måte, og bruken er godt dokumentert og forklart i README. De oppgir tydelig hvilke verktøy som ble brukt, ChatGPT og Claude Sonnet 4, og beskriver konkret hvordan disse ble benyttet til å øke produktiviteten og kvaliteten i prosjektet.

<a id="bruk-av-kunstig-intelligens-yasmin"></a>
**Reviewer Yasmin:**

> Gruppen dokumenterer AI bruket godt i Readme, og jeg syntes den virker fornuftig og smart. De har tilsynelatende ikke brukt AI for å "jobbe for dem", men heller som et verktøy for å effektivisere utviklingen. Bra!
> 
> Har ingen innvendinger på måter de kunne brukt KI bedre.

<a id="bruk-av-kunstig-intelligens-ian"></a>
**Reviewer Ian:**

> Det er brukt både Claude og ChatGPT som AI-hjelp i prosjektet. Gruppen skriver at det var spesielt mye hjelp i starten av prosjektet og for debugging. Jeg savner kanskje noen konkrete eksempler på hvilke deler av koden som ble generert og om det ble gjort mange endringer etterpå av mennesker.
> 
> Jeg kan anbefale å bruke AI til å generere tester, de er ofte gode til å lage mange test-cases som er tidkrevende å skrive selv. 

<a id="bruk-av-kunstig-intelligens-taylor"></a>
**Reviewer Taylor:**

> I README begrunner gruppen sin bruk av KI, og at det er brukt bevisst og kontrollert. Her er KI-verktøyene ChatGPT og Claude blitt brukt til å utforske løsningsforslag og retningen prosjektet skulle gå, samt til debugging. Dokumentasjonen av bruken er god. 

<a id="bruk-av-kunstig-intelligens-zoe"></a>
**Reviewer Zoe:**

> Beskrivelsen er veldig generell. Er det mulig å gjøre den mer konkret? Kanskje beskrive noen eksempler for å forklare bedre? 

---

## Bærekraft

<a id="b-rekraft-penny"></a>
**Reviewer Penny:**

> Gruppen har tydelig integrert bærekraftige prinsipper i både design og implementasjon. De har fokusert på ytelse, gjenbruk og ressursbesparelse, noe som kommer frem gjennom tiltak som memoization, caching med Apollo Client og paginering i GraphQL-spørringer for å redusere unødvendig datatrafikk. Dette viser forståelse for hvordan tekniske valg påvirker både energi- og ressursbruk.
> 
> Arkitekturen med gjenbrukbare komponenter som MainButton.tsx reduserer kodeduplisering og vedlikeholdskostnader over tid, noe som er en viktig del av bærekraft i programvareutvikling. Ved å samle stil og logikk i én fleksibel komponent unngår de overflødige filer og forbedrer effektiviteten i utviklingsprosessen.
> 
> Designmessig har de valgt mørk bakgrunn med høy kontrast, som kan bidra til lavere energiforbruk på OLED-skjermer og samtidig sikre god lesbarhet. Bruk av server-side begrensninger og optimalisert dataflyt viser bevissthet rundt energieffektivitet også på infrastruktur-nivå.
> 
> Helhetlig fremstår prosjektet som teknisk og designmessig bærekraftig. Gruppen viser forståelse for både økologisk og strukturell bærekraft, med løsninger som er ressursbesparende, skalerbare og enkle å vedlikeholde over tid.

<a id="b-rekraft-stefan27"></a>
**Reviewer Stefan27:**

> Her også har dere gjort en god jobb. Bruken av GraphQL kombinert med server-side paginering, caching i Apollo Client og memoization i React-komponenter er gode grep som både reduserer unødvendig nettverkstrafikk og gjør klienten mer responsiv. At dere holder dere til systemfonter i stedet for tunge webfonter er også et bevisst valg som kutter ned på både nedlasting og lastetid. 
> 
> Det finnes noen ting dere kan gjøre for å gjøre det enda bedre. Bilder lastes i dag uten lazy loading, responsive varianter eller eksplisitt optimering, noe som fort blir en av de største kildene til unødvendig dataforbruk. Jeg savner også litt mer konkret dokumentasjon i README om hvilke valg dere har tatt og hvorfor – for eksempel rundt bildebruk, audio-strategi og eventuelle trade-offs dere har vurdert. 

<a id="b-rekraft-beau"></a>
**Reviewer Beau:**

> Gruppen har tatt gode valg for bærekraft gjennom paginering, server-side limits, Apollo-caching og memoization, som reduserer både datatrafikk og ressursbruk. 
> 
> De bruker et mørkt design som er både energieffektivt og lett å lese. 
> 
> Virker også som at bildene ikke er større enn 500x500 evt. 600x600 dette er fint og fungerer bra da bildene ikke er utydelige. 

<a id="b-rekraft-yasmin"></a>
**Reviewer Yasmin:**

> Gruppen har ikke dokumentert bærekraftige tiltak. Likevel har gruppen gjort gode tekniske valg som også har positive databruk‑effekter: Bruk av Vite for raske og små builds, Tailwind for effektiv CSS‑generering, og SVG‑ikoner via lucide-react i stedet for ikonfonter. Arkitekturvalget med GraphQL/Apollo og server‑side aggregasjoner reduserer unødvendig dataoverføring ved å la serveren pre‑aggregere facet- og analyse‑data. Bra!
> 
> Dere kan prøve å redusere datamengde i drift: bedre caching & paginering, responsive bilder og lazy loading, og bevisst fonthåndtering :\)

<a id="b-rekraft-ian"></a>
**Reviewer Ian:**

> Applikasjonen får veldig god performance-score på lighthouse \(99\), men den sier at det kan spares en del båndbredde på å bruke lavere oppløsning på bilder. De fleste bildene til albumcover er lav oppløsning \(500x500px\), men noen få er mye større \(1900x1900px\). Ikke så mye å gjøre med dette hvis bildene kommer fra en ekstern cdn.
> 
> 
> Gruppen skriver at applikasjonen bruker caching med apollo og memoisering i React for å unngå unødvendig overføring av data og unødvendige beregninger. I tillegg benyttes pagination slik at et begrenset utvalg data overføres til klienten.

<a id="b-rekraft-taylor"></a>
**Reviewer Taylor:**

> Når det kommer til bærekraft, så synes jeg at gruppen er bevisst til dette i sin kode og design. Blant annet gjør gruppen gjenbruk av flere komponenter, og sammen med bruk av caching, memoization og server-side filtrering så reduserer dette unødvendig prosessering og overbruk av nettverkstrafikk. Dette er bærekraftig i å holde energiforbruket lavt. 

<a id="b-rekraft-zoe"></a>
**Reviewer Zoe:**

> Dere har gode tiltak for å begrense unødvendig data. dette er også godt beskrevet i dokumentasjon. Bra jobba!

---

## Tekniske valg

<a id="tekniske-valg-penny"></a>
**Reviewer Penny:**

> Tunesday viser en sterk teknisk forståelse og har valgt en moderne og hensiktsmessig stack. Valget av React 19 kombinert med Vite gir rask utvikling og optimal ytelse, mens TypeScript sikrer robusthet og god feilhåndtering. Bruken av Apollo Client sammen med GraphQL er godt begrunnet, siden applikasjonen håndterer relaterte data som sanger, artister og spillelister. Dette reduserer overfetching og gir fleksibel kommunikasjon mellom frontend og backend.
> 
> State-håndtering er løst gjennom React Context for sidebaren og @tanstack/react-query for server-state, noe som er et fornuftig og skalerbart valg. Dette viser at gruppen forstår forskjellen mellom lokal og global tilstand, og bruker moderne verktøy for caching og synkronisering.
> 
> Backend-løsningen med Apollo Server, Express og MongoDB er solid og passer godt til et dynamisk datasett som musikk- og spillelisteinformasjon. Oppsettet er enkelt, men fleksibelt, og det fremgår at gruppen har strukturert både schema og resolvers på en ryddig måte.
> 
> Bruken av ESLint, Prettier og testing med Vitest viser at gruppen prioriterer kodekvalitet og vedlikehold. Totalt sett demonstrerer løsningen god teknisk modenhet og forståelse for moderne webutvikling, med velbegrunnede valg som støtter både ytelse og videre skalerbarhet.

<a id="tekniske-valg-stefan27"></a>
**Reviewer Stefan27:**

> Jeg opplever at dere har gjort veldig gode og bevisste tekniske valg i dette prosjektet. Stacken med React, TypeScript, GraphQL, Apollo, Vite og MongoDB henger godt sammen. Bruken av Apollo Client med tilpasset caching og paginering, custom hooks for forretningslogikk, Context API der det passer, i tillegg til et ryddig oppsett for backend med Apollo Server og MongoDB, tyder på at dere har god kontroll på både arkitektur og implementasjon. 
> 
> Det er også noen ting som kan forbedres her. Det ligger inne avhengigheter som ikke brukes \(for eksempel React Query og Radix UI\), som med fordel enten kan tas i bruk mer systematisk eller fjernes for å unngå unødvendig kompleksitet. Error-håndteringen fungerer, men kunne blitt styrket med React Error Boundaries, mer brukervennlige feilmeldinger og eventuelt sentral logging. Alt i alt fremstår prosjektet som teknisk solid og moderne, og det er tydelig at dere har lagt arbeid i å gjøre ting ordentlig.

<a id="tekniske-valg-beau"></a>
**Reviewer Beau:**

> Gruppen har valgt en moderne og gjennomtenkt teknisk stack med React, TypeScript, GraphQL, Apollo Client og MongoDB. 
> 
> Bruken av Apollo til statehåndtering og caching viser god forståelse for effektiv dataflyt og reduserte nettverkskall. 
> 
> Arkitekturen med hooks og kontekster er godt tilpasset Reacts prinsipper, og valget av tredjepartsbibliotek som TailwindCSS og Lucide-react gir både ytelse og konsistens i designet. 
> 
> Teknologivalgene virker som de er godt begrunnet og profesjonelle.

<a id="tekniske-valg-yasmin"></a>
**Reviewer Yasmin:**

> Syntes de tekniske valgene er gode. Apollo/GraphQL på topp av MongoDB, TypeScript overalt, og fornuftige UI-valg \(Tailwind + Radix\). Klienten bruker moderne React-mønstre og serveren har ryddige resolvere med smarte aggregations for facets/analytics.
> 
> Jeg ville kanskje ryddet i avhengigheter \(fjerne ubrukte @tanstack/react-query\), lagt indekser i MongoDB for felter som søkes/filtreres ofte, og vurdert cursor-basert paginering + mer robust Apollo-caching \(stabile keyArgs, unngå duplikater\)

<a id="tekniske-valg-ian"></a>
**Reviewer Ian:**

> Applikasjonen bruker Apollo både i frontend og backend for å håndtere GraphQL queries. Dette er et bra valg, og gjør det enklere å jobbe med GraphQL i typescript og node. Det brukes en mongodb for å lagre dataen, og en dokumentdatabase fungerer fint i dette prosjektet med sanger og spillelister. Kanskje en relasjonsdatabase kunne gjort ting litt sikrere med relasjoner mellom sanger og spillelister, men det funker greit med MongoDB også.
> 
> Det står i readme at Tanstack Query brukes for data fetching, men denne er bare med i package.json og blir aldri brukt i prosjektet. Kanskje en rest fra prosjekt 1 som skal fjernes?
> 
> For styling brukes TailwindCSS som er blant de mest populære måtene å skrive css nå for tiden \(og min favorittmåte :\) \), et veldig fornuftig valg.
> 
> Det er en del radix-komponenter i package.json men jeg ser ikke at disse er brukt noe sted. Bruk av disse hadde nok hjulpet for å løse et problem med accessibility som jeg kommer til å nevne i den seksjonen i tilbakemeldingen. Accessibility er vanskelig å få riktig, og det er nyttig å kunne bruke komponenter som andre har brukt tusenvis av timer på å løse de vanskelige problemene med.
> 
> Ellers er Recharts og React Router fornuftige teknologivalg.

<a id="tekniske-valg-taylor"></a>
**Reviewer Taylor:**

> I gruppens README kommer det fram at teknologivalgene har innen frontend vært React + TypeScript + Vite, og i backend vært Apollo Server + MongoDB + GraphQL. Dette er gode valg, da spesielt ved at bruk av Apollo Client og React Query gir bedre funksjonalitet innen caching og datahåndtering. Videre er MongoDB er godt valg, da den passer til dette prosjektets datastruktur. De tekniske valgene kan man se gjenspeiler seg i kodebasen, hvor man kan se at alt er strukturert bra, og at man kan enkelt finne fram til komponenter, hooks, context og pages. I backend-koden er mappene ryddige, og man kan se at resolvers og schema er godt definerte. De tekniske valgene er gode og gruppen viser solid forståelse av dem. 

<a id="tekniske-valg-zoe"></a>
**Reviewer Zoe:**

> Dere begrunner tekniske valg godt i dokumentasjonen. Det virker som de er godt gjennomtenkte.

---

## Kodekvalitet

<a id="kodekvalitet-penny"></a>
**Reviewer Penny:**

> Prosjektet har en svært ryddig og strukturert mappestruktur som følger anbefalte prinsipper for moderne React-prosjekter. Oppdelingen mellom frontend og backend er tydelig og logisk, med egne src-mapper i begge deler som inneholder sentrale funksjoner. I frontend er mappene components, contexts, hooks, pages og types godt navngitt og viser en bevisst arkitektur som støtter “separation of concerns”. Dette gir god modularitet og gjør prosjektet enkelt å navigere for nye utviklere.
> 
> Navngivingen er konsekvent, beskrivende og i tråd med Clean Code-prinsipper. Komponentnavn som MainButton.tsx og ResponsiveLayout.tsx signaliserer klart hva de gjør, og bruken av PascalCase for komponenter og camelCase for filer og funksjoner følger konvensjonene i React og TypeScript.
> 
> Bruken av gjenbrukbare komponenter er godt gjennomført. At det finnes en basekomponent som MainButton som brukes på tvers av prosjektet viser modenhet og forståelse for vedlikeholdbar kode. Kombinert med hooks for logikk og contexts for delt state viser dette et tydelig skille mellom presentasjon og funksjonalitet.
> 
> Prosjektet inkluderer også konfigurasjonsfiler for ESLint, Prettier og Vitest, noe som sikrer jevn kodekvalitet og testing. Det eneste potensielle forbedringspunktet er at dokumentasjonen av kodearkitekturen kunne vært utdypet i README for enklere onboarding.

<a id="kodekvalitet-stefan27"></a>
**Reviewer Stefan27:**

> Jeg synes dere har gjort en god jobb med kodekvalitet og organisering i prosjektet. Mappestrukturen er ryddig og intuitiv, med tydelig separasjon mellom komponenter, hooks, context, typer og Apollo-oppsett. Det gjør det lett å navigere i prosjektet. Navngivingen oppleves også som gjennomført og konsekvent. Komponenter, hooks og typer heter det de faktisk gjør, og følger etablerte konvensjoner. Bruken av gjenbrukbare byggesteiner som MainButton og ResponsiveLayout, kombinert med custom hooks og god TypeScript-bruk, bidrar til ren, lesbar og enkel kode å videreutvikle.
> 
> Også her er det litt forbedringspotensiale. Det finnes noe duplisert styling \(særlig rundt “home”-knappen\) som med fordel kunne vært trukket ut i konstanter eller helper-funksjoner, og enkelte filer kunne med fordel splittes opp i mindre, mer fokuserte deler. Det er også noen små inkonsistenser i bruken av default vs named exports og et par avhengigheter som er installert, men ikke brukt, som det kan være lurt å rydde opp i.

<a id="kodekvalitet-beau"></a>
**Reviewer Beau:**

> Koden er strukturert på en ryddig måte med tydelig mappestruktur bla. components, hooks, pages, context, apollo, gode navn og høy grad av gjenbruk. 
> 
> Bruken av generelle komponenter som MainButton viser forståelse for clean code-prinsipper. Dette er veldig fint!
> 
> Dokumentasjonen i README er grundig og gjør det mye lettere å sette seg inn i prosjektet. Helhetsinntrykket er et prosjekt med høy kodekvalitet og god organisering.

<a id="kodekvalitet-yasmin"></a>
**Reviewer Yasmin:**

> Kodekvaliteten er god. Dere bruker moderne verktøy \(TypeScript, GraphQL/Apollo, Tailwind, Radix, Vitest\), har tydelig frontend/backend‑separasjon, og komponenter/hooks viser bevisst bruk av React‑mønstre \(refs, useMemo, useCallback, Context\). Prosjektet er ryddig og lett å navigere, også for meg som utenforståer.
> 
> Forbedringsmuligheter finnes: noen avhengigheter er unødvendige, og dere kan utforske om caching/paginering kan gjøres mer robust.

<a id="kodekvalitet-ian"></a>
**Reviewer Ian:**

> Mappestruktur og organiseringen er veldig bra. Det er også veldig mange detaljerte og utfyllende kommentarer i koden. Dette kan være bra for å fort kunne forstå hva koden gjør, men det har også en ekstra overhead med at man må vedlikeholde både de lange beskrivelsene og koden når man gjøre endringer, og lett at disse kommer ut av synk. Noen av kommentarene er ganske trivielle, og forklarer egentlig bare med ord det man kan lett se at koden gjør \(kommentarene ser litt AI-generert ut, men det er jo lov\).
> 
> Generelt vil jeg anbefale å splitte opp filene i flere mindre komponenter og hooks. For eksemel i SelectetSongWindow kan koden etter {menuOpen && ... } bli en egen komponent, og SelectetSongWindow-filen blir litt mer oversiktlig. 
> 
> Det er noen lange inline funskjoner i clickhandlers, for eksemel onFavoriteClick på SongCard i SelectetSongWindow. Her kan der være mer oversiktlig å definere funksjonen som en const før "return" i komponenten.

<a id="kodekvalitet-taylor"></a>
**Reviewer Taylor:**

> Ved førsteinnstrykk av kodebasen, ser jeg at den er ryddig og at det er enkelt å finne fram til det man ønsker. Mappene og filene er tydelige, og navnene gjenspeiler innholdet. Her er det delt opp i components, contexts, hooks, pages, types og apollo, som er i tråd med "feature-based" strukturer innen React-prosjekter. I backend kan man også se schema, resolvers og index i god struktur, som det er enkelt å navigere til. Gjenbruk av komponenter er også gjort, hvor MainButton.tsx brukes på tvers av appen. Man kan se at Prettier og ESLint er brukt konsekvent, som er positivt. Generelt har denne appen en ryddig kodebase. 

<a id="kodekvalitet-zoe"></a>
**Reviewer Zoe:**

> Mappestrukturen er ryddig. Jeg liker at dere har beskrivelse av innhold i toppen av hver fil. 
> Jeg synes det er litt rotete og tungt å lese når dere har styling direkte i HTML. Det er mer ryddig å ha egne css-filer.

---


---

**Takk for at du leste tilbakemeldingene!**
Husk å fylle ut [https://nettskjema.no/a/565641]!
