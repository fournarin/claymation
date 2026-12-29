<h1 align="center"><a href="https://fournarin.github.io/claymation/"><img src="gallery/title.webp" width="640" alt="claymation"></a></h1>

<p align="center"><a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <b>日本語</b> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a></p>

<p align="center"><b>three.js とコーディングエージェントのための粘土キット。</b><br>絵を描くと動き出します。場面を言葉で伝えると短い映像になります。</p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="gallery/draw.webp" width="960" alt="紙の上の赤い粘土の猫。指で描いた青い丸がふくらんで粘土になり、目を開けて手足が伸びる"></a></p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><b>ブラウザで自分の絵を動かす</b></a><br>インストール不要で、何もアップロードされません。スマホでも動くので、子どもに渡して遊べます。粘土の目、帽子、ひげを付けたり、粘土の池や浮き島、好きな言葉の横に置いたりして、映像を保存するかリンクで送れます。できたものは<a href="https://github.com/fournarin/claymation/discussions/32">ぜひ見せてください</a>。変な形でも大歓迎です。</p>

## これは何？

claymation は three.js 用の粘土キットで、コーディングエージェントに使い方を教えるスキルも入っています。場面を説明すると、エージェントが形を作り、照明を当て、1秒12ポーズで動かして、動画に書き出します。形はすべてコードで作るので、モデルのダウンロードも動画生成 AI も使いません。ループ演出、ページのメイン画像、あいさつカード、タイトル文字、小さなゲームに向いています。

```bash
npx skills add fournarin/claymation
```

Claude Code、Codex、Cursor など<a href="https://github.com/vercel-labs/skills">多くのツール</a>で使えます。Node 22.20 以降が必要で、動画の書き出しには ffmpeg も必要です。あとは頼むだけです。

> 雨がガラスを流れる窓辺で眠る粘土の猫を、6秒のループで。

エージェントは自分の静止画を確認して、おかしい所を直します。以前にスキルを入れた方は `npx skills update` で更新できます。

| | |
| --- | --- |
| <img src="gallery/breakfast.webp" width="420" alt=""> | <img src="gallery/balloon-hill.webp" width="420" alt=""> |
| <img src="gallery/pad-hop.webp" width="420" alt=""> | <img src="gallery/clay-letters.webp" width="420" alt=""> |

## エージェントなしで使う

<a href="https://fournarin.github.io/claymation/playground/">プレイグラウンド</a>で場面を編集してコマ送りするか、npm からキットを入れて使えます。

```bash
npm install claymation three@0.162.0
npx claymation bunny.js --mp4      # --webp, --gif, --still 0.5 --size 4k, --glb
```

サンプルコード全体は<a href="README.md#without-an-agent">英語版</a>にあります。Web ページ、React、Vue、Svelte での使い方は <a href="docs/library.md">docs/library.md</a>（英語）をご覧ください。

## できないこと

エージェントはブラウザも画面もない環境で映像を作ります。どのマシンでもそれができる最後の版が three.js 0.162 です。自分のページではより新しい版も使えます。粘土はその場で形作るため、細かい場面は最初のコマが出るまで数秒かかることがあります。手や人の顔はうまく作るのが難しいです。

## 参加する

場面、ゲーム、キットの新しい仕掛けなど、何でもどうぞ。事前の相談はいりません。pull request を送ってください。マージされると、あなたも粘土のキャラクターになって集合写真に入ります。小さなことから始めたい方は <a href="https://github.com/fournarin/claymation/labels/good%20first%20issue">good first issue</a> へ。手順は <a href="CONTRIBUTING.md">CONTRIBUTING.md</a>（英語）にあります。質問は<a href="https://github.com/fournarin/claymation/discussions">こちら</a>へ。

<p align="center"><img src="gallery/people/everyone.webp" width="830" alt=""></p>

最新の内容は<a href="README.md">英語版 README</a> です。不自然な訳があれば直してください。<a href="LICENSE">MIT ライセンス</a>。
