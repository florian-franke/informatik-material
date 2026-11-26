from pathlib import Path
import zipfile

ROOT = Path(r'C:\Users\Franke\Documents\git\informatik-material')
OUT = ROOT / 'output/pdf/phy7-magnetisieren'
OUT.mkdir(parents=True, exist_ok=True)
SOURCE = ROOT / 'phy7/1-Spielregeln-Natur/Material/2-Magnetisieren-Elementarmagnetemodell/03 Bild Elementarmagneten.docx'
with zipfile.ZipFile(SOURCE) as archive:
    for original, name in [('image1.png', 'elementarmagnete-magnetisiert.png'), ('image2.png', 'elementarmagnete-nicht-magnetisiert.png')]:
        (OUT / name).write_bytes(archive.read('word/media/' + original))

template = (ROOT.parent / 'unterricht/faecher/physik/klasse-8/Abfragen/5-Spannung-messen/test-spannung-messen.tex').read_text(encoding='utf-8')
preamble = template.split(r'\begin{document}')[0]
preamble = preamble.replace(r'\usepackage{tikz}', '\\usepackage{tikz}\n\\usepackage{graphicx}')
preamble = preamble.replace('KLASSE 8', 'KLASSE 7').replace('Klasse 8', 'Klasse 7')
preamble = preamble.replace('Elektrischer Strom · Spannung messen', 'Magnetisieren und Elementarmagnetmodell')
preamble = preamble.replace('Test zur Abfrage · Förderbandmodell und Spannungsmessung', 'Wiederholungstest · Magnetismus')
preamble = preamble.replace('Physik · Elektrischer Strom', 'Physik · Spielregeln der Natur')
preamble = preamble.replace(r'\strut\ifsolution LÖSUNGEN\else TEST\fi', r'\strut\smash{\ifsolution LÖSUNGEN\else TEST\fi}')
preamble = preamble.replace(r'\vspace{0.7mm}{\color{Blue}', r'\vspace{0.3mm}{\color{Blue}')
# Only retain the template macros used by this test.
start = preamble.index(r'\newcommand{\spannungsschaltung}')
end = preamble.index(r'\newcommand{\fuss}')
preamble = preamble[:start] + preamble[end:]
preamble = preamble.replace('Seite 1 von 1', r'Seite \thepage{} von 2')
preamble += r'''
\newcommand{\schreibkaro}[2]{%
  \vspace{0.7mm}%
  \begin{tikzpicture}[x=1mm,y=1mm]
    \path[use as bounding box] (0,0) rectangle (181.5,-#1);
    \draw[step=5mm,Line!65,line width=.25pt] (0,-#1) grid (181.5,0);
    \draw[Line,line width=.55pt] (0,0) rectangle (181.5,-#1);
    \ifsolution
      \node[anchor=north west,text width=177mm,inner sep=0pt,align=left,
        font=\small,text=Blue] at (2,-2) {#2};
    \fi
  \end{tikzpicture}\par}
\newcommand{\zustandsfeld}[1]{%
  \begin{tikzpicture}[x=1mm,y=1mm]
    \path[use as bounding box] (0,0) rectangle (87,-7);
    \ifsolution
      \node[anchor=north west,text width=86mm,inner sep=0pt,align=left,
        font=\small,text=Blue] at (0,-1.5) {#1};
    \else
      \draw[Line,line width=.55pt] (0,-6) -- (87,-6);
    \fi
  \end{tikzpicture}\par}
'''

body = r'''
\begin{document}
\kopf

\frage{1}{Zustände im Elementarmagnetmodell}
\textbf{Benenne} unter jeder Abbildung den dargestellten Zustand des ferromagnetischen Materials.\par
\vspace{1mm}
\begin{minipage}[t]{87mm}
  \textbf{A}\par\vspace{.6mm}
  \makebox[87mm][c]{\includegraphics[width=75mm]{elementarmagnete-magnetisiert.png}}\par
  \zustandsfeld{Magnetisierter Zustand}
\end{minipage}\hfill
\begin{minipage}[t]{87mm}
  \textbf{B}\par\vspace{.6mm}
  \makebox[87mm][c]{\includegraphics[width=75mm]{elementarmagnete-nicht-magnetisiert.png}}\par
  \zustandsfeld{Nicht magnetisierter Zustand}
\end{minipage}\par

\frage{2}{Einen Nagel magnetisieren}
\textbf{Beschreibe kurz}, wie du einen Eisennagel mithilfe eines Stabmagneten magnetisieren kannst.
\textbf{Beschreibe kurz} auch, wie sich dabei die Elementarmagnete im Modell ausrichten.\par
\schreibkaro{60}{Ich bringe den Eisennagel in die Nähe eines Stabmagneten. Im Modell richten sich die Elementarmagnete im Nagel in eine gemeinsame Richtung aus.}

\frage{3}{Einen Nagel entmagnetisieren}
\textbf{Beschreibe kurz}, wie du den magnetisierten Eisennagel durch Erschütterung wieder entmagnetisieren kannst.
\textbf{Beschreibe kurz} auch die Veränderung im Elementarmagnetmodell.\par
\schreibkaro{60}{Ich erschüttere den magnetisierten Eisennagel, zum Beispiel durch Klopfen. Im Modell zeigen die Elementarmagnete danach wieder in unterschiedliche Richtungen.}

\fuss
\newpage
\kopf
\vspace{1mm}
\textbf{Kreuze} bei den Aufgaben 4 bis 7 alle richtigen Aussagen an.
Es können mehrere Antworten richtig sein.\par

\vspace{3mm}
\frage{4}{Die Bedeutung eines Modells}
\wahl{1}{Ein Modell ist eine vereinfachte Abbildung der Wirklichkeit.}
\wahl{0}{Ein Modell zeigt immer alle Einzelheiten der Wirklichkeit.}
\wahl{1}{Ein Modell kann helfen, Vorgänge in der Wirklichkeit zu erklären.}
\wahl{0}{Ein Modell muss genauso groß sein wie der dargestellte Gegenstand.}

\vspace{3mm}
\frage{5}{Magnetisiertes Material im Elementarmagnetmodell}
\wahl{0}{Beim Magnetisieren entstehen neue Elementarmagnete.}
\wahl{1}{Die Elementarmagnete sind in eine gemeinsame Richtung ausgerichtet.}
\wahl{1}{Ein Stabmagnet in der Nähe kann einen Eisennagel magnetisieren.}
\wahl{0}{Die Elementarmagnete zeigen nach dem Magnetisieren in ungeordnete Richtungen.}

\vspace{3mm}
\frage{6}{Nicht magnetisiertes Material im Elementarmagnetmodell}
\wahl{1}{Auch nicht magnetisiertes Eisen enthält im Modell Elementarmagnete.}
\wahl{0}{Beim Entmagnetisieren verschwinden die Elementarmagnete.}
\wahl{0}{Im nicht magnetisierten Zustand sind alle Elementarmagnete gleich ausgerichtet.}
\wahl{1}{Die Elementarmagnete zeigen in unterschiedliche Richtungen.}

\vspace{3mm}
\frage{7}{Einen Magneten teilen}
\wahl{0}{Beim Teilen lassen sich ein einzelner Nordpol und ein einzelner Südpol gewinnen.}
\wahl{1}{Beim Teilen eines Magneten entstehen wieder Magnete mit Nord- und Südpol.}
\wahl{0}{Ein abgetrenntes Stück besitzt immer nur einen magnetischen Pol.}
\wahl{1}{Auch beim weiteren Teilen entstehen wieder Magnete mit beiden Polen.}

\fuss
\end{document}
'''

student = preamble + body
solution = student.replace('\n\\solutionfalse\n', '\n\\solutiontrue\n')
assert student.count(r'\solutionfalse') == 1
assert solution.replace('\n\\solutiontrue\n', '\n\\solutionfalse\n') == student
stem = 'test-magnetisieren-elementarmagnetmodell'
(OUT / (stem + '.tex')).write_text(student, encoding='utf-8')
(OUT / (stem + '-loesungen.tex')).write_text(solution, encoding='utf-8')
print(OUT)
