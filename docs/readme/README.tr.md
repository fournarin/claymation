<h1 align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/title.webp" width="520" alt="claymation"></a></h1>

<p align="center"><b>three.js ve kodlama ajanın için kil.</b><br>Bir çizimin fotoğrafını çek, kilden ayağa kalksın. Bir sahne anlat, film olsun.</p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/paper.webp" width="960" alt="Kâğıt üzerinde dört gerçek çizim, her birinin yanında kilden hâli: yüzen bir adada kocaman dişli mavi bir canavar, bir gölet üzerinden sekerek geçen kahverengi bir kedi, hello yazısının önünde el sallayan yeşil bir yaratık ve karalanmış bir ağacın yanında tek kalın kil levha hâlinde bir kız"></a></p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><b>Tarayıcıda kendininkini çiz</b></a><br>Kurulacak bir şey yok, hiçbir şey yüklenmiyor ve telefonda da çalışıyor; yani bir çocuğun eline verebilirsin. Yaratığına kilden gözler, bir şapka ya da bıyık tak, onu kilden bir gölete, yüzen bir adaya ya da kendi sözlerinin yanına koy, filmi sakla ya da bağlantı olarak gönder. Sonra <a href="https://github.com/fournarin/claymation/discussions/32">ne çıktığını bize göster</a>, çirkin olanları da.</p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.th.md">ไทย</a> · <b>Türkçe</b></p>

## Kâğıttaki çizim canlanıyor

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/draw.webp" width="960" alt="Kırmızı bir kil kedi kâğıdın üstünde duruyor. Bir parmak yanına mavi bir daire çiziyor; daire kile dönüşüp kabarıyor, gözlerini açıyor, sonra içinden iki bacak ve iki kol çekiliyor"></a></p>

Kâğıt üzerindeki bir çizimin fotoğrafını çek; kendi renkleri ve kendi çizgileriyle kilden bir figür olarak ayağa kalkar. Fotoğraf tarayıcında okunur, hiçbir yere gönderilmez ve hiçbir yapay zekâ ona bakmaz: kâğıdı, mürekkebi ve gözleri bulan <a href="../../site/draw/cutout.js">birkaç yüz satırlık JavaScript</a>tir. Denediğimiz, daha önce hiç görmediği son 100 çizimden yaklaşık 80'i iyi çıktı. Çok soluk pastel boya, gri dolgu ve tek sayfada çok sayıda küçük şey hâlâ sorun çıkarıyor; iyi ışık ve tam tepeden çekilmiş bir fotoğraf yardımcı olur. Ardından çizimle başlayan bir film saklayabilirsin. <a href="https://fournarin.github.io/claymation/">Buzdolabındaki bir çizimle dene</a> ya da sayfadaki dört çizimden biriyle.

Üstteki çizimler Meta'nın <a href="https://github.com/facebookresearch/AnimatedDrawings#amateur-drawings-dataset">Amateur Drawings Dataset</a>'inden (MIT). Sınıfta ya da evde çocuklarla kullanmak için <a href="../classroom.md">tek sayfalık bir etkinlik</a> var (İngilizce).

## Ne olduğu

claymation, three.js için bir kil seti ve kodlama ajanına bu seti nasıl kullanacağını gösteren bir beceri (skill). Bir sahne anlat; ajan onu yoğurur, ışıklandırır, saniyede on iki pozla canlandırır ve videoyu işler. Her şekil kodda doğar: indirilmiş model yok, video yapay zekâsı yok. Lansman döngüleri, web sitesi giriş görselleri, tebrik kartları, başlık harfleri ve küçük oyunlar için uygun.

```bash
npx skills add fournarin/claymation
```

Claude Code, Codex, Cursor ve <a href="https://github.com/vercel-labs/skills">daha pek çoğunda</a> çalışır. Node 24 ya da üstü, video için de ffmpeg gerekir. Sonra bir şey iste:

> Cam kenarında uyuyan kilden bir kedi, camdan yağmur süzülürken, 6 saniyelik döngü olarak.

Ajan kendi işinden alınmış kareleri inceler ve yanlış olanı düzeltir. Sahne koddur; adını verdiğin parça değişir, gerisi olduğu gibi kalır. Beceriyi bir süre önce kurduysan `npx skills update` en yenisini getirir.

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

## Ajansız

<a href="https://fournarin.github.io/claymation/playground/">Oyun alanında</a> bir sahneyi düzenleyip kare kare ilerle ya da seti npm'den kullan:

```bash
npm install claymation three@0.162.0
npx claymation bunny.js --mp4      # --webp, --gif, --still 0.5 --size 4k, --glb
```

Tam örnek <a href="../../README.md#without-an-agent">İngilizce sürümde</a>. Web sayfaları, React, Vue ve Svelte için <a href="../library.md">docs/library.md</a> dosyasına bak (İngilizce).

## Sınırlar

Ajanın filmlerini tarayıcısız ve ekransız çeker; three.js 0.162, bunu her makinede yapabilen son sürüm. Kendi sayfanda daha yeni sürümler de çalışır. Kil yerinde yoğrulur, bu yüzden ayrıntılı bir sahnenin ilk karesi birkaç saniye alabilir. Eller ve insan yüzleri iyi çıkarması zor şeyler.

## Gel, yardım et

Bir sahne, bir oyun, set için yeni bir numara: başla, önceden sormana gerek yok, bir pull request yeter. Birleştiğinde sen de fotoğrafa girersin, kilden bir figür olarak. Küçük bir şeyle başlamak istersen <a href="https://github.com/fournarin/claymation/labels/good%20first%20issue">good first issue</a> etiketine bak ve <a href="../../CONTRIBUTING.md">CONTRIBUTING.md</a> dosyasını oku (İngilizce). Soruların için <a href="https://github.com/fournarin/claymation/discussions">buradan sor</a>.

<p align="center"><img src="../../gallery/people/everyone.webp" width="830" alt=""></p>

## Destekle

claymation ücretsiz ve açık kaynak. Seni gülümsettiyse bir yıldız başkalarının da bulmasına yardım eder. İşine yarıyorsa <a href="https://github.com/sponsors/fournarin">GitHub Sponsors</a> üzerinden her ay ya da 1 dolardan başlayarak bir kerelik destek olabilirsin.

İngilizce <a href="../../README.md">README</a> esas kaynaktır. Kulağa tuhaf gelen bir şey varsa düzelt. <a href="../../LICENSE">MIT lisansı</a>.
