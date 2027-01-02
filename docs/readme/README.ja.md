<h1 align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/title.webp" width="520" alt="claymation"></a></h1>

<p align="center"><b>three.js とコーディングエージェントのための粘土キット。</b><br>絵を描くと動き出します。場面を言葉で伝えると短い映像になります。</p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/paper.webp" width="960" alt="紙に描かれた本物の絵4枚と、それぞれが粘土になった姿"></a></p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><b>ブラウザで自分の絵を動かす</b></a><br>インストール不要で、何もアップロードされません。スマホでも動くので、子どもに渡して遊べます。粘土の目、帽子、ひげを付けたり、粘土の池や浮き島、好きな言葉の横に置いたりして、映像を保存するかリンクで送れます。できたものは<a href="https://github.com/fournarin/claymation/discussions/32">ぜひ見せてください</a>。変な形でも大歓迎です。</p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <b>日本語</b> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.th.md">ไทย</a> · <a href="README.tr.md">Türkçe</a></p>

## 紙の絵を動かす

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/draw.webp" width="960" alt="紙の上の赤い粘土の猫。指で描いた青い丸がふくらんで粘土になり、目を開けて手足が伸びる"></a></p>

紙に描いた絵を写真に撮ると、その絵の色と線のまま粘土になって起き上がります。写真はブラウザの中で読み取られ、どこにも送られません。AI が見ることもありません。絵から始まる映像として保存できます。<a href="https://fournarin.github.io/claymation/">冷蔵庫に貼ってある絵で試す</a>か、ページにある4枚の見本を使ってください。

絵の出典： <a href="https://github.com/facebookresearch/AnimatedDrawings#amateur-drawings-dataset">Amateur Drawings Dataset</a> (Meta, MIT)

## これは何？

claymation は three.js 用の粘土キットで、コーディングエージェントに使い方を教えるスキルも入っています。場面を説明すると、エージェントが形を作り、照明を当て、1秒12ポーズで動かして、動画に書き出します。形はすべてコードで作るので、モデルのダウンロードも動画生成 AI も使いません。ループ演出、ページのメイン画像、あいさつカード、タイトル文字、小さなゲームに向いています。

```bash
npx skills add fournarin/claymation
```

Claude Code、Codex、Cursor など<a href="https://github.com/vercel-labs/skills">多くのツール</a>で使えます。Node 24 以降が必要で、動画の書き出しには ffmpeg も必要です。あとは頼むだけです。

> 雨がガラスを流れる窓辺で眠る粘土の猫を、6秒のループで。

エージェントは自分の静止画を確認して、おかしい所を直します。以前にスキルを入れた方は `npx skills update` で更新できます。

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

## エージェントなしで使う

<a href="https://fournarin.github.io/claymation/playground/">プレイグラウンド</a>で場面を編集してコマ送りするか、npm からキットを入れて使えます。

```bash
npm install claymation three@0.162.0
npx claymation bunny.js --mp4      # --webp, --gif, --still 0.5 --size 4k, --glb
```

サンプルコード全体は<a href="../../README.md#without-an-agent">英語版</a>にあります。Web ページ、React、Vue、Svelte での使い方は <a href="../library.md">docs/library.md</a>（英語）をご覧ください。

## できないこと

エージェントはブラウザも画面もない環境で映像を作ります。どのマシンでもそれができる最後の版が three.js 0.162 です。自分のページではより新しい版も使えます。粘土はその場で形作るため、細かい場面は最初のコマが出るまで数秒かかることがあります。手や人の顔はうまく作るのが難しいです。

## 参加する

場面、ゲーム、キットの新しい仕掛けなど、何でもどうぞ。事前の相談はいりません。pull request を送ってください。マージされると、あなたも粘土のキャラクターになって集合写真に入ります。小さなことから始めたい方は <a href="https://github.com/fournarin/claymation/labels/good%20first%20issue">good first issue</a> へ。手順は <a href="../../CONTRIBUTING.md">CONTRIBUTING.md</a>（英語）にあります。質問は<a href="https://github.com/fournarin/claymation/discussions">こちら</a>へ。

<p align="center"><img src="../../gallery/people/everyone.webp" width="830" alt=""></p>

## 応援する

claymation は無料のオープンソースです。気に入ったらスターを付けてもらえると、ほかの人にも見つけてもらいやすくなります。役に立ったら、<a href="https://github.com/sponsors/fournarin">GitHub Sponsors</a> から毎月または一度だけ、1 ドルから支援できます。

最新の内容は<a href="../../README.md">英語版 README</a> です。不自然な訳があれば直してください。<a href="../../LICENSE">MIT ライセンス</a>。
