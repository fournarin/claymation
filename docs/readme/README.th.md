<h1 align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/title.webp" width="520" alt="claymation"></a></h1>

<p align="center"><b>ชุดดินปั้นสำหรับ three.js และ coding agent ของคุณ</b><br>วาดอะไรสักอย่าง แล้วมันจะมีชีวิต เล่าฉากที่คิดไว้ แล้วมันจะกลายเป็นหนัง</p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/paper.webp" width="960" alt="ภาพวาดจริงสี่ภาพบนกระดาษ แต่ละภาพอยู่ข้างดินปั้นที่มันกลายเป็น"></a></p>

<p align="center"><a href="https://fournarin.github.io/claymation/"><b>วาดของคุณเองในเบราว์เซอร์</b></a><br>ไม่ต้องติดตั้ง ไม่มีอะไรถูกอัปโหลด และเล่นบนมือถือได้ ส่งให้เด็กๆ ลองเล่นได้เลย ติดตา หมวก หรือหนวดดินปั้น พาตัวละครไปอยู่ในบึง บนเกาะลอยฟ้า หรือข้างคำที่คุณเขียน แล้วเก็บเป็นหนังหรือส่งเป็นลิงก์ ได้อะไรออกมาก็<a href="https://github.com/fournarin/claymation/discussions/32">เอามาอวดกัน</a> ตัวที่เบี้ยวๆ ก็อยากเห็น</p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.pt-BR.md">Português</a> · <b>ไทย</b> · <a href="README.tr.md">Türkçe</a></p>

## ปลุกภาพวาดบนกระดาษให้มีชีวิต

<p align="center"><a href="https://fournarin.github.io/claymation/"><img src="../../gallery/draw.webp" width="960" alt="แมวดินปั้นสีแดงยืนอยู่บนกระดาษ นิ้ววาดวงกลมสีฟ้าข้างๆ แล้ววงกลมก็พองเป็นดินปั้น ลืมตา และมีแขนขางอกออกมา"></a></p>

ถ่ายรูปภาพวาดบนกระดาษ แล้วมันจะลุกขึ้นมาเป็นดินปั้น ด้วยสีและลายเส้นของมันเอง รูปถูกอ่านในเบราว์เซอร์ของคุณและไม่ถูกส่งไปไหน ไม่มี AI ดูรูป จากนั้นบันทึกเป็นหนังที่เริ่มจากภาพวาดได้ <a href="https://fournarin.github.io/claymation/">ลองกับภาพที่ติดตู้เย็นของคุณ</a> หรือกับภาพตัวอย่างสี่ภาพในหน้าเว็บ

ภาพวาดมาจาก <a href="https://github.com/facebookresearch/AnimatedDrawings#amateur-drawings-dataset">Amateur Drawings Dataset</a> (Meta, MIT)

## นี่คืออะไร

claymation คือชุดดินปั้นสำหรับ three.js พร้อมสกิลที่สอน coding agent ให้ใช้เป็น คุณเล่าฉากที่อยากได้ แล้ว agent จะปั้น จัดไฟ ขยับทีละท่า 12 ท่าต่อวินาที และเรนเดอร์ออกมาเป็นหนัง ทุกชิ้นปั้นด้วยโค้ด ไม่ต้องโหลดโมเดล และไม่ได้ใช้ AI สร้างวิดีโอ เหมาะกับคลิปวนลูป ภาพเปิดหน้าเว็บ การ์ดอวยพร ตัวหนังสือไตเติล และเกมเล็กๆ

```bash
npx skills add fournarin/claymation
```

ใช้ได้กับ Claude Code, Codex, Cursor และ<a href="https://github.com/vercel-labs/skills">เครื่องมืออื่นอีกมาก</a> ต้องมี Node 24 ขึ้นไป และต้องมี ffmpeg ถ้าจะทำวิดีโอ จากนั้นก็ขอได้เลย

> แมวดินปั้นนอนหลับริมหน้าต่าง ข้างนอกฝนไหลลงกระจก วนลูป 6 วินาที

agent จะดูภาพนิ่งของตัวเองแล้วแก้จุดที่ดูไม่ดี ถ้าเคยติดตั้งสกิลไว้แล้ว อัปเดตได้ด้วย `npx skills update`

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

## ใช้แบบไม่ต้องมี agent

แก้ฉากและเลื่อนดูทีละเฟรมได้ใน <a href="https://fournarin.github.io/claymation/playground/">playground</a> หรือติดตั้งจาก npm

```bash
npm install claymation three@0.162.0
npx claymation bunny.js --mp4      # --webp, --gif, --still 0.5 --size 4k, --glb
```

โค้ดตัวอย่างแบบเต็มอยู่ใน<a href="../../README.md#without-an-agent">ฉบับภาษาอังกฤษ</a> ส่วนวิธีใช้กับหน้าเว็บ, React, Vue และ Svelte อยู่ใน <a href="../library.md">docs/library.md</a> (ภาษาอังกฤษ)

## สิ่งที่ยังทำไม่ได้

agent ทำหนังได้โดยไม่ต้องมีเบราว์เซอร์หรือหน้าจอ และ three.js 0.162 เป็นรุ่นสุดท้ายที่ทำแบบนั้นได้ทุกเครื่อง แต่ในหน้าเว็บของคุณเองใช้รุ่นใหม่กว่าได้ ดินถูกปั้นสดตอนเปิด ฉากที่ละเอียดจึงอาจใช้เวลาหลายวินาทีกว่าจะเห็นเฟรมแรก ส่วนมือและใบหน้าคนยังปั้นให้ดูดีได้ยาก

## มาช่วยกัน

จะเป็นฉาก เกม หรือลูกเล่นใหม่ก็ได้ ไม่ต้องถามก่อน ส่ง pull request มาได้เลย เมื่อ merge แล้ว คุณจะได้เป็นตัวละครดินปั้นในรูปหมู่ด้วย ถ้าอยากเริ่มจากเรื่องเล็กๆ ดูที่ <a href="https://github.com/fournarin/claymation/labels/good%20first%20issue">good first issue</a> วิธีทำอยู่ใน <a href="../../CONTRIBUTING.md">CONTRIBUTING.md</a> (ภาษาอังกฤษ) มีคำถามก็<a href="https://github.com/fournarin/claymation/discussions">ถามได้ที่นี่</a>

<p align="center"><img src="../../gallery/people/everyone.webp" width="830" alt=""></p>

## สนับสนุน

claymation ใช้ฟรีและเปิดโค้ดทั้งหมด ถ้าชอบ กดดาวให้สักดวง คนอื่นจะได้หาเจอง่ายขึ้น ถ้ามันมีประโยชน์กับคุณ สนับสนุนได้ที่ <a href="https://github.com/sponsors/fournarin">GitHub Sponsors</a> แบบรายเดือนหรือครั้งเดียว เริ่มต้น 1 ดอลลาร์

ข้อมูลล่าสุดอยู่ใน <a href="../../README.md">README ภาษาอังกฤษ</a> เจอคำแปลที่อ่านแล้วแปลกๆ ช่วยแก้ได้เลย ใช้<a href="../../LICENSE">สัญญาอนุญาต MIT</a>
