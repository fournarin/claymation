<h1 align="center"><a href="https://fournarin.github.io/claymation/"><img src="gallery/title.webp" width="640" alt="claymation"></a></h1>

<p align="center"><a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <b>한국어</b> · <a href="README.es.md">Español</a></p>

<p align="center"><b>three.js와 코딩 에이전트를 위한 클레이 키트.</b><br>그림을 그리면 살아 움직이고, 장면을 설명하면 영상이 됩니다.</p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="gallery/draw.webp" width="960" alt="종이 위의 빨간 점토 고양이. 손가락으로 그린 파란 동그라미가 점토로 부풀어 눈을 뜨고 팔다리가 돋아난다"></a></p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><b>브라우저에서 직접 그려 보기</b></a><br>설치할 것도 업로드되는 것도 없고, 휴대폰에서도 돌아가니 아이에게 건네주세요. 점토 눈, 모자, 콧수염을 붙이고, 점토 연못이나 떠 있는 섬, 직접 쓴 글자 옆에 놓은 뒤 영상을 저장하거나 링크로 보낼 수 있어요. 만든 결과는 <a href="https://github.com/fournarin/claymation/discussions/32">꼭 보여 주세요</a>. 못생긴 것도 좋아요.</p>

## 무엇인가요

claymation은 three.js용 클레이 키트이고, 코딩 에이전트에게 사용법을 가르치는 스킬이 함께 들어 있습니다. 장면을 설명하면 에이전트가 모양을 빚고, 조명을 비추고, 초당 열두 동작으로 움직인 뒤 영상으로 렌더링합니다. 모든 모양은 코드로 만들며, 모델을 내려받거나 영상 AI를 쓰지 않습니다. 반복 영상, 웹페이지 대표 이미지, 인사 카드, 제목 글자, 작은 게임에 잘 맞습니다.

```bash
npx skills add fournarin/claymation
```

Claude Code, Codex, Cursor를 비롯한 <a href="https://github.com/vercel-labs/skills">여러 도구</a>에서 동작합니다. Node 22.20 이상이 필요하고, 영상에는 ffmpeg가 필요합니다. 그다음 이렇게 부탁해 보세요.

> 창턱에서 잠든 점토 고양이, 유리창에 빗물이 흐르는 6초 반복 영상.

에이전트는 자기가 만든 정지 화면을 살펴보고 어색한 부분을 고칩니다. 예전에 스킬을 설치했다면 `npx skills update`로 업데이트하세요.

| | |
| --- | --- |
| <img src="gallery/breakfast.webp" width="420" alt=""> | <img src="gallery/balloon-hill.webp" width="420" alt=""> |
| <img src="gallery/pad-hop.webp" width="420" alt=""> | <img src="gallery/clay-letters.webp" width="420" alt=""> |

## 에이전트 없이 쓰기

<a href="https://fournarin.github.io/claymation/playground/">플레이그라운드</a>에서 장면을 고치고 한 프레임씩 넘겨 보거나, npm에서 키트를 설치해 쓸 수 있습니다.

```bash
npm install claymation three@0.162.0
npx claymation bunny.js --mp4      # --webp, --gif, --still 0.5 --size 4k, --glb
```

전체 예제 코드는 <a href="README.md#without-an-agent">영어판</a>에 있습니다. 웹페이지, React, Vue, Svelte에서 쓰는 방법은 <a href="docs/library.md">docs/library.md</a>(영어)를 보세요.

## 한계

에이전트는 브라우저도 화면도 없는 환경에서 영상을 만듭니다. 어떤 기기에서든 그렇게 할 수 있는 마지막 버전이 three.js 0.162입니다. 직접 만드는 웹페이지에서는 더 새 버전도 됩니다. 점토는 그 자리에서 빚기 때문에 복잡한 장면은 첫 화면이 나오기까지 몇 초 걸릴 수 있습니다. 손과 사람 얼굴은 잘 만들기 어렵습니다.

## 함께해요

장면, 게임, 키트의 새 기능, 무엇이든 좋아요. 먼저 물어볼 필요 없이 pull request를 보내 주세요. 병합되면 당신도 점토 캐릭터가 되어 단체 사진에 들어갑니다. 작은 것부터 시작하려면 <a href="https://github.com/fournarin/claymation/labels/good%20first%20issue">good first issue</a>를 고르고 <a href="CONTRIBUTING.md">CONTRIBUTING.md</a>(영어)를 읽어 보세요. 궁금한 점은 <a href="https://github.com/fournarin/claymation/discussions">여기에 물어보세요</a>.

<p align="center"><img src="gallery/people/everyone.webp" width="830" alt=""></p>

기준이 되는 문서는 <a href="README.md">영어 README</a>입니다. 어색한 번역이 있으면 고쳐 주세요. <a href="LICENSE">MIT 라이선스</a>.
