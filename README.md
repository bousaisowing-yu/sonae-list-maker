# わが家の備えリストメーカー

家族構成や住まいに合わせて、その家庭に必要な「備えるコト」と「備えるモノ」の一覧を作り、PDFで印刷できるアプリです。
作っているのは、特定非営利活動法人 防災Sowing です。

## 決まり

中身を直す時は、いつもこの決まりを守ります。

**内容**
- 命に関わる内容は、代表（現役消防士）が確認する。
- 見直しは、1項目ずつ。直した見本を見せて、確認をもらってから、次に進む。
- 確認が終わるまで、公開しない。
- 全国の人が使う。特定の地域だけの内容を、画面に出さない。
- 確かめていないことを「安全」「危険なし」と書かない。

**言葉**
- 名前は「わが家の備えリストメーカー」。「ドック」は使わない。
- 「最低限」は使わない（「まず備える」と書く）。
- ★は、「この家族に必要になりそうな物・コト」の印。
- 相談先は「防災Sowingの公式LINE」と書く。友だち追加の案内は、ホームの1か所だけに小さく出す。迷った時の短い案内からは、文をコピーしたあとに開ける。
- 短く、やさしい言葉で書く。文を「…」で切らない。

**見た目**
- とにかくシンプルに。1画面の文字とボタンは少なく、最初からたくさん出さない。
- やわらかい緑と、黄色のアクセント。
- 人や動物、手の絵を、プログラムで描かない。防災Sowingの絵か、専門の人の絵を使う。

**入力した内容**
- 使う人の端末の中だけに保存する。アプリが自分で外に送る仕組みを入れない。「家族に送る」は、使う人がLINEなどを選んで送る（`src/page.html` の Content-Security-Policy でも止めている）。
- 使う人が「ファイルに残す」で残したファイルや、名前・住所・持病などの入った画面の写真を、ここに置かない。
- `src/js` の `KEY`（保存する場所の名前）を変えない。変えると、使っている人の入力が消えて見える。

## どこに何があるか

| 場所 | 中身 |
|---|---|
| `src/js/` | アプリの中身。番号の順に、1つにつながる |
| `src/css/` | 見た目 |
| `src/img/` | 絵。文の中では `{{img:場所/名前}}` と書く |
| `src/icon.png`、`src/icon-maskable.png` | ホーム画面のアイコンの元の絵（2つ目は、丸く切り抜くスマホ用に、まわりに余白をとった絵） |
| `src/page.html` | 全体の枠。最初に読むのはこれとアニメーションだけで、アプリの本体（`dist/app.js`）は裏で読む。ここを重くすると、開いた時の白い画面が長くなる |
| `src/splash.html` | 開いた時のアニメーション（絵は `src/img/splash/`。ロゴから切り出した物） |
| `public/` | 書体、PDFの部品、ホーム画面のアイコン、電波がない時の仕組み |
| `public/ogp.jpg` | LINEなどでリンクを送った時に出る絵（1200×630）。変える時は、ファイルの名前も変えて、`src/page.html` の og:image も直す（同じ名前だと、前の絵が出続けることがある） |
| `tools/build.mjs` | 配るための1つのページにまとめる |
| `test/check.cjs` | 動くかを確かめる |
| `dist/otameshi/`（公開すると `…/sonae-list-maker/otameshi/`） | お試し版。いつも、初めて開いた人の画面から始まる。入力は保存しないし、本物の入力にも触らない。`tools/build.mjs` が、同じアプリから作る |

よく直す所

| 直したいもの | ファイル |
|---|---|
| 備えるモノの項目 | `src/js/02-content-basic-and-mono.js` |
| 最初から一覧に出すモノ | `src/js/02-content-basic-and-mono.js` の `FIRST` と `FIRST_IF`（置き場所ごと。ここにない物は、まとまりごとの「＋ 追加」に入る） |
| 家族で決めておくこと（災害ごとの質問） | `src/js/15b-kimeru.js` |
| 備えるコトの項目 | `src/js/10-content-koto.js`（部屋と建物は `09-content-rooms-and-house.js`） |
| 下線の言葉（押すと説明が出る） | `src/js/04d-explain.js`、`src/css/11-explain.css`。使い方は `ex("言葉", "説明")`。画面の文を増やさず、説明はここに入れる |
| 備えるコト・備えるモノを開くたびに出る案内（名前を押すと説明。一覧の名前に下線は付けない） | `src/js/16f-name-tip.js` |
| 備えるコト・備えるモノのボタンの使い方を最初に教える「チュートリアル」（`TOUR`）と、わが家の分を本当に入れる、ホームの「ミッション」（`MISSION`） | `src/js/16l-tour.js`、`src/css/22-tour.css` |
| 最初の質問 | `src/js/05-first-questions.js`（大きさは `src/css/10-questions-small.css`） |
| 折り返し（言葉の途中で行を変えない） | `src/js/04c-line-break.js` |
| 一番最初の画面 | `src/js/05c-first-page.js` と `src/css/16-first-page.css`（絵は `src/img/first/`） |
| 「使い方」から見る3画面の説明 | `src/js/05b-intro.js` |
| ホーム画面に追加する案内 | `src/js/04b-add-to-home.js` |
| 自動保存の知らせと、ファイルに残す・ファイルから戻す | `src/js/05-first-questions.js` の `saveBar` と `fileBox`、`src/js/18-save-and-export.js` |
| 家族に送る・家族からもらう（リンクの「#」より後ろに中身を入れる。サーバーには届かない。iPhone は `k/` のページで開く。`k/` は `tools/build.mjs` が作り、アイコンに中身が残るように manifest を付けない） | `src/js/18b-family-send.js`（確かめるのは `node test/family.cjs`） |
| ホーム（公式LINEのボタンは種の枠のすぐ下）と、わが家のデータ（種の枠の「何割 入力ずみ」は `dataTenths`） | `src/js/13-home-and-data.js`、`src/css/15-home.css` |
| 「＋ 追加」を押した時の画面、期限を年・月・日で選ぶ欄、丸を押した時に1つずつ聞く登録 | `src/js/16g-add.js`、`16h-exp-date.js`、`16i-ask-one.js` |
| 備えるコト・備えるモノの画面の形（「これから備える」「備え完了」の切りかえ。どちらも1行ずつにつめる、その場ではずす形）と、迷った時の短い案内 | `src/js/16-fit-list.js`（一覧の行は `15-koto-screen.js` と `16-mono-screen.js`） |
| 項目を開いた時の、重なる小さな画面（備えるコト・備えるモノ・わが家のデータで同じ。うしろの一覧は動かさない。わが家のデータの中身は `16k-data-sheet.js`、トップの短いひとことと、中の要点は `16l-data-glance.js` と `22-glance.css`） | `src/js/16c-sheet.js`、`src/css/12-sheet.css` |
| 備えた分の登録（どの物も、数・期限を1回分ずつ、何度でも入れる画面、「✓ 6L　あと21L」）。モノもコトも、名前を押すと説明、丸を押すと登録。メモは名前を押した画面で書き、名前の横に出す（`16-mono-screen.js` の memoBox） | `src/js/16a-stock.js`、`src/css/13-stock.css` |
| 備蓄の上に出す、備える日数と、水・トイレ・カロリーの必要な量。カロリーを押した時の内訳 | `src/js/16d-need.js`、`src/css/14-need.css` |
| 期限が近い物の知らせ（ホームの一番上、備蓄の日数の下、開くたびのテロップ） | `src/js/16b-expiry.js` |
| 災害の時に使う（ホームの一番下から開く。避難する所・電話番号・171）。ここだけの入力は、家族のほかの人の電話番号 `S.kin` だけ | `src/js/13c-sos.js`、`src/css/19-sos.css` |
| メニュー（一番下の4つ目）。「印刷・PDFにする」「設定」「使い方」「このアプリについて」の入口は、ここだけに置く。「アプリを人に教える」は、アプリのリンクだけを共有の画面に渡す（`tellApp`） | `src/js/13b-menu.js` |
| 設定（期限を知らせる時期、ファイルに残す・戻す、すべて消す）。設定を足す時は、ここにまとめる | `src/js/13b-menu.js` の `screenPref` |
| 使い方の文 | `src/js/17-help.js` |
| 印刷する画面（紙の名前の一覧）。押すと重なる小さな画面が出る。紙ごとの短い説明は `PRN_ABOUT` | `src/js/18-save-and-export.js` の `screenExport`、切り取りカードは `blocksCards`、`src/js/19-pdf.js` の `prnAsk`、`src/css/15-print.css` |
| PDF | `src/js/19-pdf.js` |
| 防災手帳のPDF（2ページ目は「災害の時に、まず見る」。のせる物は、消防庁や市の防災手帳の記入欄をもとにした） | `src/js/18c-book.js`、`src/css/20-book.css` |
| 備えるモノリスト・本人情報シート・現状まとめのPDF（部品と見た目は、防災手帳と同じ） | `src/js/18d-papers.js`、`src/css/21-papers.css` |

`src/js` は、全部で1つのプログラムです。ファイルをまたいで同じ名前を使っているので、番号の順番は変えません。

## 直し方

1. `src/` を直す。
2. `src/js/01-images.js` の `APP_VER` を1つ増やす。
3. `node tools/build.mjs` で、`dist/` に配る形ができる。
4. `node test/check.cjs` と `node test/family.cjs`（家族に送る・もらう）と `node test/update.cjs`（新しい版への入れかわり）と `node test/otameshi.cjs`（お試し版が、いつも最新になるか）で確かめる（Playwright が必要）。
5. 見本を見せて、確認をもらう。

`dist/` は自動でできるので、直接直しません。

ホーム画面のアイコンを変える時は、`src/icon.png`（正方形、512×512以上のPNG。角は丸くせず、端まで塗る）と `src/icon-maskable.png` を差しかえて、`node tools/icon.cjs` を動かします。必要な大きさが全部できます。`icon-maskable.png` は、消しておけば `icon.png` を小さくして代わりに使います。

## 配り方（公開）

書き込んだだけでは、公開されません。

最初の1回だけ
1. 無料の契約では、リポジトリを公開（Public）にしないと、ページを出せない。公開にすると、ここにあるファイルは全部、だれでも見られる。
2. リポジトリの Settings → Pages → Source で「GitHub Actions」を選ぶ。

毎回
1. Actions →「公開する」→「Run workflow」を押す。
2. 数分で、ページが新しくなる。使っている人には、次に開いた時に裏で届き、その次に開いた時に新しい版が出る（すぐ開けるように、端末にある版を先に出すため）。

## 使っている部品

- [html2canvas](https://github.com/niklasvh/html2canvas) 1.4.1（MIT）
- [BudouX](https://github.com/google/budoux) 0.11.0（Apache License 2.0）
- [jsPDF](https://github.com/parallax/jsPDF) 2.5.1（MIT）
- [BIZ UDPGothic](https://github.com/googlefonts/morisawa-biz-ud-gothic)（SIL Open Font License 1.1）
- [M PLUS Rounded 1c](https://github.com/google/fonts/tree/main/ofl/mplusrounded1c)（SIL Open Font License 1.1）。一番最初の画面だけで使う。使う文字だけを抜き出して「Maru」という名前で入れてあるので、この画面の文字を変えた時は、`public/font/files/maru-700.woff2` と `maru-800.woff2` を作り直し、`public/font/font.css` の文字の一覧も直す

絵とロゴは、防災Sowingのものです。
