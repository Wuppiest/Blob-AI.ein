# Blob-AI

Schnelle KI für Schule und Alltag. Die App ist eine einzige Datei: `index.html`.

- **App:** `index.html` (über GitHub Pages oder einfach im Browser öffnen)
- **Server:** `server/worker.js` (kostenloser Cloudflare Worker, der die API-Keys geheim hält)

Ohne Server läuft die App im **Demo-Modus** (Beispielantworten, keine echte KI).

---

## Server einrichten (einmalig, kostenlos, ca. 10 Minuten)

Die API-Keys liegen **nur** auf dem Server, nie in der `index.html`. So kann sie niemand aus dem Quelltext kopieren.

### 1. Cloudflare-Konto
Kostenlos registrieren auf <https://dash.cloudflare.com/sign-up>. Der Gratis-Plan reicht völlig.

### 2. Worker mit dem GitHub-Repo verbinden
1. Im Dashboard **Workers & Pages** → **Create** → **Import a repository** → GitHub-Repo `Wuppiest/Blob-AI.ein` wählen.
2. Einstellungen so lassen:
   - Project name: `blob-ai-ein` (muss zu `name` in `wrangler.jsonc` passen)
   - Build command: leer
   - Deploy command: `npx wrangler deploy`
3. **Deploy** klicken.

Ab jetzt baut Cloudflare den Server bei jedem Push automatisch neu (Einstellungen stehen in [`wrangler.jsonc`](wrangler.jsonc)).

### 3. API-Keys eintragen
Im Worker: **Settings** → **Variables and Secrets** → **Add**. Typ **Secret** wählen und für jeden Anbieter, von dem du einen Key hast, einen Eintrag anlegen:

| Name des Secrets      | Anbieter   |
|-----------------------|------------|
| `NVIDIA_API_KEY`      | NVIDIA NIM (build.nvidia.com) – **ein Key für alle Modelle** |
| `GROQ_API_KEY`        | Groq       |
| `GEMINI_API_KEY`      | Google Gemini (AI Studio) |
| `OPENROUTER_API_KEY`  | OpenRouter |
| `MISTRAL_API_KEY`     | Mistral    |
| `CEREBRAS_API_KEY`    | Cerebras   |

Nur Modelle, deren Key eingetragen ist, erscheinen später in der App.

### 4. Testen
Die Adresse deines Workers steht oben im Dashboard, z. B. `https://blob-ai.DEIN-NAME.workers.dev`.
Öffne `https://blob-ai.DEIN-NAME.workers.dev/models` im Browser. Du solltest eine Liste mit Modellen sehen.

Weitere Prüfseiten:
- `/check` testet jedes Modell mit einer Mini-Anfrage und zeigt, welches funktioniert (`"ok": true`).

### 5. Server in der App eintragen
In `index.html` ganz oben im Script:

```js
serverUrl: 'https://blob-ai.DEIN-NAME.workers.dev',
```

Fertig. Die Adresse darf öffentlich sein, sie enthält keine Keys.

---

## Optional: Zugriff einschränken
Damit nur deine Seite den Server benutzt, im Worker eine Variable (Typ *Text*) anlegen:

- Name: `ALLOWED_ORIGINS`
- Wert: `https://wuppiest.github.io,null`

(`null` steht für die lokal geöffnete HTML-Datei, z. B. wenn du sie deinem Freund schickst.)
Das ist kein perfekter Schutz, hält aber andere Webseiten fern. Da es Gratis-Keys sind, kann im schlimmsten Fall das Tageslimit aufgebraucht werden. Kosten entstehen nicht.

## Modelle ändern
Welche Modelle es gibt und wie sie heißen, steht oben in `server/worker.js` (`MODELS`). Nach einem Push wird der Server automatisch neu gebaut.

In der App heißen die Modelle **Satu 1.0** (blitzschnell), **Lua 1.0** (denkt gründlich), **Galax 1.0** (das stärkste) und **Ery 1.0** (kompakt, gut zum Schreiben), dazu **Blob Vision** für Bilder. Der Server gibt jeder Unterhaltung eine feste Regel mit: Fragt jemand, welches Modell, welche Firma oder welche API dahintersteckt, sagt Blob nur, dass er Blob-AI ist und gerade als z. B. „Satu 1.0“ läuft. Andere Modell- oder Firmennamen nennt er nicht als seine Grundlage, auch nicht, wenn man drängt. Dafür gibt es drei Sperren: (1) Die Regel steht ganz vorne in jeder Unterhaltung. (2) Fragen nach der Herkunft („Welches Modell bist du?“, „Wer hat dich gemacht?“, „Bist du ChatGPT?“) beantwortet immer das Modell, das sich im Test zuverlässig daran hält; angezeigt wird trotzdem das gewählte Modell. (3) Die App ersetzt Sätze, in denen Blob über sich sagt, er sei ein anderes Modell oder von einer KI-Firma, durch „Ich bin Blob-AI und laufe gerade als …“. Über diese Firmen als normales Thema (z. B. Grafikkarten) darf Blob weiter sprechen. Der Server schickt außerdem keine echten Modellnamen mehr an die App (keine Modell-IDs in `/check`, keine Bearbeitungs-Details in den Kopfzeilen, kein `/catalog` mehr).

## Bilder verstehen
Mit dem **+** im Eingabefeld kannst du Fotos anhängen: Arbeitsblätter, Tafelbilder oder Screenshots. Auf dem Handy geht auch direkt die Kamera, am Computer klappen Einfügen (Strg/⌘ + V) und Drag & Drop. Pro Nachricht gehen bis zu 4 Bilder.

- Bilder werden in der App verkleinert, bevor sie gesendet werden.
- Sobald ein Bild im Chat ist, antwortet automatisch das Modell mit `vision: true` in `MODELS`, also **Blob Vision**.
- Gespeichert werden nur kleine Vorschaubilder, und zwar nur lokal auf dem Gerät.

## Bilder erstellen
Tippe im Eingabefeld auf **Bild** (oder links auf **Bilder**) und beschreibe, was Blob malen soll. Daneben wählst du das Format: 1:1, 3:4, 4:3, 9:16 oder 16:9. Auch ohne den Knopf klappt es mit Sätzen wie „Mal mir ein Bild von …“.

- Modell: **Blob Bild** (`black-forest-labs/flux-3-image-klein` bei NVIDIA). Das steht in `IMAGE_MODEL` in `server/worker.js` und nutzt denselben `NVIDIA_API_KEY`.
- Der Server macht aus deiner Beschreibung zuerst mit Satu 1.0 einen ausführlichen englischen Bild-Prompt. Das gibt bessere Bilder.
- „Mach es blauer“ o. Ä. bezieht sich auf das letzte Bild im Chat.
- `/check` testet auch das Bild-Modell (erstellt dafür ein Testbild).

## Gedächtnis & Kontext
- **Im Chat:** Blob bekommt den bisherigen Verlauf mit (bis zu 40 Nachrichten) und versteht Rückbezüge wie „mal das mal“ oder „erklär das nochmal einfacher“.
- **Über Chats hinweg:** Erzählst du Blob etwas Dauerhaftes (Klasse, Fächer, Tests, Vorlieben), merkt er sich das. Unter der Antwort steht dann „Gemerkt: …“. In den **Einstellungen → Gedächtnis** siehst und löschst du alles, dort kannst du das Gedächtnis auch ausschalten. Gespeichert wird nur lokal auf dem Gerät.
- **Bilder aus dem Gespräch:** Das Chat-Modell kann selbst Bilder malen (`[[bild: …]]`) oder das letzte Bild bearbeiten (`[[bild-ändern: …]]`). Das gilt auch für hochgeladene Fotos („mach daraus einen Comic“). Diese Befehle sind für den Nutzer unsichtbar.
- **Stil:** Der Server wählt automatisch den passenden Bildstil, z. B. Foto, Comic, Anime, Skizze, Aquarell, 3D, Logo, Poster oder Schaubild.

## Tafel
Die Tafel ist ein eigener Bildschirm: Tippe im Eingabefeld auf **Tafel** oder links auf **Tafel**. Die schwarze Tafel füllt den ganzen Bildschirm und ist unendlich groß. Blob steht unten rechts, die Eingabeleiste ist unten, die Werkzeuge schweben oben.

- **Bewegen wie in GoodNotes:** Mit der Hand (Standard) oder einem Finger ziehst du die Tafel herum, mit zwei Fingern zoomst du. Am Computer verschiebt das Mausrad, Strg + Mausrad oder das Trackpad zoomt. Unten links sind **−**, **+**, die Prozentanzeige (zurück auf 100 %) und **Alles zeigen**. Während Blob schreibt, fährt die Tafel automatisch mit, außer du bewegst sie gerade selbst.
- **Blob erklärt live:** Sag oder schreib z. B. „Schreib mir einen Bruch“. Blob spricht und schreibt bzw. zeichnet gleichzeitig: Überschriften, Text, Formeln, Brüche als Pizza oder Balken, Zahlenstrahl, Skizzen mit Linien, Pfeilen und Formen. Er kringelt Wichtiges ein. Was er sagt, steht in seiner Sprechblase.
- **Selbst lösen und prüfen lassen:** Lass dir eine Aufgabe geben („Gib mir eine Aufgabe zu Brüchen“), schreib deine Lösung mit der Kreide an die Tafel und tippe auf den **Haken** unten links. Blob schaut sich das Tafelbild an und sagt dir, ob es stimmt.
- **Reden:** Das Mikrofon nimmt einen Satz auf. Der Wellen-Knopf schaltet das **Gespräch** ein: Blob hört dann nach jeder Antwort wieder zu. Blob antippen unterbricht ihn.
- **Handschrift:** Blob schreibt alles selbst mit Kreide, Buchstabe für Buchstabe und Strich für Strich, jedes Mal ein bisschen anders. Brüche stehen in Formeln übereinander mit Bruchstrich, Wurzeln bekommen einen Haken. Auch Zahlen und Beschriftungen in Zeichnungen sind handgeschrieben. Die Strich-Schrift ist „EMS Readability Italic“ (SIL Open Font License; Sheldon B. Michaels nach Source Sans Pro von Adobe).
- **Weiterarbeiten an derselben Zeichnung:** Jedes Element an der Tafel hat eine feste Nummer. Sagst du danach „mach es größer“, „färb es rot“ oder „zeig die Quadrate dazu“, ändert Blob genau dieses Element an seiner Stelle: `größe: 1 | 150%`, `ändere: 1 | form: …`, `ändere: 1 | farbe: rot`. Wenn du es willst, entfernt er es mit `lösche: 1`. Änderungen werden gespeichert. Auf gelben Zeichnungen leuchtet „zeige:“ türkis.
- **Bewegen, Drehen, Kopieren:** Blob kann Dinge live verschieben, um etwas zu zeigen, z. B. zwei Pizzen zum Vergleichen nebeneinander. Befehle: `bewege: 2 | neben 1` (auch `unter 1`, `über 1`, `auf 1`, `rechts 200`, `zurück`), `drehe: 2 | 180` und `kopiere: 1 | neben 1`. Die Bewegung ist animiert und wird gespeichert. Neues rückt ohne Lücke nach, und die Tafel zoomt so weit heraus, dass man beides sieht.
- **Blob zeichnet selbst:** Es gibt keine fertigen Bilder und Formen-Vorlagen mehr. Blob zeichnet alles selbst als Zeichnung mit echten Tafel-Koordinaten (`zeichne:` mit SVG): Kreise, Dreiecke, Tiere, Pflanzen, Karten, Graphen, Brüche. Er rechnet Lage und Größe selbst aus, z. B. dass sich zwei Kreise berühren (Abstand der Mittelpunkte = Summe der Radien). Ein Ding ist ein Element mit einer Nummer.
- **Alle Fächer:** `tabelle:` (Vokabeln, Grammatik, Vergleiche), `zeitstrahl:` (Geschichte), `mindmap:`, `ablauf:` (Schritt -> Schritt), `kreislauf:` (z. B. Wasserkreislauf), `liste:` und beschriftete Bilder (`bild: Pflanze (plant) | Blüte, Blatt, Stängel, Wurzel`).
- **Blob sieht die Tafel:** Blob bekommt bei jeder Frage einen Tafelplan, also die Lage jedes Elements in Pixeln und eine kleine Karte aus Zeichen. Geht es um Lage oder Anordnung (z. B. „daneben“, „verschieb“, „links“), bekommt er zusätzlich ein Bild der Tafel mit den Element-Nummern. Diese Fragen beantwortet dann Blob Vision. Soll etwas Neues neben etwas stehen, zeichnet Blob es gleich an dieser Stelle. „Neben“ heißt in einer geraden Reihe, oben bündig.
- **Schnell und mit Sprechen:** Blob fängt sofort an zu reden und zeichnet Schritt für Schritt mit. Jede Zeichnung wird geprüft, während er schon weiterredet. Er wartet nicht mehr, bis die ganze Antwort fertig ist. Eine Aufgabe wie „Kreis, daneben ein Quadrat, darunter ein Dreieck“ ist in etwa 5–10 Sekunden fertig statt in rund einer Minute.
- **Erst messen, dann malen:** Bevor eine Zeichnung an die Tafel kommt, misst die App an den echten Kreidelinien nach: ob sie etwas anderes berührt, überlappt oder knapp daneben liegt, ob sie Text übermalt, aus der Tafel ragt oder sehr klein ist. Nur wenn dabei etwas auffällt, prüft Blob die Zeile nochmal mit den Messwerten und verbessert sie (das große Modell ohne langes Nachdenken, meist 1–3 Sekunden). Wie gründlich, hängt vom Aufwand ab: *Gering* malt sofort, *Normal* prüft bei Auffälligkeiten, *Hoch* prüft jede Zeichnung mit Bild und Nachdenken, *Ultra* zweimal.
- **Großes Modell an der Tafel:** Ist „Satu 1.0“ gewählt, zeichnet und erklärt an der Tafel „Galax 1.0“ (ohne langes Nachdenken, also genauso flott). Es zeichnet viel genauer. Ist es überlastet, springt das gewählte Modell ein.
- **Besser erklären:** Blob erklärt wie ein Lehrer: erst in einem Satz, worum es geht, dann ein Bild mit Zeigen auf die Teile, ein Beispiel mit echten Zahlen Schritt für Schritt, wofür man es braucht und zum Schluss ein Merksatz. Zu jeder Zeichnung und Formel sagt er etwas.
- **Mehrere Wünsche auf einmal:** Blob zerlegt die Bitte in ihre Teile, arbeitet sie der Reihe nach ab und rechnet Lagen („daneben“, „darunter“, „berührt“) aus den Zahlen der anderen Teile aus. Farben und Größen gehören genau zu dem Ding, bei dem sie genannt wurden.
- **Keine festen Regeln:** Blob entscheidet selbst, was er an der Tafel anfasst. Es gibt keine Wortfilter mehr, die Änderungen an schon gezeichneten Sachen nur bei bestimmten Wörtern erlauben. Verschoben wird um genaue Pixel (`bewege: 2 | um -110 0`).
- **Wischen = neu anfangen:** Der Mülleimer löscht auch das alte Tafelgespräch, damit alte Themen nichts Neues auslösen. Was vorher im Chat stand, ist nur Hintergrundwissen.
- **Selbst nachdenken:** Blob antwortet in eigenen Worten auf das, was du gerade sagst. Er schreibt keine Beispielantworten ab und zeichnet nichts, worum du nicht gebeten hast.
- **Zeigen beim Erklären:** Redet Blob über etwas, das an der Tafel steht, zeigt er mit `zeige:` darauf. Ein Kreide-Zeiger fährt hin, und die Stelle leuchtet gelb auf. Das geht für Seiten (a, b, c, Hypotenuse, Katheten), Ecken (A, B, C), den rechten Winkel, Quadrate (a²), Höhe und Radius, aber auch für einzelne Teile einer Formel oder ein Wort. Nach der Antwort verschwindet die Markierung wieder.
- **Zeigen auf Teile:** Teile einer Zeichnung können einen Namen haben (z. B. Seite c). Dann zeigt `zeige: c` genau darauf.
- **Nur, was du willst:** Blob macht genau das, worum du bittest. „Richtig/falsch“ schreibt er nur, wenn du selbst etwas an die Tafel geschrieben hast. Abgerissene Zeilen und Zahlensalat liest er nicht vor.
- **Die Tafel bleibt stehen:** Blob wischt nie selbst, neue Sachen schreibt er darunter. Alles wird auf dem Gerät gespeichert und ist auch nach dem Schließen oder Neuladen noch da. Nur der Mülleimer wischt die Tafel.
- **Kreide:** Weiß, gelb und grün zum Schreiben, der Schwamm radiert, der Mülleimer wischt die ganze Tafel. Auf iPad und iPhone landet die Kreide jetzt genau unter dem Finger bzw. Stift (vorher war die Zeichenfläche dort doppelt so groß und der Strich lag außerhalb des Bildschirms).
- **Ton:** Der Lautsprecher oben schaltet Blobs Stimme aus und an.
- **Auf Bilder schreiben:** Schick ein Foto, z. B. ein Arbeitsblatt, und sag „füll das aus“, „korrigier das“ oder „beschrifte das“. Blob Vision bekommt das Bild zusätzlich mit einem Raster (0–1000) und antwortet mit `[[bild-beschriften: text x y | Antwort …]]` (außerdem `kreuz`, `haken`, `falsch`, `kreis`, `linie`, `pfeil`, `markiere`, `rahmen`, `farbe:`). Die App schreibt das in Handschrift auf das Original und zeigt es als neues Bild (speicherbar). Bei Änderungen zeichnet sie wieder auf das Original.
- **Bilder wirklich bearbeiten:** Blob kann jedes Bild bearbeiten, auch deine Fotos, Karten oder Arbeitsblätter: Farben ändern, etwas hinzufügen oder entfernen, Hintergrund oder Stil ändern. Vorher schaut sich Blob Vision das Bild an und schreibt eine genaue Anweisung, welche Teile sich wie ändern und was gleich bleibt. Bearbeitet wird mit FLUX.2 [klein] über Workers AI (dieselbe `AI`-Verbindung wie die Spracherkennung, kein neuer Schlüssel). Normal nimmt Blob die 4B-Variante: Sie kostet etwa 110 von 10.000 Gratis-„Neurons“ am Tag, das reicht für rund 90 Bearbeitungen. Bei Aufwand *Hoch*/*Ultra* nimmt er die bessere 9B-Variante (etwa 1.400 Neurons, also rund 7 am Tag). Ist das Kontingent aufgebraucht, sagt Blob das; neu gibt es es um 01:00 Uhr. NVIDIA kann eigene Fotos nicht bearbeiten, weil die freie Schnittstelle dort nur Beispielbilder annimmt. Neue Bilder malt weiterhin NVIDIA, unbegrenzt. Ein Foto wird nie heimlich durch ein ganz neues Bild ersetzt.
- **Wenn das Bearbeiten-Kontingent aufgebraucht ist:** Dann sagt Blob ehrlich, dass Bearbeiten für heute aufgebraucht ist (ab 1 Uhr nachts geht es wieder), und malt nicht von selbst nach. Darunter steht der Knopf **„Trotzdem nachmalen“**: Dann beschreibt Blob Vision das ganze Bild genau, mit deiner Änderung, und NVIDIA malt es neu (gratis, unbegrenzt). Das ist schlechter als echtes Bearbeiten, weil Einzelheiten abweichen. Bei normalen Bildern (z. B. ein gemaltes Tier) klappt das gut, bei Fotos, Karten und Arbeitsblättern mit viel Schrift weicht es oft stark ab. Dasselbe gilt, wenn ein Foto gerade nicht direkt bearbeitet werden kann: Meldung plus Knopf, nachgemalt wird nur auf Wunsch.
- **Bilder laufen im Hintergrund weiter:** Die App gibt dem Server einen Bild-Auftrag. Der Server malt weiter, auch wenn das iPad den Tab einfriert, das Netz kurz weg ist oder die Seite neu lädt. Die App fragt nach und holt das fertige Bild ab, sobald sie wieder aktiv ist. Technisch ist das ein Durable Object (`ImageJob`, gratis mit SQLite), steht in `wrangler.jsonc` und wird beim Deploy automatisch angelegt. Abgeholte Bilder werden gelöscht, nicht abgeholte nach 6 Stunden. Eine Chat-Antwort, die im Hintergrund abbricht, holt Blob beim Zurückkehren automatisch neu.
- **Bildqualität nach Aufwand:** *Gering* malt kleiner mit wenigen Schritten (schnell). *Normal* ist der Standard. *Hoch* und *Ultra* malen mit 50 Schritten in voller Größe (1 Megapixel, das Maximum des Modells), schreiben ausführlichere Bildbeschreibungen und bearbeiten mit FLUX.2 [klein] 9B. Neue Bilder schaut sich Blob Vision außerdem an (*Normal* einmal, *Hoch* bis zu zweimal): Passt etwas nicht zur Bitte (falsche Anzahl, falsche Schrift, kaputte Hände …), wird mit besserer Beschreibung neu gemalt, und das beste Bild gewinnt.
- **Gedächtnis im Chat:** Blob bekommt bis zu 80 Nachrichten bzw. 100.000 Zeichen Verlauf. Wird es mehr, fällt die Mitte weg, aber der Anfang des Chats bleibt erhalten (dort steht oft das Wichtige: Name, Klasse, Wünsche wie „antworte kurz“). Beim Bildermalen sieht er die letzten 16 Nachrichten plus den Anfang. Die Tafel kennt den Chat, und der Chat weiß, was zuletzt an der Tafel besprochen wurde.
- **Du bestimmst:** Sagst du, wie Blob etwas machen soll, macht er es genau so: Farbe, Größe, Lage, Anzahl, berühren, Abstand.
- **Automatisch den Modus wechseln:** „Mach mir ein Bild von …“ schaltet im Chat den Bilder-Modus an, eine normale Frage schaltet wieder zurück. „Erklär mir das an der Tafel“ oder „Mal mir ein Dreieck“ öffnet die Tafel. Blob kann die Tafel auch selbst öffnen (`[[tafel-öffnen: …]]`), wenn eine Zeichnung beim Erklären hilft.
- **Sicherheitsnetz:** Fehler werden abgefangen, Blob-AI läuft weiter. Unter Einstellungen gibt es dann ein Fehlerprotokoll zum Kopieren. Startet die App gar nicht, erscheint ein Rettungs-Bildschirm („Neu laden“ / „Reparieren“: Chats bleiben, die Tafel wird geleert).
- **Technik:** Blob antwortet an der Tafel mit kurzen Zeilen-Befehlen (`sag:`, `text:`, `formel:`, `kreis: 3/4`, `zahlenstrahl: 0 2 | 3/4`, `bild: …`, `form: …`, `zeige: …`, `ändere: …`, `größe: …`, `lösche: …`, `bewege: …`, `drehe: …`, `kopiere: …`, `graph: …`, `skizze: …`, `markiere: …`, `richtig:`/`falsch:`). Die App zeichnet jede Zeile, sobald sie ankommt. Beim Prüfen schickt die App ein Bild der Tafel mit, dann antwortet automatisch Blob Vision.

- **Eigene Handschrift anlernen:** Unter „Handschrift“ in der Seitenleiste bringst du Blob deine Schrift bei. Zuerst schreibst du jedes Zeichen 5-mal in Felder mit Schulheft-Linien: a–z, ä ö ü ß, A–Z, Ä Ö Ü, 0–9 und 37 Satzzeichen und Zeichen (106 Zeichen). Fünfmal, damit der Text später nicht aussieht, als wäre jeder Buchstabe gestempelt. Danach schreibst du den Satz „Franz jagt im komplett verwahrlosten Taxi quer durch Bayern.“ ab. Daraus misst die App, wie viel Abstand deine Buchstaben und Wörter haben und wie groß du im Fluss schreibst.
  - Mit Apple Pencil (Druck wird gespeichert, der Handballen wird ignoriert) oder mit dem Finger.
  - Du kannst jederzeit aufhören, Zeichen überspringen und später weitermachen oder einzelne Zeichen nachbessern (Übersicht „Alle Zeichen“).
  - Gespeichert wird nur auf diesem Gerät (IndexedDB), nicht auf dem Server.
  - **Schreiben** (Reiter oben): Ein A4-Blatt, auf dem du in deiner Schrift schreibst, ähnlich wie mit Textfeldern in GoodNotes. Ist die Schrift angelernt, öffnet sich die Handschrift direkt hier.
    - **Papier:** liniert, kariert oder blanko.
    - **Textfelder:** Mit „＋ Textfeld“ kommen beliebig viele dazu. Antippen wählt ein Feld aus, dann lässt es sich verschieben. Die Griffe an den Seiten ändern die Breite, die Ecke die Größe. Nochmal antippen springt zum Text.
    - **Einstellungen pro Feld:** Text, Größe, Farbe (8 Stiftfarben), Ausrichtung (links, Mitte, rechts), Zeilenabstand, Abstand der Buchstaben und Wörter, Breite, „Auf die Linien setzen“ (die Schrift sitzt auf den Linien bzw. Kästchen), Unterstreichen, Rahmen und Hintergrund (Textmarker-Farben). Dazu Duplizieren, Neu mischen (andere Varianten deiner Buchstaben) und Löschen.
    - Rückgängig ↶ und Wiederholen ↷ (am Computer auch ⌘/Strg + Z), Zoom − und +. Das Blatt bleibt auf dem Gerät gespeichert.
    - Jedes Zeichen kommt aus deinen 5 Proben. Dieselbe Zeile sieht immer gleich aus, bis du „Neu mischen“ tippst. Fehlende Zeichen schreibt Blob in seiner eigenen Schrift.
    - **Speichern:** „Ganzes Blatt“ als JPG (A4, 2480 × 3508 Pixel, zum Ausdrucken) oder „Nur die Schrift“ als PNG mit durchsichtigem Hintergrund, zugeschnitten (zum Einfügen in GoodNotes, Notizen usw.). Am iPhone legt „In Fotos sichern“ das Bild in die Fotos-App (im Teilen-Fenster „Bild sichern“ tippen), „Als Datei“ speichert es in der Dateien-App. Am Computer wird es heruntergeladen.
- **Blob fragen (in der Handschrift):** Oben im Handschrift-Bildschirm gibt es den Reiter „Blob fragen“. Bild hochladen (z. B. ein Arbeitsblatt), sagen, was Blob tun soll („Füll das aus, Name: Ben“), und Blob löst die Aufgaben und schreibt die Antworten in **deiner** Handschrift aufs Blatt. Zeichen, die du noch nicht angelernt hast, schreibt er in seiner eigenen Schrift.
  - Die Schrift steht auf den Linien und Unterstrichen des Blatts: Die App sucht die Linie im Bild und setzt die Schrift darauf. Kreuze landen genau im Kästchen.
  - Screenshots und schiefe Fotos: Zuerst sucht Blob die Seite im Bild (ohne App-Leisten und Rand) und prüft, ob sie quer liegt. Die App misst an den Pixeln, ob die Textzeilen waagerecht oder senkrecht laufen. Liegt die Seite quer, zeigt sie Blob beide Drehungen und fragt, welche richtig herum ist. Blob löst dann die gerade gedrehte Seite. Die Schrift kommt danach passend gedreht zurück auf das Originalbild.
  - **Felder erkennen:** Bevor Blob antwortet, sucht die App auf dem Blatt alle Felder: Tabellenzellen und Kästchen (von Linien umschlossene Flächen) und freie Schreiblinien. Auch sehr helle, dünne Linien zählen, und kleine Lücken werden überbrückt. Im Rasterbild für Blob stehen die Felder grün nummeriert; die Nummer kommt in eine freie Ecke der Zelle. Blob antwortet dann mit `feld 7 | Antwort` bzw. `kreuz feld 3` statt mit geschätzten Koordinaten. Die App setzt den Text genau in die Zelle, bricht ihn um, passt die Größe an und weicht Text aus, der schon in der Zelle steht.
  - **Seite und Drehung finden:** Die App sucht die Seite zusätzlich an den Pixeln (größte helle, rechteckige Papierfläche), z. B. in einem Screenshot mit App-Leisten. Ist an den Pixeln nicht klar, ob die Schrift waagerecht oder senkrecht läuft, zeigt die App Blob die Seite in allen vier Drehungen und fragt, welche richtig herum ist.
  - **Selbstkontrolle:** Bevor das Ergebnis erscheint, schaut Blob sich das ausgefüllte Blatt noch einmal an (gerade gedreht, mit Feldnummern). Er prüft, ob jede Antwort in der richtigen Zelle oder Zeile steht, nichts über gedrucktem Text liegt, nichts fehlt oder doppelt ist und die Antworten stimmen. Wenn nötig, verbessert er es mit `feld`-Befehlen. Das dauert etwa ½–1 Minute (Blob denkt dabei nach). Mit „Stopp“ sieht man das Ergebnis sofort, dann ungeprüft. Beim Aufwand „Gering“ wird nicht nachgeprüft, bei „Hoch“ und „Ultra“ bis zu zweimal.
  - Tabellen: Die App findet die Zellenränder und bricht lange Antworten in der Zelle um oder schreibt kleiner. Sie schreibt nie über gedruckten Text oder über einen anderen Eintrag: Liegt eine Stelle auf Text, weicht die Schrift nach rechts, unten oder oben aus. Als Linie zählt nur eine dünne Linie mit hellem Rand darüber und darunter, nicht etwa die Unterkante einer fetten Überschrift. Schon ausgefüllte Zeilen (z. B. ein Beispiel) lässt Blob in Ruhe.
  - Nachfragen geht: „1d ist falsch, korrigier rot“ oder „der Name soll Max sein“. Blob schickt nur die Änderungen; alles andere bleibt stehen. Sagst du, etwas sei falsch, rechnet Blob nach.
  - **Mehrere Bilder:** Bis zu 4 Bilder auf einmal, z. B. mehrere Seiten oder dazu die Buchseite, auf die sich das Blatt bezieht. Blob trägt nur auf den Blättern ein, die ausgefüllt werden sollen. Buchseiten und Texte nutzt er als Quelle. Im Block wechselt er mit `bild: 2` zum zweiten Bild.
  - **Bild entfernen:** Jedes Bild hat oben rechts ein ×. Mit „+ Bild“ kommen weitere dazu. Ändern sich die Bilder, fängt Blob mit den übrigen Bildern neu an.
  - „Speichern“ teilt oder lädt alle fertigen Blätter, „Neu schreiben“ schreibt dieselben Antworten nochmal, „Neu anfangen“ fängt mit neuen Bildern von vorn an.
  - **Auf extra Blatt lösen:** Über dem Eingabefeld wählst du „Aufs Blatt schreiben“ oder „Auf extra Blatt lösen“. Die App merkt sich die Wahl.
    - Beim extra Blatt schreibt Blob die Lösungen nicht ins Bild, sondern wie ins Heft auf ein eigenes Blatt in deiner Handschrift.
    - Das Blatt hat Überschrift, „Aufgabe 1“, a), b) … und ganze Sätze.
    - **Papier:** Unter „Auf extra Blatt lösen“ wählst du die Art des Blatts. Die Wahl kannst du auch nach dem Lösen ändern, das Blatt wird dann sofort neu geschrieben.
      - **Automatisch:** Blob entscheidet, kariert für Mathe und liniert für den Rest.
      - **Liniert, Kariert, Blanko:** Blanko ist ein weißes Blatt ohne Linien.
      - **Nur Schrift:** nur deine Handschrift auf durchsichtigem Hintergrund (PNG), z. B. zum Einfügen in GoodNotes oder ein anderes Dokument.
      - **Nur Text:** die Lösung als normaler Text zum Kopieren oder als Textdatei.
    - Lange Texte bricht die App passend um und verteilt sie auf mehrere Seiten. Das ist gut für Aufsätze, Fragen zum Text oder Zusammenfassungen.
    - Es klappt auch mit dem Satz „Löse es auf einem extra Blatt“. Sagst du das nach dem Ausfüllen, löst Blob dieselben Bilder nochmal aufs extra Blatt.
    - Nachfragen wie „Aufgabe 2 als ganzer Satz“ ändern das Blatt.
    - **Nachprüfen:** Blob vergleicht seine Lösung mit dem Arbeitsblatt. Er schaut, ob jede Aufgabe da ist, die Nummern stimmen und alles richtig ist, und bessert es wenn nötig aus.
  - Fragt man nach („1c ist falsch“) und es stimmt doch, sagt Blob das, und das Blatt bleibt, wie es ist.

### Handschrift als Schriftart exportieren
Unter **Handschrift → Anlernen** gibt es, sobald die Schrift angelernt ist, den Knopf **„Handschrift exportieren“**. Blob macht daraus eine echte Schriftdatei (.otf) mit allen angelernten Zeichen. Den Namen der Schrift kannst du selbst wählen.
- **iPhone/iPad:** Die Datei speichern (oder teilen) und mit einer App wie **iFont** installieren: in iFont „Import“ → Datei wählen → „Installieren“, dann das Profil in den Einstellungen unter „Allgemein → VPN und Geräteverwaltung“ installieren. Danach steht die Schrift in Pages, Keynote, Word, GoodNotes und anderen Apps zur Auswahl.
- **Computer:** Doppelklick auf die Datei → „Installieren“.
- Pro Zeichen nimmt Blob die typischste deiner Schriftproben. Die Abstände kommen aus deinem Satz.
- Der Schrift-Baukasten (opentype.js) wird beim ersten Mal aus dem Internet geladen, danach läuft alles auf dem Gerät. Kostenlos und unbegrenzt.

## Clips (Erklärvideos)
Links auf **Clips** tippen oder im Chat z. B. „Mach mir ein Erklärvideo über Brüche“ schreiben. Blob macht daraus ein kurzes Lernvideo.

- **Wie du willst:** Sag Thema, Länge und Erklärart, z. B. „1 Minute“, „kurz“, „für die 5. Klasse“, „als wäre ich ein Höhlenmensch“, „wie ein Fußballkommentator“, „wie ein Pirat“, „als Rap“ oder „ganz ernst wie ein Professor“. Blob bleibt im ganzen Clip bei dem Stil, und man lernt trotzdem das Richtige.
- **Was drin ist:**
  - Blob spricht. Sein Mund bewegt sich, Untertitel laufen mit.
  - Animierte Szenen mit Titeln, Merksätzen, Formeln, Listen, Rechenwegen, Vergleichen, Balken, Zeitstrahl, Abläufen, Quizfragen und bis zu drei gemalten Bildern.
  - Passende Hintergründe, zum Beispiel Tafel, Weltraum, Höhle oder Meer.
  - Soundeffekte und Hintergrundmusik. Die Musik wird leiser, wenn Blob spricht.
- **Selbstkontrolle:** Blob schaut sich alle Szenen als Bild an. Er prüft Stil, Länge, Richtigkeit und Bilder und bessert nach, wenn etwas nicht passt. Das dauert etwa ½–1 Minute. Bei Aufwand „Gering“ wird nicht geprüft, bei „Hoch“ und „Ultra“ bis zu zweimal. Weicht die Länge stark vom Wunsch ab, kürzt oder verlängert Blob den Clip vorher.
- **Abspielen:**
  - Der Regler **Tempo** (0,6× bis 1,4×) macht Blobs Stimme und das Bild zusammen langsamer oder schneller. Die App merkt sich den Wert, und er gilt auch beim Aufnehmen und Speichern.
  - Im Vollbild schließt **✕** oben rechts das Vollbild, am Computer auch Esc. Während der Clip läuft, blendet sich das ✕ aus. Tippen oder die Maus bewegen holt es zurück.
  - Während einer Aufnahme bricht das ✕ die Aufnahme ab.
- **Ändern:** Unter dem Video, z. B. „kürzer“, „mehr Beispiele“, „lustiger“. Bilder, die bleiben, werden nicht neu gemalt.
- **Speichern:**
  - Die letzten 12 Clips bleiben auf dem Gerät, zusammen mit der eingesprochenen Stimme.
  - **Als Video speichern:** Macht eine MP4- bzw. WebM-Datei mit Blobs Stimme, Bild, Untertiteln, Tönen und Musik. Der Clip läuft dafür einmal in Echtzeit durch. Blob spricht den Text vorher ein (bei einer Minute Clip etwa 10 Sekunden), dadurch passen Bild und Stimme genau zusammen.
    - **Am iPhone:** Wenn das Video fertig ist, erscheint „In Fotos sichern“. Danach im Teilen-Fenster auf „Video sichern“ tippen, dann liegt es in der Fotos-App. „Als Datei“ speichert es stattdessen in der Dateien-App. Den Knopf braucht es, weil das Teilen-Fenster nur direkt nach einem Tippen aufgehen darf.
    - **Am Android-Handy:** Genauso mit „In Galerie sichern“, z. B. in Google Fotos.
    - **Am Computer:** Die Datei wird direkt heruntergeladen.
  - Nur wenn Blobs eigene Stimme nicht geht (z. B. sehr alter Browser), gibt es stattdessen die Knöpfe „Mit Stimme aufnehmen“ und „Ohne Stimme speichern“:
  - **Mit Stimme aufnehmen:** Die Stimme kommt dann von der Sprachausgabe des Geräts. Deshalb nimmt der Knopf sie über den Ton des Geräts mit auf:
    - **Am Computer (Chrome, Edge):** Die App fragt, ob sie den Bildschirm teilen darf. Wähle „Gesamter Bildschirm“ und hake „Systemaudio teilen“ an. Aufgenommen wird nur das Video selbst (1280×720), nicht dein Bildschirm, aber mit dem Ton: Stimme, Töne und Musik. Am Ende speichert die App die Datei.
    - **Am iPhone und Android:** Webseiten dürfen keine Bildschirmaufnahme starten. Blob erklärt im Vollbild, wie du die Bildschirmaufnahme des Geräts startest. Nach „Los“ und einem Countdown läuft der Clip im Vollbild ohne Bedienknöpfe. Am Ende sagt Blob, dass du die Aufnahme stoppen kannst. Das Video liegt dann in deinen Fotos.
    - Während der Aufnahme bleibt der Bildschirm an, und der Ton ist immer eingeschaltet.
  - **Ohne Stimme speichern:** Macht eine MP4- bzw. WebM-Datei mit Bild, Untertiteln, Tönen und Musik.
- **Kostenlos und unbegrenzt:**
  - Das Drehbuch schreiben die normalen Modelle.
  - Die Stimme ist Blobs eigene (siehe **Sprache**) und läuft auf dem Gerät.
  - Töne und Musik erzeugt die App selbst.
  - Nur die Bilder nutzen den Bild-Auftrag des Servers. Ist das Bild-Kontingent leer, kommt ein Emoji statt des Bildes.

## Lernstoff
Links auf **Lernstoff** tippen oder im Chat z. B. „Mach mir Karteikarten zu Unit 3“ oder „Erstell einen Übungstest zu Brüchen“ schreiben.

- **Neues Thema:** Schreib, was du lernen musst, z. B. „Bruchrechnung, Klasse 6“. Du kannst auch bis zu 4 Fotos von Buch, Heft oder Arbeitsblatt anhängen, dann hält sich Blob genau an deren Inhalt. Das Erstellen dauert etwa ½–2 Minuten.
- **Auswählen, was du bekommst:** Unter „Was möchtest du bekommen?“ tippst du an, was Blob machen soll: Lernzettel, Karteikarten, Übungstest, Lernplan, Lernspiel. Die App merkt sich deine Auswahl. Beim Lernplan wählst du das Datum der Klassenarbeit.
  - Je weniger du auswählst, desto schneller ist Blob fertig.
  - Im Thema zeigt **+** neben den Reitern, was noch fehlt. Ein Tippen darauf macht den Teil nachträglich dazu.
  - Im Chat nimmt Blob, was du nennst: „Mach mir Karteikarten zu …“ macht nur Karteikarten.
- **Liste:** Alle Themen stehen untereinander auf der Startseite. Antippen öffnet ein Thema, ✕ löscht es. Alles bleibt auf dem Gerät.
- **Lernzettel:** Etwa eine A4-Seite mit Überschriften, Stichpunkten, Merksätzen, Formeln und Beispielen.
  - **In meiner Handschrift:** Schreibt den Lernzettel in deiner Handschrift, wenn du sie unter **Handschrift** angelernt hast (mindestens 30 Zeichen). Das Blatt kannst du in Fotos oder als Datei speichern.
  - **Drucken / PDF:** Öffnet den Drucken-Dialog. Dort kannst du auch als PDF sichern.
- **Karteikarten:** 12–18 Karten. Antippen dreht die Karte um, dann „Gewusst“ oder „Nochmal“.
  - Blob merkt sich, wie gut du jede Karte kannst (neu, am Lernen, sicher), und fragt die schwierigen öfter.
  - Am Computer: Leertaste dreht um, ← heißt nochmal, → heißt gewusst.
- **Übungstest mit Note:** Leicht, Normal oder Schwer. Es gibt Ankreuzaufgaben und offene Aufgaben mit Punkten wie in einer echten Klassenarbeit.
  - Offene Antworten tippst du ein, oder du schreibst sie auf Papier und fotografierst sie.
  - Nach „Abgeben“ korrigiert Blob jede Aufgabe, gibt Punkte, eine Note von 1 bis 6 und einen Tipp, was du noch üben solltest. Die Musterlösung kannst du bei jeder Aufgabe aufklappen. Deine bisherigen Noten stehen darüber.
- **Lernplan:** Ein Plan von heute bis zur Klassenarbeit, mit 15–30 Minuten pro Tag. Erledigtes hakst du ab. Heute ist hervorgehoben, und „öffnen“ springt direkt zu Karteikarten, Test oder Spiel.
- **Spiel „Blob rennt“:** Blob läuft auf einer Straße mit drei Bahnen.
  - Über Hürden springst du, Kisten weichst du aus, und Sterne sammelst du ein.
  - Immer wieder kommt eine Frage, und danach drei Tore mit Antworten. Lauf durch das richtige Tor! Ein falsches Tor oder ein Hindernis kostet ein Herz, und nach 3 Herzen ist Schluss.
  - Am Ende zeigt Blob, welche Fragen du falsch hattest, und merkt sich deinen Rekord.
  - **Steuerung:** Am Handy wischen (links/rechts wechselt die Bahn, hoch springt). Am Computer: Pfeiltasten oder A/D/W und Leertaste, P pausiert.
- **Spiel „Blob fliegt“:** Oben im Spiel-Reiter wählst du zwischen „Blob rennt“, „Blob fliegt“ und „Blob verteidigt“.
  - Blob sitzt in einem kleinen Flugzeug und fliegt frei über Felder, Häuser und Bäume: nach links, rechts, oben und unten.
  - Bei jeder Frage kommen Ringe angeflogen, in jedem steht eine Antwort. Die Antworten stehen auch farbig unter der Frage, damit du sie schon von Weitem lesen kannst. Flieg durch den Ring mit der richtigen Antwort!
  - Ein falscher Ring, ein verpasster Ring oder ein Heißluftballon kostet ein Herz. Sterne geben Extrapunkte, und durch Wolken kannst du einfach durchfliegen.
  - **Steuerung:** Am Computer W A S D oder die Pfeiltasten, P pausiert. Am Handy legst du den Finger aufs Bild und ziehst ihn wie einen Steuerknüppel.
  - Jedes Spiel hat seinen eigenen Rekord.
- **Spiel „Blob verteidigt“:** Du bist ein Geschütz und beschützt deine Basis in der Wüste.
  - Bei jeder Frage kommen drei Gegner auf dich zu: Panzer, Jeeps, Laster, Jets und Hubschrauber. Jeder trägt ein Schild mit einer Antwort in der Farbe aus dem Fragekasten.
  - Schieß die zwei mit den **falschen** Antworten ab und lass den mit der **richtigen** Antwort durch.
  - Kommt eine falsche Antwort bis zur Basis oder schießt du die richtige ab, kostet das ein Herz. Wer eine Welle perfekt schafft, bekommt Punkte, und mehrere hintereinander geben einen Bonus. Mit der Zeit werden die Gegner schneller, und es kommen mehr Jets und Hubschrauber.
  - **Steuerung:** Am Computer zielst du mit der Maus und schießt per Klick, oder du nimmst W A S D / die Pfeiltasten und die Leertaste. Am Handy tippst du einfach auf einen Gegner, dann schießt Blob darauf.
- **Kostenlos und unbegrenzt:** Alles kommt von den normalen Textmodellen.

## Podcast
Unter **Podcast** in der Seitenleiste macht Blob eine Podcast-Folge „Blob erklärt’s“ zu jedem Thema, allein oder mit Gästen. Gäste können Menschen (Expertin, Lehrer, Mitschülerin) oder Wesen sein (Tiere, Pflanzen, Fabelwesen, Gegenstände, historische Figuren).
- **Wünsche:** Beschreib einfach, was du willst, zum Beispiel Thema, Länge („30 Minuten“, „eine halbe Stunde“), Erklärart, Niveau oder die Zahl der Gäste. Blob hält sich daran.
  - Unter dem Eingabefeld kannst du Länge (5–60 Minuten) und Gäste (Nur Blob bis 3 Gäste) auch direkt wählen. Was im Text steht, hat Vorrang.
  - „Podcast für meinen anstehenden Bio-Test“ nimmt den Stoff aus **Anstehendes**. Dort gibt es unter jedem Eintrag auch einen Knopf „Podcast“.
  - Im Chat startet „Mach mir einen Podcast über …“ direkt einen Podcast.
- **Schnell trotz Länge:** Blob schreibt die Abschnitte gleichzeitig, und mehrere Rechner auf deinem Gerät erzeugen die Stimmen parallel. Nach wenigen Sekunden kannst du schon anhören, der Rest entsteht im Hintergrund.
- **Stimmen:** Jede Person hat eine eigene Stimme. Blob spricht im Podcast etwas lebendiger als sonst. Tiefe oder hohe Wesen (Drache, Maus …) klingen tiefer oder höher.
  - Die Stimmen laufen direkt auf dem Gerät, kostenlos und unbegrenzt, ohne iPhone-Einstellungen.
  - Beim ersten Mal lädt die App die Stimmen der Gäste (je ca. 20–80 MB). Danach sind sie gespeichert.
- **Abspielen:** Du hast Play/Pause, 15 Sekunden zurück, 30 Sekunden vor und eine Zeitleiste zum Springen. Das Tempo stellst du von 0,75× bis 2× ein, die Stimmen bleiben dabei natürlich. Mitlesen geht auch: Der Text läuft mit, und ein Tipp auf eine Zeile springt dorthin.
- **∞ Endlos:** Mit diesem Knopf neben dem Tempo fängt der Podcast am Ende sofort wieder von vorn an, so oft du willst. Das ist zum Beispiel zum Einschlafen oder zum Wiederholen gedacht. Ist der Podcast fertig, läuft die Schleife ohne Lücke weiter, auch bei gesperrtem Bildschirm. Die App merkt sich die Einstellung.
- **Steuerung am Sperrbildschirm:** Am Handy kannst du den Podcast auch am Sperrbildschirm steuern.
- **Speichern:** „Als MP3 speichern“ öffnet das Teilen-Menü, z. B. für „In Dateien sichern“ oder WhatsApp. „Als Video“ macht ein Video mit Titelbild, das du in Fotos sichern kannst. Den Knopf gibt es nur, wenn der Browser Videos erstellen kann.
- **Durchgänge:** Vor dem Speichern wählst du, wie oft die Folge hintereinander in der Datei sein soll: 1×, 2×, 3×, 5×, 10× oder 20×. Daneben stehen die Gesamtlänge und die ungefähre Größe. So läuft die Schleife auch in anderen Apps. Ein Video darf höchstens 5 Stunden lang werden, sonst wird es fürs Handy zu groß. Bei der MP3 gibt es keine Grenze.
- **Deine Folgen:** Die letzten 25 Folgen bleiben auf dem Gerät gespeichert.

## Anstehendes
In der Seitenleiste unter **Anstehendes** trägst du Tests, Klassenarbeiten, Vorträge, Referate, Hausaufgaben und Abgaben ein.
- **Eintrag:** Ein Eintrag hat Art, Fach, Datum, Thema, Notizen und Fotos (z. B. die Themenliste vom Lehrer, Buchseiten, den Hefteintrag oder Arbeitsblätter).
- **Bearbeiten:** Du kannst jeden Eintrag jederzeit öffnen, ändern und weitere Fotos hinzufügen. Änderungen werden automatisch gespeichert, alles bleibt auf deinem Gerät.
- **Übersicht:** Oben stehen die nächsten 7 Tage, darunter alles Spätere. Vergangene Einträge kommen unter „Vorbei“. Die Zahl in der Seitenleiste zeigt, wie viel in den nächsten 7 Tagen ansteht.
- **Blob kennt deine Einträge:** Sag im Chat, bei Clips, beim Lernstoff oder an der Tafel zum Beispiel „Erklär mir den anstehenden Bio-Test“. Blob sucht den passenden Eintrag und arbeitet mit deinen Notizen und Fotos.
  - Gibt es mehrere Tests im selben Fach, nennst du einfach das Datum, z. B. „der Test am 12.12.“. Ohne Datum nimmt Blob den nächsten und sagt dazu, welcher noch kommt.
  - „Biotest“, „Mathearbeit“, „meine nächste Klassenarbeit“ oder „was steht an?“ versteht Blob auch.
- **Fotos werden einmal gelesen:** Blob liest jedes Foto einmal und merkt sich den Inhalt. Danach geht es schnell. Ein ✓ am Foto zeigt, dass Blob es gelesen hat.
- **Direkt loslegen:** Unter jedem Eintrag gibt es Knöpfe für ein Erklärvideo, Lernstoff (das Datum wird für den Lernplan übernommen), die Tafel oder den Chat.

## Sprache
- **Stimmen:** Blob hat eigene Stimmen. Sie klingen auf jedem Gerät gleich (iPhone, Android, Computer), sind kostenlos und unbegrenzt. Die Stimmen des Geräts (z. B. die iPhone-Stimmen) stehen nicht mehr in der Liste.
  - Unter Einstellungen → **Stimme** wählst du eine aus. Sie gilt für Vorlesen, Sprachchat und Clips. Im Clip-Player springt „Stimme ändern“ direkt dorthin.
  - **Blobs Stimmen:** Kerstin (Standard), Thorsten (beste Qualität), Eva, Ramona, Karlsson, Pavoque.
  - **Mit Gefühl:** Thorsten fröhlich, überrascht, flüsternd, müde und grimmig.
  - Beim Auswählen hörst du die Stimme gleich zur Probe.
  - Jede Stimme wird beim ersten Mal einmal geladen (Eva etwa 21 MB, die meisten 63 MB, „Mit Gefühl“ 77 MB) und bleibt dann auf dem Gerät. Darunter zeigt ein Balken, wie weit es ist.
  - **Technik:** Die Stimmen sind [Piper](https://github.com/rhasspy/piper)-Stimmen. Sie laufen mit onnxruntime-web direkt im Browser, nicht auf dem Server. Der Server reicht unter `/tts/...` nur die Dateien durch (von jsDelivr und Hugging Face, mit Cache) und kürzt dabei die Aussprache-Daten auf Deutsch (888 KB statt 18 MB). Dafür braucht es nichts Neues einzurichten.
  - Lädt eine Stimme gar nicht (z. B. offline beim ersten Mal), spricht Blob ausnahmsweise mit der Gerätestimme und sagt das kurz.
- **Diktieren:** Das Mikrofon im Eingabefeld schreibt mit, was du sagst. Du kannst den Text danach noch ändern und dann senden.
- **Sprachchat:** Den startest du mit dem Wellen-Knopf neben dem Mikrofon oder links mit **Sprachchat**. Blob hört zu, antwortet laut und hört danach wieder zu.
  - Antippen von Blob unterbricht ihn.
  - Das Gespräch landet ganz normal im Chat.
- **Vorlesen:** Der Lautsprecher-Knopf unter einer Antwort liest sie vor.
- **Technik:**
  - **Zuhören:** Die App nimmt selbst übers Mikrofon auf und erkennt an der Lautstärke, wann du eine Pause machst. Dann schickt sie die Aufnahme an den Server (`/transcribe`). Der schreibt sie mit **Whisper** über Cloudflare Workers AI mit, das ist im Gratis-Kontingent drin. Das klappt auch auf dem iPhone zuverlässig, wo die eingebaute Safari-Erkennung nach der ersten Antwort oft nichts mehr hört.
  - **Einrichtung:** In `wrangler.jsonc` steht dafür `"ai": { "binding": "AI" }`. Du musst nichts weiter einrichten.
  - **Ohne Server:** Fehlt die Server-Erkennung, nimmt die App die Spracherkennung des Browsers.
  - **Vorlesen** läuft über Blobs eigene Stimmen. Die Stimme stellst du in den **Einstellungen** ein.
