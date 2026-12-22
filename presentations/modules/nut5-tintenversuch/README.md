# Natur und Technik 5: Tintenversuch und Protokoll

Sieben Wiederholungsfolien zur Stunde mit dem Tintenversuch (ein Tintentropfen in kaltes und in warmes Wasser) und zum Aufbau eines Versuchsprotokolls. Schwerpunkt sind Durchführung und Beobachtung, danach eine Frage zur Erklärung mit dem Teilchenmodell, eine Animation auf Teilchenebene und zwei Folien zum Protokoll. Der Auftrag steht in `PROMPT.md`.

## Quellen

- Foto aus der Stunde: `foto-tintenversuch-original.jpg` (Original, 2000 × 1080). Daraus zugeschnitten `foto-glas-a.jpg` (links, warmes Wasser) und `foto-glas-b.jpg` (rechts, kaltes Wasser), je 600 px hoch; Hand, Steckdosen und der Großteil der Kleidung fallen weg. Die Zuordnung warm/kalt hat die Lehrkraft bestätigt.
- Für die Stunde gibt es in `../unterricht` kein eigenes Material; die Inhalte stehen in `PROMPT.md`.
- Merksätze zeichengleich aus `../unterricht/faecher/natur-und-technik/klasse-5/1-Teilchenmodell/praesentation-erste-stunde-teilchenmodell.html` (Folie 7 „flüssig“, Folie 8 „Wärmer – schneller?“). Vorbild für die Animation sind die Teilchenanimationen auf den Folien 6 und 8 dieser Präsentation sowie die Teilchenkästen in `presentations/modules/nut5-aggregatzustaende/`.

## Folienfolge

1. **1 · Wie haben wir den Versuch durchgeführt?** – vier Stichpunkte zur Durchführung.
2. **2 · Was beobachtest du?** – Fotos Glas A und Glas B (ohne Angabe der Temperatur), Beobachtung ohne Teilchen, Entscheidung „Glas A ist warm“ fett.
3. **3 · War der Vergleich fair?** – dieselben Fotos kleiner; was gleich sein muss, und dass auf dem Foto Glasgröße und Wassermenge verschieden sind.
4. **4 · Erklärung mit dem Teilchenmodell** – fünf Stichpunkte mit den Merksätzen der ersten Stunde.
5. **5 · Der Tintenversuch im Teilchenmodell** – zwei Kästen „kaltes Wasser“ und „warmes Wasser“. Schritt 1 startet die Animation (15 Sekunden), danach zwei Stichpunkte. „Nochmal“ startet neu, ohne weiterzuschalten.
6. **6 · Wie ist ein Protokoll aufgebaut?** – Tabelle mit den fünf Teilen; je Klick eine Zeile.
7. **7 · In welchen Teil gehört der Satz?** – fünf Sätze aus Lauras Protokoll, Zuordnung einzeln, danach der Hinweis „Teilchen kann man nicht sehen …“.

Insgesamt 38 Zustände (5 + 5 + 5 + 6 + 4 + 6 + 7). Sprechernotizen nennen Modellgrenzen (Absinken der Tinte, Strömungen) und den häufigsten Fehler (Teilchen in der Beobachtung). Sieben Aufgaben statt der im Manifest üblichen höchstens sechs: ausdrücklich gewünscht waren bis zu acht Folien.

## Animation

Neu und optional im Generator: `context.kind: "particle-mixing"` (Quelltext in `presentations/scripts/particle-mixing.mjs`, Beschreibung in `presentations/MANIFEST-PRAESENTATION.md`). Je Kasten 70 gleich große Teilchen (Radius 10) in flüssiger Anordnung, davon 9 Tintenteilchen als Gruppe in der Mitte; in beiden Kästen dieselbe Startanordnung und dieselben Zufallsstöße (Seed 44), warm mit 2,5-facher Geschwindigkeit. Kein Absinken, keine Strömung. Mittlere Entfernung der Tintenteilchen von ihrem Schwerpunkt: Start 40,8; nach 15 s kalt 45,6, warm 127,3. Die Simulation läuft mit festem Zeitschritt und ist deshalb in jedem Lauf gleich. Bei reduzierter Bewegung, im Druck und in der Referentenansicht erscheint nach Schritt 1 sofort der Endzustand.

Ebenfalls neu und optional: `slides[].layoutClass` für das Modullayout (`layout.css`): große Fotos auf Folie 2 (`fotos-gross`), Stichpunktfolien (`stichpunkte`) und die beiden Protokolltabellen. Alle 36 übrigen Präsentationen, die sich direkt mit dem Generator erzeugen lassen, sind vor und nach der Änderung byteweise identisch (Vergleich unter `tmp/nut5-tinte-vergleich/`).

## Bauen und prüfen

Vom Repository-Stamm aus:

```powershell
node presentations/scripts/build-nut5-tintenversuch.mjs
```

```powershell
node presentations/scripts/test-nut5-tintenversuch.mjs
```

Das Prüfskript gleicht die Merksätze mit der ersten Stunde ab, prüft verbotene Begriffe (Atom, Molekül, Dampf, Diffusion, „Luft zwischen“), Beobachtung ohne Teilchen, Bildtexte ohne Temperatur, die Fotos (JPEG, gleiche Höhe, Größe) und die Simulation (gleiche Teilchenzahl, Radius und Startanordnung, keine Überlappung, Teilchen im Kasten, warm deutlich stärker verteilt, deterministisch). Mit `CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE` prüft es mit Playwright zusätzlich alle Zustände vorwärts und rückwärts, Tastatur, Hash, die Animation (Start erst mit Schritt 1, Bewegung, „Nochmal“, Stopp beim Verlassen, Endzustand wie die Simulation, Druck, reduzierte Bewegung), die Referentenansicht, Überläufe, Überlappungen, Schriftgröße ab 20 px und die Skalierung.

Geprüft am 11. Dezember 2026 mit Edge und Playwright: alle 38 Zustände bei 1280 × 720, Endzustände bei 1024 × 768 und 1920 × 1080, Referentenansicht, ohne Netzwerkzugriff. Sichtprüfung der Endzustände und der Animation (Anfang und Ende) anhand der Screenshots unter `tmp/nut5-tintenversuch/zustaende/`; das Prüfskript legt sie bei jedem Lauf neu an.
