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
- `/catalog` listet alle Modell-IDs, die NVIDIA gerade anbietet.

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

## Bilder verstehen
Mit dem **+** im Eingabefeld kannst du Fotos anhängen: Arbeitsblätter, Tafelbilder oder Screenshots. Auf dem Handy geht auch direkt die Kamera, am Computer klappen Einfügen (Strg/⌘ + V) und Drag & Drop. Pro Nachricht gehen bis zu 4 Bilder.

- Bilder werden in der App verkleinert, bevor sie gesendet werden.
- Sobald ein Bild im Chat ist, antwortet automatisch das Modell mit `vision: true` in `MODELS`, also **Blob Vision**.
- Gespeichert werden nur kleine Vorschaubilder, und zwar nur lokal auf dem Gerät.

## Bilder erstellen
Tippe im Eingabefeld auf **Bild** (oder links auf **Bilder**) und beschreibe, was Blob malen soll. Daneben wählst du das Format: 1:1, 3:4, 4:3, 9:16 oder 16:9. Auch ohne den Knopf klappt es mit Sätzen wie „Mal mir ein Bild von …“.

- Modell: **Blob Bild** (`black-forest-labs/flux-3-image-klein` bei NVIDIA). Das steht in `IMAGE_MODEL` in `server/worker.js` und nutzt denselben `NVIDIA_API_KEY`.
- Der Server macht aus deiner Beschreibung zuerst mit Blob Schnell einen ausführlichen englischen Bild-Prompt. Das gibt bessere Bilder.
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
- **Formen schlicht:** „Mach ein Viereck“ ergibt nur ein Viereck. Buchstaben, Längen und Winkel kommen nur, wenn du es willst („beschrifte es“) oder Blob etwas erklärt (`form: rechteck beschriftet`, `… mit maßen`, `… mit winkeln`).
- **Alle Fächer:** `tabelle:` (Vokabeln, Grammatik, Vergleiche), `zeitstrahl:` (Geschichte), `mindmap:`, `ablauf:` (Schritt -> Schritt), `kreislauf:` (z. B. Wasserkreislauf), `liste:` und beschriftete Bilder (`bild: Pflanze (plant) | Blüte, Blatt, Stängel, Wurzel`).
- **Blob sieht die Tafel:** Blob bekommt bei jeder Frage einen Tafelplan, also die Lage jedes Elements in Pixeln und eine kleine Karte aus Zeichen. Geht es um Lage oder Anordnung (z. B. „daneben“, „verschieb“, „links“), bekommt er zusätzlich ein Bild der Tafel mit den Element-Nummern. Diese Fragen beantwortet dann Blob Vision. Soll etwas Neues neben etwas stehen, zeichnet Blob es gleich an dieser Stelle. „Neben“ heißt in einer geraden Reihe, oben bündig.
- **Das Richtige bewegen:** Zeichnet Blob etwas Neues und schiebt es gleich danach an eine Stelle, bewegt er immer das Neue, auch wenn er sich bei der Nummer verzählt. Alte Sachen verschiebt er nur, wenn du das willst („schieb die Pflanze …“). Steht am Zielort schon etwas, weicht das Neue in dieselbe Richtung aus und legt sich nicht darüber. Formen sind nur so breit, wie sie gezeichnet sind, deshalb gibt es bei „daneben“ keine große Lücke mehr.
- **Berühren:** „Mach einen zweiten darunter, der ihn berührt“ oder „wie eine Acht“ legt das Neue ohne Abstand an das andere, an der echten Linie und mittig. Es entsteht genau ein neues Element, keine zusätzliche Kopie.
- **Kreis ist Kreis:** „Mach einen Kreis“ zeichnet nur einen Kreis. Pizzas und Balken für Brüche gibt es nur, wenn es um Brüche geht. Wischen löscht auch das alte Tafelgespräch, damit alte Themen nichts Neues auslösen.
- **Selbst nachdenken:** Blob antwortet in eigenen Worten auf das, was du gerade sagst. Er schreibt keine Beispielantworten ab und zeichnet nichts, worum du nicht gebeten hast.
- **Zeigen beim Erklären:** Redet Blob über etwas, das an der Tafel steht, zeigt er mit `zeige:` darauf. Ein Kreide-Zeiger fährt hin, und die Stelle leuchtet gelb auf. Das geht für Seiten (a, b, c, Hypotenuse, Katheten), Ecken (A, B, C), den rechten Winkel, Quadrate (a²), Höhe und Radius, aber auch für einzelne Teile einer Formel oder ein Wort. Nach der Antwort verschwindet die Markierung wieder.
- **Formen mit Namen:** Seiten heißen a, b, c, Ecken A, B, C. Im rechtwinkligen Dreieck liegt der rechte Winkel bei C, mit Katheten a, b und Hypotenuse c. `form: rechtwinkliges dreieck 3 4 mit quadraten` zeichnet die Pythagoras-Figur.
- **Bilder:** Dinge, Tiere, Pflanzen, Gebäude, Fahrzeuge, Wetter, Körperteile und mehr zeichnet Blob mit `bild: Baum (tree)`, auch mehrere nebeneinander mit Beschriftung. Die Strichzeichnungen stammen aus [Tabler Icons](https://tabler.io/icons) (MIT-Lizenz). Sie werden beim ersten Bild einmal geladen und dann Linie für Linie mit Kreide nachgemalt. Deutsche Wörter, auch zusammengesetzte wie „Apfelbaum“, findet die App über ein eingebautes Wörterbuch. Gibt es keine passende Zeichnung, schreibt Blob das Wort hin.
- **Zeichnen:** Formen zeichnet Blob ohne Koordinaten mit `form:` (Rechteck, Quadrat, Dreieck aus drei Seiten, rechtwinkliges Dreieck, Kreis, Parallelogramm, Trapez, Raute, Quader, Würfel, Strecke, Winkel). Die App berechnet die Form, zeichnet sie sauber und beschriftet Seiten und Ecken. Dazu kommen Pizza, Balken, Zahlenstrahl, Funktionsgraphen mit Achsen (`graph: x^2 - 1 | -3 3`) und freie Skizzen.
- **Nur, was du willst:** Blob macht genau das, worum du bittest. „Richtig/falsch“ schreibt er nur, wenn du selbst etwas an die Tafel geschrieben hast. Abgerissene Zeilen und Zahlensalat liest er nicht vor.
- **Die Tafel bleibt stehen:** Blob wischt nie selbst, neue Sachen schreibt er darunter. Alles wird auf dem Gerät gespeichert und ist auch nach dem Schließen oder Neuladen noch da. Nur der Mülleimer wischt die Tafel.
- **Kreide:** Weiß, gelb und grün zum Schreiben, der Schwamm radiert, der Mülleimer wischt die ganze Tafel. Mit zwei Fingern verschiebst und zoomst du, während die Kreide aktiv ist. Mit dem Apple Pencil schreibt nur der Stift, der Finger bewegt dann immer die Tafel.
- **Ton:** Der Lautsprecher oben schaltet Blobs Stimme aus und an.
- **Auf Bilder schreiben:** Schick ein Foto, z. B. ein Arbeitsblatt, und sag „füll das aus“, „korrigier das“ oder „beschrifte das“. Blob Vision bekommt das Bild zusätzlich mit einem Raster (0–1000) und antwortet mit `[[bild-beschriften: text x y | Antwort …]]` (außerdem `kreuz`, `haken`, `falsch`, `kreis`, `linie`, `pfeil`, `markiere`, `rahmen`, `farbe:`). Die App schreibt das in Handschrift auf das Original und zeigt es als neues Bild (speicherbar). Bei Änderungen zeichnet sie wieder auf das Original.
- **Bilder wirklich bearbeiten:** Blob kann jedes Bild bearbeiten, auch deine Fotos, Karten oder Arbeitsblätter: Farben ändern, etwas hinzufügen oder entfernen, Hintergrund oder Stil ändern. Vorher schaut sich Blob Vision das Bild an und schreibt eine genaue Anweisung, welche Teile sich wie ändern und was gleich bleibt. Bearbeitet wird mit FLUX.2 [klein] über Workers AI (dieselbe `AI`-Verbindung wie die Spracherkennung, kein neuer Schlüssel). Normal nimmt Blob die 4B-Variante: Sie kostet etwa 110 von 10.000 Gratis-„Neurons“ am Tag, das reicht für rund 90 Bearbeitungen. Bei Aufwand *Hoch*/*Ultra* nimmt er die bessere 9B-Variante (etwa 1.400 Neurons, also rund 7 am Tag). Ist das Kontingent aufgebraucht, sagt Blob das; neu gibt es es um 01:00 Uhr. NVIDIA kann eigene Fotos nicht bearbeiten, weil die freie Schnittstelle dort nur Beispielbilder annimmt. Neue Bilder malt weiterhin NVIDIA, unbegrenzt. Ein Foto wird nie heimlich durch ein ganz neues Bild ersetzt.
- **Bilder laufen im Hintergrund weiter:** Die App gibt dem Server einen Bild-Auftrag. Der Server malt weiter, auch wenn das iPad den Tab einfriert, das Netz kurz weg ist oder die Seite neu lädt. Die App fragt nach und holt das fertige Bild ab, sobald sie wieder aktiv ist. Technisch ist das ein Durable Object (`ImageJob`, gratis mit SQLite), steht in `wrangler.jsonc` und wird beim Deploy automatisch angelegt. Abgeholte Bilder werden gelöscht, nicht abgeholte nach 6 Stunden. Eine Chat-Antwort, die im Hintergrund abbricht, holt Blob beim Zurückkehren automatisch neu.
- **Bildqualität nach Aufwand:** *Gering* malt kleiner mit wenigen Schritten (schnell). *Normal* ist der Standard. *Hoch* und *Ultra* malen mit 50 Schritten in voller Größe (1 Megapixel, das Maximum des Modells), schreiben ausführlichere Bildbeschreibungen und bearbeiten mit FLUX.2 [klein] 9B.
- **Gedächtnis im Chat:** Blob bekommt bis zu 80 Nachrichten bzw. 100.000 Zeichen Verlauf. Wird es mehr, fällt die Mitte weg, aber der Anfang des Chats bleibt erhalten (dort steht oft das Wichtige: Name, Klasse, Wünsche wie „antworte kurz“). Beim Bildermalen sieht er die letzten 16 Nachrichten plus den Anfang. Die Tafel kennt den Chat, und der Chat weiß, was zuletzt an der Tafel besprochen wurde.
- **Du bestimmst:** Sagst du, wie Blob etwas machen soll, macht er es genau so. Auf der Tafel fasst er Dinge, die schon vorher da waren, nur an (verschieben, drehen, Größe, kopieren, löschen), wenn du das sagst. Selbstständige Änderungen werden übersprungen.
- **Automatisch den Modus wechseln:** „Mach mir ein Bild von …“ schaltet im Chat den Bilder-Modus an, eine normale Frage schaltet wieder zurück. „Erklär mir das an der Tafel“ oder „Mal mir ein Dreieck“ öffnet die Tafel. Blob kann die Tafel auch selbst öffnen (`[[tafel-öffnen: …]]`), wenn eine Zeichnung beim Erklären hilft.
- **Sicherheitsnetz:** Fehler werden abgefangen, Blob-AI läuft weiter. Unter Einstellungen gibt es dann ein Fehlerprotokoll zum Kopieren. Startet die App gar nicht, erscheint ein Rettungs-Bildschirm („Neu laden“ / „Reparieren“: Chats bleiben, die Tafel wird geleert).
- **Technik:** Blob antwortet an der Tafel mit kurzen Zeilen-Befehlen (`sag:`, `text:`, `formel:`, `kreis: 3/4`, `zahlenstrahl: 0 2 | 3/4`, `bild: …`, `form: …`, `zeige: …`, `ändere: …`, `größe: …`, `lösche: …`, `bewege: …`, `drehe: …`, `kopiere: …`, `graph: …`, `skizze: …`, `markiere: …`, `richtig:`/`falsch:`). Die App zeichnet jede Zeile, sobald sie ankommt. Beim Prüfen schickt die App ein Bild der Tafel mit, dann antwortet automatisch Blob Vision.

## Sprache
- **Diktieren:** Das Mikrofon im Eingabefeld schreibt mit, was du sagst. Du kannst den Text danach noch ändern und dann senden.
- **Sprachchat:** Den startest du mit dem Wellen-Knopf neben dem Mikrofon oder links mit **Sprachchat**. Blob hört zu, antwortet laut und hört danach wieder zu.
  - Antippen von Blob unterbricht ihn.
  - Das Gespräch landet ganz normal im Chat.
- **Vorlesen:** Der Lautsprecher-Knopf unter einer Antwort liest sie vor.
- **Technik:**
  - **Zuhören:** Die App nimmt selbst übers Mikrofon auf und erkennt an der Lautstärke, wann du eine Pause machst. Dann schickt sie die Aufnahme an den Server (`/transcribe`). Der schreibt sie mit **Whisper** über Cloudflare Workers AI mit, das ist im Gratis-Kontingent drin. Das klappt auch auf dem iPhone zuverlässig, wo die eingebaute Safari-Erkennung nach der ersten Antwort oft nichts mehr hört.
  - **Einrichtung:** In `wrangler.jsonc` steht dafür `"ai": { "binding": "AI" }`. Du musst nichts weiter einrichten.
  - **Ohne Server:** Fehlt die Server-Erkennung, nimmt die App die Spracherkennung des Browsers.
  - **Vorlesen** läuft über die Stimmen des Geräts. Die Stimme stellst du in den **Einstellungen** ein.
