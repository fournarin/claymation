<h1 align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/title.webp" width="520" alt="claymation"></a></h1>

<p align="center"><b>Ein Knet-Set für three.js und deinen Coding-Agenten.</b><br>Zeichne etwas und es wird lebendig. Beschreibe eine Szene und sie wird zum Film.</p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/paper.webp" width="960" alt="Vier echte Zeichnungen auf Papier, jede neben der Knetfigur, die daraus wurde"></a></p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><b>Zeichne dein Eigenes im Browser</b></a><br>Nichts zu installieren, nichts wird hochgeladen, und es läuft auf dem Handy – du kannst es also einem Kind in die Hand drücken. Setz deiner Kreatur Knetaugen, einen Hut oder einen Schnurrbart auf, stell sie in einen Knet-Teich, auf eine schwebende Insel oder neben deine eigenen Worte und speichere den Film oder schick ihn als Link. Dann <a href="https://github.com/fournarin/claymation/discussions/32">zeig uns, was dabei herausgekommen ist</a>, auch die hässlichen Sachen.</p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <b>Deutsch</b> · <a href="README.fr.md">Français</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.th.md">ไทย</a> · <a href="README.tr.md">Türkçe</a></p>

## Eine Zeichnung auf Papier wird lebendig

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/draw.webp" width="960" alt="Eine rote Knetkatze sitzt auf Papier. Ein Finger zeichnet einen blauen Kreis neben sie, der zu Knete anschwillt, die Augen öffnet und Beine und Arme bekommt"></a></p>

Fotografiere eine Zeichnung auf Papier, und sie steht als Knetfigur auf, in ihren eigenen Farben und mit ihren eigenen Linien. Das Foto wird in deinem Browser gelesen und nirgendwohin geschickt, und keine KI sieht es an. Danach kannst du einen Film speichern, der mit der Zeichnung beginnt. <a href="https://fournarin.github.io/claymation/">Probier es mit einer von deinem Kühlschrank</a> oder mit einer der vier auf der Seite.

Die Zeichnungen stammen aus <a href="https://github.com/facebookresearch/AnimatedDrawings#amateur-drawings-dataset">Amateur Drawings Dataset</a> (Meta, MIT)

## Was es ist

claymation ist ein Knet-Set für three.js, mit einem Skill, der deinem Coding-Agenten zeigt, wie er es benutzt. Beschreibe eine Szene, und der Agent formt sie, beleuchtet sie, animiert sie mit zwölf Posen pro Sekunde und rendert das Video. Jede Form entsteht im Code – ohne heruntergeladene Modelle und ohne Video-KI. Gut für Launch-Loops, Webseiten-Heroes, Grußkarten, Titelbuchstaben und kleine Spiele.

```bash
npx skills add fournarin/claymation
```

Es funktioniert in Claude Code, Codex, Cursor und <a href="https://github.com/vercel-labs/skills">vielen anderen</a>. Du brauchst Node 24 oder neuer und ffmpeg für Videos. Dann frag nach etwas:

> Eine Knetkatze, die auf einem Fenstersims schläft, während Regen an der Scheibe herunterläuft, als 6-Sekunden-Loop.

Der Agent schaut sich Standbilder seiner eigenen Arbeit an und korrigiert, was nicht stimmt. Wenn du den Skill schon vor einer Weile installiert hast, machst du ihn mit `npx skills update` so schnell.

<table>
<tr>
<td width="50%" valign="top"><img src="../../gallery/breakfast.webp" width="100%" alt=""></td>
<td width="50%" valign="top"><img src="../../gallery/balloon-hill.webp" width="100%" alt=""></td>
</tr>
<tr>
<td valign="top"><img src="../../gallery/pad-hop.webp" width="100%" alt=""></td>
<td valign="top"><img src="../../gallery/clay-letters.webp" width="100%" alt=""></td>
</tr>
</table>

## Ohne Agenten

Bearbeite eine Szene im <a href="https://fournarin.github.io/claymation/playground/">Playground</a> und geh sie Bild für Bild durch, oder nutze das Kit von npm:

```bash
npm install claymation three@0.162.0
npx claymation bunny.js --mp4      # --webp, --gif, --still 0.5 --size 4k, --glb
```

Das vollständige Beispiel steht in der <a href="../../README.md#without-an-agent">englischen Version</a>. Für Webseiten, React, Vue und Svelte sieh dir <a href="../library.md">docs/library.md</a> an (auf Englisch).

## Grenzen

Dein Agent dreht seine Filme ohne Browser und ohne Bildschirm, und three.js 0.162 ist die letzte Version, die das auf jeder Maschine kann. Auf deiner eigenen Seite funktionieren auch neuere Versionen. Die Knete wird direkt vor Ort geformt, deshalb kann eine detaillierte Szene ein paar Sekunden brauchen, bis das erste Bild steht. Hände und menschliche Gesichter sind schwer gut hinzubekommen.

## Komm und hilf mit

Eine Szene, ein Spiel, ein neuer Trick fürs Kit: Leg los, du musst nicht vorher fragen, schick einfach einen Pull Request. Wenn er gemergt ist, kommst du auch mit aufs Foto – als Knetfigur. Wenn du mit etwas Kleinem anfangen willst, schau dir die <a href="https://github.com/fournarin/claymation/labels/good%20first%20issue">Good First Issues</a> an und lies <a href="../../CONTRIBUTING.md">CONTRIBUTING.md</a> (auf Englisch). Bei Fragen <a href="https://github.com/fournarin/claymation/discussions">frag hier</a>.

<p align="center"><img src="../../gallery/people/everyone.webp" width="830" alt=""></p>

## Unterstützen

claymation ist kostenlos und Open Source. Wenn es dir gefällt, hilft ein Stern anderen, es zu finden. Wenn es dir nützt, kannst du es über <a href="https://github.com/sponsors/fournarin">GitHub Sponsors</a> monatlich oder einmalig unterstützen, ab 1 Dollar.

Die englische <a href="../../README.md">README</a> ist die Referenz. Wenn sich etwas komisch anhört, korrigier es. <a href="../../LICENSE">MIT-Lizenz</a>.
