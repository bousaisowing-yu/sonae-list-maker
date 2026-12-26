// src/icon.png（正方形の絵）から、ホーム画面のアイコンを全部の大きさで作る。使い方：node tools/icon.cjs  （Playwright が必要）
const fs = require("fs"), path = require("path"), { execSync } = require("child_process");
let pw; try { pw = require("playwright"); } catch (e) { pw = require(execSync("npm root -g").toString().trim() + "/playwright"); }
const P = (...a) => path.join(__dirname, "..", ...a);
// maskable は、スマホが丸などに切り抜く。余白をとった絵（src/icon-maskable.png）があれば使い、なければ icon.png を小さくして置く
const MASK = fs.existsSync(P("src/icon-maskable.png"));
// [ファイル名, 大きさ, 絵の割合, 元の絵]
const OUT = [["icon-192.png", 192, 1], ["icon-512.png", 512, 1], ["icon-512-maskable.png", 512, MASK ? 1 : 0.76, MASK ? "icon-maskable.png" : "icon.png"], ["apple-touch-icon.png", 180, 1]];
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage();
  for (const [name, size, rate, from = "icon.png"] of OUT) {
    const src = "data:image/png;base64," + fs.readFileSync(P("src", from)).toString("base64");
    const url = await p.evaluate(async ([src, size, rate]) => {
      const im = new Image(); im.src = src; await im.decode();
      if (im.width !== im.height) throw new Error(`絵が正方形ではありません（${im.width}×${im.height}）`);
      const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = c.height = size;
      x.fillStyle = "#fff"; x.fillRect(0, 0, size, size);
      x.drawImage(im, 0, 0, 1, 1, 0, 0, size, size);              // 余白は、絵の左上のすみと同じ色にする
      x.imageSmoothingQuality = "high"; const w = size * rate, o = (size - w) / 2; x.drawImage(im, o, o, w, w);
      return c.toDataURL("image/png");
    }, [src, size, rate]);
    fs.writeFileSync(P("public/icon", name), Buffer.from(url.split(",")[1], "base64"));
  }
  await b.close(); console.log("できました：public/icon/（" + OUT.length + "個）");
})().catch(e => { console.error(e.message); process.exit(1); });
