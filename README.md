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
- **Blob erklärt an der Tafel:** Bei Rechenwegen und Schritt-für-Schritt-Erklärungen schreibt Blob von selbst an eine Kreidetafel. Jeder Schritt hat eine Überschrift, Formeln werden schön gesetzt, und das Ergebnis steht in einem gelben Kasten. Mit dem Schalter **Tafel** im Eingabefeld (oder links unter **Tafel**) antwortet er immer so.
- **Groß ansehen:** Der Knopf **Groß** öffnet die Tafel im Vollbild. Dort gehst du mit **Weiter** und **Zurück** Schritt für Schritt durch (am Computer auch mit den Pfeiltasten). **Vorlesen** liest jeden Schritt vor. Mit der Kreide (weiß, gelb, grün) kannst du etwas markieren, der Schwamm wischt es weg.
- **Selbst an die Tafel schreiben:** Bei eingeschalteter Tafel öffnet der Stift neben dem Schalter eine leere Tafel. Schreib deine Aufgabe mit dem Finger an und tippe auf **An Blob schicken**. Blob Vision liest sie und erklärt sie dir an der Tafel.
- **Technik:** Blob schreibt die Tafel in seine Antwort als `[[tafel: Titel]] … [[/tafel]]`, die App zeichnet daraus die Tafel. Beim Kopieren wird daraus normaler Text.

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
