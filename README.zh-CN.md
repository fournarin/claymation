<h1 align="center"><a href="https://fournarin.github.io/claymation/"><img src="gallery/title.webp" width="640" alt="claymation"></a></h1>

<p align="center"><a href="README.md">English</a> · <b>简体中文</b> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a></p>

<p align="center"><b>给 three.js 和你的编程助手用的黏土工具包。</b><br>画个东西，它就活过来。描述一个场景，它就变成一部短片。</p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="gallery/draw.webp" width="960" alt="纸上的红色黏土猫，手指画出的蓝色圆圈鼓成黏土，睁开眼睛，长出手脚"></a></p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><b>在浏览器里自己画一个</b></a><br>不用安装，不上传任何东西，手机上也能玩，可以直接递给孩子。给它贴上黏土眼睛、帽子或胡子，放进黏土池塘、浮空小岛或你写的字旁边，然后把影片存下来，或者用链接发给别人。做出来的东西欢迎<a href="https://github.com/fournarin/claymation/discussions/32">发给我们看看</a>，丑的也欢迎。</p>

## 这是什么

claymation 是一个给 three.js 用的黏土工具包，附带一个教编程助手使用它的技能（skill）。你描述一个场景，助手负责捏形、打光、按每秒十二个姿势做动画，并渲染成视频。所有形状都由代码生成，不下载模型，也不用 AI 生成视频。适合循环开场动画、网页头图、祝福卡、标题字和小游戏。

```bash
npx skills add fournarin/claymation
```

支持 Claude Code、Codex、Cursor 和<a href="https://github.com/vercel-labs/skills">许多其他工具</a>。需要 Node 22.20 或更新版本，导出视频需要 ffmpeg。装好后直接提要求，例如：

> 一只黏土猫在窗台上睡觉，雨水顺着玻璃流下，做成 6 秒循环。

助手会查看自己渲染出的静帧，发现问题就改。装过这个技能的话，运行 `npx skills update` 更新。

| | |
| --- | --- |
| <img src="gallery/breakfast.webp" width="420" alt=""> | <img src="gallery/balloon-hill.webp" width="420" alt=""> |
| <img src="gallery/pad-hop.webp" width="420" alt=""> | <img src="gallery/clay-letters.webp" width="420" alt=""> |

## 不用编程助手

可以在<a href="https://fournarin.github.io/claymation/playground/">在线试验场</a>里修改场景、逐帧查看，也可以从 npm 安装工具包：

```bash
npm install claymation three@0.162.0
npx claymation bunny.js --mp4      # --webp, --gif, --still 0.5 --size 4k, --glb
```

完整的示例代码见<a href="README.md#without-an-agent">英文版</a>。在网页、React、Vue、Svelte 里使用，见 <a href="docs/library.md">docs/library.md</a>（英文）。

## 局限

助手是在没有浏览器和屏幕的环境里制作影片的，three.js 0.162 是最后一个能在任何机器上做到这点的版本；在你自己的网页里可以用更新的版本。黏土是现场捏出来的，复杂场景出第一帧可能要等几秒。手和人脸很难做好。

## 一起来做

场景、游戏、工具包的新花样，想做什么都可以，不用先问，直接提 pull request。合并后，你也会以黏土小人的形象出现在合照里。想从小处开始，可以看 <a href="https://github.com/fournarin/claymation/labels/good%20first%20issue">good first issue</a>，做法见 <a href="CONTRIBUTING.md">CONTRIBUTING.md</a>（英文）。有问题<a href="https://github.com/fournarin/claymation/discussions">在这里问</a>。

<p align="center"><img src="gallery/people/everyone.webp" width="830" alt=""></p>

内容以<a href="README.md">英文版 README</a> 为准，发现翻译不自然的地方欢迎修改。<a href="LICENSE">MIT 许可证</a>。
