# Aufgabenpräsentation Physik 8 – Elektrischer Strom

1 Folie: Aufgabe 3, Escape-Room „Waffelalarm – Licht aus in der Schulküche“
(Sicherheit im Haushalt). Die Teams arbeiten mit einem Gerät pro Team;
das sagt die Lehrkraft an, die Folie nennt nur die Aufgabe.

Link und QR-Code verwenden den gemeinsamen Klassenlink `bycs.link/Phy8`
(`qr/Phy8.svg`, codiert genau `https://bycs.link/Phy8`). Der Kurzlink muss auf
die Aufgabenübersicht `https://www.florian-franke.org/faecher/physik/klasse-8/`
zeigen; die Folie nennt deshalb die zu öffnende Aufgabe.

Der Escape-Room besitzt kein Sicherungsblatt. Die Folie blendet daher keinen
Lehrercode ein. Der Lehrercode für den Lehrkraftbereich im Escape-Room
(Lösungen, Zurücksetzen) steht in `../unterricht/lehrercodes-dekodierung.pdf`.

Ausgabe: `phy8/1-El-Strom/phy8-el-strom.html`. Weitere Phy8-Aufgaben werden
als zusätzliche `module`-Folien in derselben Datei ergänzt; Reihenfolge nach
`../unterricht/faecher/physik/klasse-8/index.html`.

Erzeugen und prüfen, vom Repository-Wurzelordner:

```powershell
node presentations/scripts/build-html-presentation.mjs presentations/modules/phy8-el-strom/presentation.json --overwrite
node presentations/scripts/test-module-deck.mjs phy8/1-El-Strom/phy8-el-strom.html presentations/modules/phy8-el-strom/presentation.json
```
