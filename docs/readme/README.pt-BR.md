<h1 align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/title.webp" width="520" alt="claymation"></a></h1>

<p align="center"><b>Um kit de massinha para three.js e seu agente de programação.</b><br>Desenhe algo e ele ganha vida. Descreva uma cena e ela vira um filme.</p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/paper.webp" width="960" alt="Quatro desenhos reais no papel, cada um ao lado do que virou em massinha"></a></p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><b>Desenhe o seu no navegador</b></a><br>Nada para instalar, nada é enviado, e funciona no celular — dá para entregar para uma criança. Coloque olhos, um chapéu ou um bigode de massinha, ponha sua criatura numa lagoa de massinha, numa ilha flutuante ou ao lado das suas próprias palavras, e guarde o filme ou envie como link. Depois <a href="https://github.com/fournarin/claymation/discussions/32">mostre para a gente o que saiu</a>, inclusive os feios.</p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <b>Português</b> · <a href="README.th.md">ไทย</a> · <a href="README.tr.md">Türkçe</a></p>

## Dê vida a um desenho no papel

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/draw.webp" width="960" alt="Um gato de massinha vermelho sobre papel. Um dedo desenha um círculo azul ao lado, que cresce, abre os olhos e ganha duas pernas e dois braços"></a></p>

Tire uma foto de um desenho no papel e ele se levanta em massinha, com as próprias cores e os próprios traços. A foto é lida no seu navegador e não é enviada para lugar nenhum, e nenhuma IA olha para ela. Depois dá para salvar um filme que começa com o desenho. <a href="https://fournarin.github.io/claymation/">Experimente com um da sua geladeira</a> ou com um dos quatro da página.

Os desenhos são do <a href="https://github.com/facebookresearch/AnimatedDrawings#amateur-drawings-dataset">Amateur Drawings Dataset</a> (Meta, MIT)

## O que é

claymation é um kit de massinha para three.js, com uma skill que ensina seu agente de programação a usá-lo. Descreva uma cena, e o agente modela, ilumina, anima em doze poses por segundo e renderiza o vídeo. Cada forma é feita em código, sem modelos baixados e sem IA de vídeo. Bom para loops de lançamento, heróis de página, cartões comemorativos, letras de título e jogos pequenos.

```bash
npx skills add fournarin/claymation
```

Funciona no Claude Code, Codex, Cursor e <a href="https://github.com/vercel-labs/skills">muitos outros</a>. Você precisa do Node 24 ou mais novo, e do ffmpeg para vídeo. Depois peça algo:

> Um gato de massinha dormindo no parapeito de uma janela enquanto a chuva escorre pelo vidro, em loop de 6 segundos.

O agente olha imagens do próprio trabalho e corrige o que está errado. Se instalou a skill há um tempo, `npx skills update` deixa tudo assim rápido.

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

## Sem um agente

Edite uma cena no <a href="https://fournarin.github.io/claymation/playground/">playground</a> e avance quadro a quadro, ou use o kit pelo npm:

```bash
npm install claymation three@0.162.0
npx claymation bunny.js --mp4      # --webp, --gif, --still 0.5 --size 4k, --glb
```

O código de exemplo completo está na <a href="../../README.md#without-an-agent">versão em inglês</a>. Para páginas web, React, Vue e Svelte, veja <a href="../library.md">docs/library.md</a> (em inglês).

## Limites

Seu agente faz os filmes sem navegador e sem tela, e o three.js 0.162 é a última versão que consegue fazer isso em qualquer máquina. Na sua própria página, versões mais novas também funcionam. A massinha é modelada na hora, então uma cena detalhada pode levar alguns segundos até o primeiro quadro. Mãos e rostos humanos são difíceis de acertar.

## Venha ajudar

Uma cena, um jogo, um truque novo para o kit: pode ir em frente, não precisa perguntar antes, é só mandar um pull request. Quando ele for integrado, você também entra na foto como uma criatura de massinha. Se quiser começar por algo pequeno, veja as <a href="https://github.com/fournarin/claymation/labels/good%20first%20issue">good first issues</a> e leia o <a href="../../CONTRIBUTING.md">CONTRIBUTING.md</a> (em inglês). Se tiver dúvida, <a href="https://github.com/fournarin/claymation/discussions">pergunte aqui</a>.

<p align="center"><img src="../../gallery/people/everyone.webp" width="830" alt=""></p>

## Apoie

claymation é gratuito e de código aberto. Se você gostou, uma estrela ajuda outras pessoas a encontrar o projeto. Se ele é útil para você, dá para apoiar no <a href="https://github.com/sponsors/fournarin">GitHub Sponsors</a>, todo mês ou uma vez só, a partir de 1 dólar.

A <a href="../../README.md">versão em inglês</a> é a referência. Se algo soar estranho, corrija. <a href="../../LICENSE">Licença MIT</a>.
