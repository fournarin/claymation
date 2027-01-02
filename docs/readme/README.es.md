<h1 align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/title.webp" width="520" alt="claymation"></a></h1>

<p align="center"><b>Un kit de plastilina para three.js y tu agente de programación.</b><br>Dibuja algo y cobra vida. Describe una escena y se convierte en una película.</p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/paper.webp" width="960" alt="Cuatro dibujos reales en papel, cada uno junto a la figura de plastilina en que se convirtió"></a></p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><b>Dibuja el tuyo en el navegador</b></a><br>Sin instalar nada y sin subir nada. Funciona en el móvil, así que puedes dárselo a un niño. Ponle ojos, un sombrero o un bigote, mételo en un estanque, en una isla flotante o junto a tus propias palabras, y guarda la película o envíala con un enlace. Después <a href="https://github.com/fournarin/claymation/discussions/32">enséñanos lo que salió</a>, también los feos.</p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <b>Español</b> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.th.md">ไทย</a> · <a href="README.tr.md">Türkçe</a></p>

## Dale vida a un dibujo en papel

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/draw.webp" width="960" alt="Un gato rojo de plastilina sobre papel; un círculo azul dibujado con el dedo se infla, abre los ojos y le salen patas y brazos"></a></p>

Haz una foto de un dibujo en papel y se levanta convertido en plastilina, con sus propios colores y trazos. La foto se lee en tu navegador y no se envía a ningún sitio, y ninguna IA la mira. Después puedes guardar una película que empieza con el dibujo. <a href="https://fournarin.github.io/claymation/">Prueba con uno de tu nevera</a> o con uno de los cuatro de la página.

Los dibujos son de <a href="https://github.com/facebookresearch/AnimatedDrawings#amateur-drawings-dataset">Amateur Drawings Dataset</a> (Meta, MIT)

## Qué es

claymation es un kit de plastilina para three.js, con una skill que le enseña a tu agente de programación a usarlo. Describes una escena y el agente la modela, la ilumina, la anima a doce poses por segundo y genera el vídeo. Todas las formas se hacen con código, sin descargar modelos y sin IA de vídeo. Va bien para bucles de lanzamiento, portadas web, felicitaciones, letras de título y juegos pequeños.

```bash
npx skills add fournarin/claymation
```

Funciona en Claude Code, Codex, Cursor y <a href="https://github.com/vercel-labs/skills">muchos otros</a>. Necesitas Node 24 o posterior, y ffmpeg para el vídeo. Luego pide algo:

> Un gato de plastilina dormido en una ventana mientras la lluvia cae por el cristal, en un bucle de 6 segundos.

El agente revisa imágenes de su propio trabajo y corrige lo que está mal. Si instalaste la skill hace tiempo, actualízala con `npx skills update`.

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

## Sin agente

Edita una escena en el <a href="https://fournarin.github.io/claymation/playground/">playground</a> y recórrela fotograma a fotograma, o usa el kit desde npm:

```bash
npm install claymation three@0.162.0
npx claymation bunny.js --mp4      # --webp, --gif, --still 0.5 --size 4k, --glb
```

El código de ejemplo completo está en la <a href="../../README.md#without-an-agent">versión en inglés</a>. Para páginas web, React, Vue y Svelte, mira <a href="../library.md">docs/library.md</a> (en inglés).

## Límites

El agente hace sus películas sin navegador ni pantalla, y three.js 0.162 es la última versión que puede hacerlo en cualquier máquina. En tu propia página también sirven versiones más nuevas. La plastilina se modela en el momento, así que una escena detallada puede tardar unos segundos en mostrar el primer fotograma. Las manos y las caras humanas cuestan mucho.

## Ven a ayudar

Una escena, un juego, un truco nuevo para el kit: adelante, no hace falta preguntar antes, manda un pull request. Cuando se integre, tú también saldrás en la foto como criatura de plastilina. Si quieres empezar por algo pequeño, mira las <a href="https://github.com/fournarin/claymation/labels/good%20first%20issue">good first issue</a> y lee <a href="../../CONTRIBUTING.md">CONTRIBUTING.md</a> (en inglés). Para dudas, <a href="https://github.com/fournarin/claymation/discussions">pregunta aquí</a>.

<p align="center"><img src="../../gallery/people/everyone.webp" width="830" alt=""></p>

## Apóyalo

claymation es gratis y de código abierto. Si te ha gustado, una estrella ayuda a que otras personas lo encuentren. Si te resulta útil, puedes apoyarlo en <a href="https://github.com/sponsors/fournarin">GitHub Sponsors</a>, cada mes o una sola vez, desde 1 dólar.

La versión de referencia es el <a href="../../README.md">README en inglés</a>. Si algo suena raro, corrígelo. <a href="../../LICENSE">Licencia MIT</a>.
