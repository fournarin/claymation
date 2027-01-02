<h1 align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/title.webp" width="520" alt="claymation"></a></h1>

<p align="center"><b>一款为 three.js 和你的编程助手准备的黏土工具包。</b><br>画个小东西，它就活过来。说个场景，它就变成一部小短片。</p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/paper.webp" width="960" alt="四幅真实的纸上画，每一幅旁边是它变成的黏土"></a></p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><b>来浏览器里画一个吧</b></a><br>这个页面在你的浏览器里运行：不用注册账号，不上传任何东西，也没有用 AI 来生成视频。不用安装，手机上也能玩，可以直接递给孩子。它会睁开眼睛，你可以戳戳它、拉出手脚，再给它戴顶帽子，或者贴撮小胡子，然后让它去黏土池塘里、浮空小岛上玩，或者待在你写的字旁边。玩完把影片存下来，或者用链接发给别人。做出来的东西欢迎<a href="https://github.com/fournarin/claymation/discussions/32">发给我们看看</a>，丑丑的也欢迎！</p>

<p align="center"><a href="../../README.md">English</a> · <b>简体中文</b> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.th.md">ไทย</a> · <a href="README.tr.md">Türkçe</a></p>

## 纸上的画，活过来啦

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/draw.webp" width="960" alt="纸上的红色黏土猫，手指画出的蓝色圆圈鼓成黏土，睁开眼睛，长出手脚"></a></p>

给纸上的画拍张小照片，它就会带着自己的颜色和线条，变成黏土站起来！照片只会在你的浏览器里读取，不会传到任何地方，也不会有 AI 来看它——靠的是几百行 JavaScript，自己找出纸、墨线和眼睛。我们最近试了 100 张从没见过的画，大约 80 张效果不错；颜色很浅的蜡笔、灰色填充，还有一张纸上画很多小东西，还是容易出错，光线好一点、从正上方拍会更有帮助。玩好了，还能把从这幅画开始的影片保存下来。<a href="https://fournarin.github.io/claymation/">拿一张贴在冰箱上的画试试看</a>，或者用页面上的四张示例。

图中的画来自 <a href="https://github.com/facebookresearch/AnimatedDrawings#amateur-drawings-dataset">Amateur Drawings Dataset</a>（Meta，MIT）。

## 这是什么

claymation 是一款面向 three.js 的黏土工具包，还附带一个技能（skill），教你的编程助手怎么捏黏土。你只要说出一个场景，助手就会负责捏形、打光，每秒摆出十二个姿势做成动画，最后渲染成视频。所有形状都是用代码捏出来的，不下载模型，也不用 AI 生成视频。场景本身也是代码，所以想改哪里就改哪里：改一个地方，只会改动那一处，其余部分都保持原样。很适合做循环播放的开场小动画、网页头图、祝福卡、标题字和小游戏。

```bash
npx skills add fournarin/claymation
```

支持 Claude Code、Codex、Cursor 和<a href="https://github.com/vercel-labs/skills">许多其他工具</a>。需要 Node 22.20 或更新版本，导出视频需要 ffmpeg。装好后直接提要求，例如：

> 一只黏土小猫在窗台上打盹，雨水顺着玻璃往下流，做成 6 秒的小循环。

你的小助手会回头看看自己渲染出的静帧，发现哪里不对就改一改。在我们的测试里，一个全新的场景要花 3 到 21 分钟，所有测试记录都公开，连失败的也不例外。展示出来的影片，我们都手工打磨过很多轮；只靠一句话生成的影片，作品页里也标了各自花了多久。如果这个技能是之前安装的，运行 `npx skills update` 就能把它更新到最新版本。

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

## 不用编程助手，自己动手玩

可以到<a href="https://fournarin.github.io/claymation/playground/">在线试验场</a>里改改场景、逐帧看看，也可以从 npm 安装工具包：

```bash
npm install claymation three@0.162.0
npx claymation bunny.js --mp4      # --webp, --gif, --still 0.5 --size 4k, --glb
```

完整的示例代码见<a href="../../README.md#without-an-agent">英文版</a>。想把它放进自己的网页，或者放进 React、Vue、Svelte 项目里，请看 <a href="../library.md">docs/library.md</a>（英文）；黏土字和标志、画和贴纸，以及导出，也都在里面讲到了。

`--watch` 要和 `--still` 一起用，例如 `npx claymation bunny.js --still 0.5 --watch`，每次保存文件都会重新渲染静帧；`--glb` 可以导出给 Blender 使用。如果 npm 12 报错“Could not locate the bindings file”，通常是 `gl` 还没构建：先运行 `npm install-scripts approve gl`，再运行 `npm rebuild gl` 就行。

在网页里，同一套场景文件可以直接实时运行。拿英文版的气球小岛示例来说，连同 three.js 一起大约下载 240 KB。`clear` 会去掉纸张背景，让小岛浮在你选的任何颜色上；画布保持自己的尺寸，只在屏幕上可见时播放，也会照顾开启“减少动态效果”的读者，让画面保持静止。

## 黏土感是怎么来的？

先捏出光滑的形状，再压出疙瘩、拇指坑和融在一起的接缝；然后加上带指纹的蜡质表面、纸背景上的暖灯和微距镜头，让它看起来只有巴掌高。姿势每秒变化十二次，表面每次也会轻轻动一下，好像刚被人碰过一样。

## 为什么不用 AI 视频模型？

| | claymation | AI 视频模型 |
| --- | --- | --- |
| 想改一处 | 改一行代码，其余保持原样。 | 得重新写提示词。 |
| 循环 | 第一个和最后一个姿势相同。 | 常常会跳一下。 |
| 放进网页 | 实时运行，还能互动。 | 是一个视频文件。 |

不过，如果要表现人群、真实人脸，或者镜头飞过城市的画面，AI 视频模型还是更合适；claymation 更适合小布景、少数几个角色，而且镜头离得近一点。

## 一个小小的局限

编程助手是在没有浏览器、也没有屏幕的环境里悄悄做影片的，three.js 0.162 是最后一个能在任何机器上都做到这一点的版本。在你自己的网页里，可以用更新的版本，我们上次查看时，最高可以用到 0.188；不过用命令行的话，还是需要 three.js 0.162。黏土是现捏的，复杂一点的场景，第一帧可能要等上几秒。小手和人脸还是很难捏得好看。

## 一起来做点好玩的吧~

不管是新场景、小游戏，还是工具包的新玩法，哪怕是我们怎么都想不到的点子，想到什么都可以试试！不用非得列在清单上，也不用先问，直接提 pull request 就好。等合并之后，合照里也会多一个属于你的黏土小人，身上还会带着你做的东西。那个灰色小团，正替你留着位置呢！还没想好？可以先从 <a href="https://github.com/fournarin/claymation/labels/good%20first%20issue">good first issue</a> 里挑个小任务，或者来帮忙做 v2.0 的 9:16 竖版短片。有些贡献完全不用安装，比如翻译；具体做法见 <a href="../../CONTRIBUTING.md">CONTRIBUTING.md</a>（英文）。有拿不准的地方，或者想聊聊你的点子，随时<a href="https://github.com/fournarin/claymation/discussions">在这里问</a>一声。

<p align="center"><img src="../../gallery/people/everyone.webp" width="830" alt=""></p>

## 如果你喜欢这个项目，欢迎支持一下噢~

claymation 免费又开源。如果它让你笑了一下，点一颗星就能让更多人发现它；如果它对你有用，可以在 <a href="https://github.com/sponsors/fournarin">GitHub Sponsors</a> 上按月或一次性赞助，1 美元起。

内容以<a href="../../README.md">英文版 README</a> 为准；发现翻译得不自然，欢迎直接来改。项目采用<a href="../../LICENSE">MIT 许可证</a>。
