/* ===== 家族で決めておくこと（災害ごとに、1画面に1つずつ聞く） =====
   書いた物は、前からある場所があれば、そこに入れる（集合場所＝meet.quake、171の番号＝msgTel、逃げる所＝evac.場所.災害、職場から帰る道＝todo.w-route）。ない物は S.km。
   前の項目に書いた内容（old）は、消さずに、同じ話の画面と、防災手帳に出す。
   質問の文の出どころは、17-help.js の「参考にした資料」 */
const KM_HZ = {ts:"tsunami", fl:"flood", ls:"landslide", st:"storm", ns:"naisui", fi:"fire"};
const KM_N = {e:"地震", r:"大雨", ts:"津波", fl:"洪水", ls:"土砂災害", st:"高潮", ns:"内水氾濫", fi:"大きな火事"};
let KM = null; /* 開いている画面。{v:"top"｜"list"｜"q", d:災害, q:質問, s:画面, ed:決めたことから直している時} */
const kmV = p => String(getPath(p) || "").trim();
const kmHas = p => !!kmV(p);
const kmLand = k => landOf("home")[k];
const kmTsPl = () => S.places.filter(p => kmLand("tsunami") === "yes" ? landOf(p.id).tsunami !== "no" : landOf(p.id).tsunami === "yes");
/* 出す災害。地震と大雨はどの家にも。ほかは、ハザードマップで「あり」にした物だけ（津波は、職場や学校が「あり」の時も） */
const kmDs = () => ["e", "r"].concat(Object.keys(KM_HZ).filter(d => d === "ts" ? hazYes("tsunami") : kmLand(KM_HZ[d]) === "yes"));
/* 自宅に危険があるかが、まだ分からない災害 */
const kmUnk = () => Object.keys(KM_HZ).filter(d => !["yes", "no"].includes(kmLand(KM_HZ[d])));
const kmNames = l => l.length > 2 ? "子どもたち" : l.map(wzLabel).join("と");

/* 質問。s：画面。t：題 x：説明（｛ ｝＝下線） p：吹き出し（下線の順） ct・cs：事例（下線の文・いつどこだれ、元の文、出どころ。元の文は一字も変えない） al：赤い注意 i：書く所 k・o・ot：選ぶ物 pr：約束 red：赤い画面 old：前の項目に書いた内容 same：1つ目と同じだと進めない */
function kmQs(d){
  const A = kmV, at = "meet.quake.a";
  const pupils = S.family.filter(f => f.age === "child"), nurs = S.places.some(p => p.kind === "nursery") ? S.family.filter(f => ["toddler","wean","milk"].includes(f.age)) : [];
  const kids = pupils.concat(nurs), KID = esc(kmNames(kids)), SC = pupils.length && nurs.length ? "学校や園" : nurs.length ? "園" : "学校";
  const solo = S.family.filter(f => ["child","teen"].includes(f.age)), one = solo.length === 1;
  const works = S.places.filter(p => p.kind === "work"), adults = S.family.filter(f => f.age === "adult");
  const homeWays = works.length ? works.map(p => ({k:`todo.w-route:${p.id}.a`, l:plName(p) + "から", ph:"例：国道を通る"})) : adults.map((f, i) => ({k:"km.h." + f.id, l:wzLabel(f), ph:["例：国道を通る","例：駅前の大通りを通る"][i % 2]}));
  const L = (id, l) => ({k:"todo." + id, l});
  const e = d === "e" ? [
    {n:"家族の集合場所", w:"津波の時は、行くと危険です。すぐに、高い所へ。", s:[
      {t:"家族の集合場所を決めよう", ct:"事例：3日後まで会えなかった親子がいます。", cs:["平成23年 東日本大震災　釜石市 震災当時小学4年 男子", "それから、先生に「避難するぞ！」って言われて、避難場所となっていた近くの高校へ避難しました。後から母さんが来たけど、「父さんはまだ来ていない」と言われました。ぼくは父さんや家がどうなっているのか気になって、津波を見に行こうとしたけど、母さんに「あぶないから行かないで！」って言われてやめました。その日は体育館の暗幕を床に敷いて、その上に毛布を敷いて寝ることになりましたが、ぼくは父さんとの連絡がとれずにいたので、あまり良く眠れませんでした。やっと３日後に父さんが避難場所に来ました。家族がバラバラに避難してきて、なんて言うか、よく教わっていた「津波てんでんこ」だったなと思います。", "内閣府「一日前プロジェクト」2014年"],
        x:"地震で家族がバラバラになったあと、電話がつながらなくても会えるように、集まる場所を決めておきます。家族みんなが知っていて、歩いて行ける、｛安全な所｝を選びます。", p:["津波、洪水、土砂災害などの危険がなく、建物の外で会える所です。迷ったら、近くの避難場所にします。"], i:[{k:at, ph:"例：家、近くの公園、学校", l:"集合場所"}]},
      {t:`${esc(A(at) || "その場所")}の、どこで会う？`, x:"広い所だと、すれ違うことがあります。会う所を、｛細かく｝決めておきます。", p:["小学校の鉄棒の前、家の玄関の前などです。"], i:[{k:"km.d", ph:"例：" + (/公園/.test(A(at)) ? "時計の下" : /学校|園$/.test(A(at)) ? "校門の前" : /家/.test(A(at)) ? "玄関の前" : "入口の前"), l:"会う所"}]},
      {t:"第2候補の集合場所を決めよう", x:"1つ目の集合場所が、｛使えない｝場合があります。その時に家族みんなで集まる、｛第2候補の集合場所｝を決めておきましょう。", p:["近くで火事が起きている時や、くずれそうな建物があって、立ち入り禁止になった時などです。","先に着いた人も、危なくなったら、第2候補へ移ります。家に寄れた人は、玄関のドアの内側に、行き先のメモを貼ります。"], al:"火が広がっている時は、集合場所より先に、市区町村が決めた避難場所へ逃げます。", i:[{k:"meet.quake.b", ph:"例：家、近くの公園、学校", l:"第2候補の集合場所", same:at}]},
      {red:1, t:"集合場所は、津波から逃げる場所ではありません。", t2:"すぐに、高い所へ。", ct:"事例：家族を探しに行った人がいます。", cs:["平成23年 東日本大震災　すぐに避難しなかった理由（361人の回答）", "家族を探しにいったり、迎えにいったりしたから／75(21%)", "内閣府「東日本大震災を踏まえた検討事項整理」2012年"], x:"津波の時に、集合場所へ行くのは危険です。家族を待たずに、｛高い所｝へ逃げてください。", p:["高台や、津波避難ビルなどです。集まるのは、警報や注意報が解除されたあとです。"]}]},
    {n:"無事を伝える方法", s:[
      {t:"171の伝言を、どの番号に残す？", ct:"事例：娘さんたちに、電話がつながらなかった人がいます。", cs:["平成17年 福岡県西方沖の地震　福岡市 50代 女性", "娘が市内に2人嫁いでいますので、そっちの方が心配でした。どうしているかと電話をかけても、つながらない状態がずっと続いていました。焦りました。携帯電話もなかなか通じなくて、結局どうにか携帯電話の「メール」で連絡がとれました。娘たちが無事だったのでホッと胸をなでおろしました。", "内閣府「一日前プロジェクト」2008年"],
        x:"171は、電話で、声の伝言を残したり聞いたりできる番号です。家族みんなで、｛同じ電話番号｝に残します。ただし、｛171が使えない時があります。｝", p:["171にかけて、残す時は1、聞く時は2を押します。そのあと、決めた電話番号を押します。","・まだ始まっていない時（始まると、テレビやラジオで知らされます）\n・電話そのものが、つながらない時\n・ひかり電話などで、ダイヤル式の電話機の時\nだから、集合場所も決めておきます。"], i:[{k:"msgTel", ph:"電話番号", l:"171で使う電話番号", tel:1}]},
      {t:"無事を伝える、遠くの人を決めよう", x:"｛遠くに住む人｝を、1人決めておきます。電話がつながった時に、家族がそれぞれ、その人に無事を伝えます。", p:["遠くの電話は、近くよりつながりやすいことがあります。その人が間に入って、家族の無事を伝えてくれます。"], i:[{k:"km.f", ph:"例：大阪の叔父", l:"名前", s:"無事を伝える人"},{k:"km.ft", ph:"電話番号", l:"電話番号", s:"その人の電話番号", tel:1}],
        old:[{k:"contactOther", l:"前に書いた、電話が使えない時の知らせ方"}]}]},
    {n:"家に住めなくなった時の避難所", s:[
      {t:"地震で家がこわれて、住めなくなったら？", x:"家が安全なら、家で過ごします。住めない時に、しばらく過ごす所が、｛避難所｝です。どこの避難所へ行くかを、決めておきます。", p:["市区町村のホームページや、ハザードマップで調べられます。家族の集合場所や、すぐ逃げるための避難場所とは、役目が違います。"], i:[{k:"km.e", ph:"例：みどり小学校", l:"避難所"}],
        old:[{k:"evac.home.quake.a", l:"前に書いた、地震の時の避難場所", cp:"km.e"}]},
      {t:"第2候補の避難所を決めよう", ct:"事例：19か所の避難所が開けなかった市があります。", cs:["令和8年 熊本地震　熊本市", "ガラス破損等で19カ所の指定避難所が開設できず、指定避難所以外の協定先の高等学校など19カ所を開設した。", "熊本市「令和8年熊本地震の検証（第二弾）」2026年"],
        x:"1つ目の避難所が、いっぱいの時や、こわれて開かない時があります。そのために、第2候補の避難所も決めておきましょう。", i:[{k:"km.e2", ph:"例：みなみ中学校", l:"第2候補の避難所", same:"km.e"}],
        old:[{k:"evac.home.quake.b", l:"前に書いた、地震の時の避難場所（第二候補）", cp:"km.e2"}, L("evacplace.n", "前に書いた、避難所のほかに行ける場所"), L("evacplace.tel", "その場所の電話番号")]}]},
    kids.length ? {n:SC + "への迎え", s:[
      {t:SC + "へ、だれが迎えに行く？", ct:"事例：その日に帰れなかった子どもがいます。", cs:["平成23年 東日本大震災　学校などへの調査", "震災当日、児童生徒等がいた学校等のうち、児童生徒等が帰宅困難な状況は26.2%の学校等で発生した。", "文部科学省「東日本大震災における学校等の対応等に関する調査 報告書」2012年"],
        x:`大きな地震のあと、${KID}は${SC}で迎えを待ちます。迎えに行く人を、｛1人｝決めておきます。`, p:["大勢が動くと、道が人でいっぱいになり、救急車などが通れなくなるおそれがあります。"], i:[{k:"km.p", ph:"例：お母さん", l:"迎えに行く人"}]},
      {t:"代わりに迎えに行く人を決めよう", x:`${esc(A("km.p") || "1人目の人")}が、仕事や通れない道で、行けないことがあります。代わりの人も決めて、｛${SC}に登録｝しておきます。`, p:["「引き渡しカード」などに、名前を書いて出します。登録していない人には、子どもをすぐに引き渡さない学校があります。"], i:[{k:"km.p2", ph:"例：おばあちゃん", l:"代わりに行く人", same:"km.p"}]}]} : null,
    solo.length ? {n:one ? esc(wzLabel(solo[0])) + "が1人で家にいる時" : "子どもだけで家にいる時", s:[
      {t:(one ? esc(wzLabel(solo[0])) + "が1人で" : "子どもだけで") + "家にいる時に、地震が来たら？", ct:"事例：親の話を思い出して、逃げた小学生がいます。", cs:["平成23年 東日本大震災　釜石市 震災当時小学4年 女子", "学校から家に帰ってテレビを観ていたら、地震が来ました。家にいたのは、ばあちゃんと私の二人だけでした。家の玄関のドアがなかなか開かなくて困ったけど、思いっきり力を入れたらガラッと戸が開いたので、ばあちゃんと一緒に避難しました。ばあちゃんは「逃げなくていいよ」と言ったけれど、私は「逃げなきゃだめだ」と思いました。どうしてかというと、小さいころから、親に「ここは海に近いから、昔も津波がいっぱい来たんだよ」と、ウルサイほど言われていたからです。", "内閣府「一日前プロジェクト」2014年"],
        x:`家族に、電話がつながらないかもしれません。どうするかを、${one ? esc(wzLabel(solo[0])) : "子ども"}と一緒に｛話し合って｝、書いておきます。`, p:["家が危ない時と、危なくない時の、両方を考えます。無事を家族に知らせる方法も、決めておきます。"], i:[{k:"km.c", ph:"話し合って決めたことを書く", l:"決めたこと", area:1}]}]} : null,
    homeWays.length || S.kaeriNote.trim() ? {n:"会社や職場からの帰り方", s:[
      {t:"会社で地震にあったら、すぐに帰るのは危険です。", ct:"事例：約515万人が、その日に帰れませんでした。", cs:["平成23年 東日本大震災　首都圏", "東京圏の鉄道各線で、広範囲にわたる線路点検や復旧作業が行われたのをはじめとして、公共交通機関が運行停止したことなどから、当日中に帰宅できなかった帰宅困難者が首都圏全体で515万人発生したと推計されている。", "消防庁「平成23年版 消防白書」2011年"],
        x:"3日くらいは、会社などの｛安全な所｝で待ちます。子どもの迎えや、家族の介護がある人は、道の安全を確かめて、早めに出ます。", p:["会社や周りが危ない時は、「一時滞在施設」などへ行きます。帰れない人を、受け入れる所です。"]},
      {t:"歩いて帰る時は、どの道を通る？", x:"電車やバスが止まり、歩いて帰ることもあります。｛大きな道｝を通る帰り方を、書いておきます。", p:["せまい道は、落ちてくる物や、火事が危ないためです。歩いて帰れる目安は、10キロくらいまでです。"], i:homeWays, old:[{k:"kaeriNote", l:"前に書いた、帰宅方法の話し合い"}]}]} : null
  ] : d === "r" ? [
    {n:"大雨で避難を始める時", s:[
      {t:"警戒レベルごとに、すること", x:"｛警戒レベル｝は、災害の危険の高さです。小さい字は、その時に出る知らせです。", lv:[[1,"心の準備をする","早期注意情報"],[2,"避難のしかたを確かめる","氾濫注意報"],[3,"お年寄り、障害のある人、妊娠中の人、小さい子と、手伝う家族は、避難","高齢者等避難・氾濫警報"],[4,"｛危険な所｝にいる人は、全員避難","避難指示・氾濫危険警報"],[5,"もう危険。すぐに命を守る","緊急安全確保・氾濫特別警報"]],
        p:["「氾濫」と付く知らせは、大きな川の情報です。ほかの川は、「大雨警報」などで知らされます。知らせは、レベル1から順番に出るとは限りません。","洪水や土砂災害などの危険がある所です。家が入るかは、ハザードマップで分かります。"]},
      {t:"わが家は、レベル3と4の、どちらで避難を始める？", ct:"事例：「うちは来んでしょう」と、避難しない人がいました。", cs:["平成15年7月の大雨　福岡市 70代 男性 消防団員", "ただ、一般の人は、実際に自分のとこらへんに水の来んかぎり避難所に行かんとです。「学校か公民館に避難してください」と言っても、「いや、うちは来んでしょう」っていうような感じでね。（中略）川が溢れる時は、見る間にドーって増えるけんね。水が出てからじゃ、逃げよう思っても逃げられんようになるってことを知っていてもらいたいなと思いますね。", "内閣府「一日前プロジェクト」2011年"],
        x:"お年寄りや小さい子など、避難に時間がかかる人がいる家は、レベル3で始めます。", k:"km.w", o:["レベル3で、全員","レベル4で、全員"], ot:"ほかの決め方を書く", ph:"例：おばあちゃんとお母さんは、レベル3", l:"避難を始める時", old:[L("hinan-info.memo", "前に書いた、避難情報が出た時の動き")]}]},
    kids.length ? {n:"大雨の日の、" + SC + "への迎え", s:[
      {pr:"km.pr2", t:`大雨の日の迎えは、${SC}の連絡を待つ`, ct:"事例：学校で一晩を過ごした子どもたちがいます。", cs:["近年の水害", "学校周辺が冠水して、児童や教職員が上階に避難し一夜の後に救出された事例もあった。", "文部科学省「水害リスクを踏まえた学校施設の水害対策の推進のための手引」2023年"],
        x:`${SC}から連絡が来たら、道が安全かを確かめて、迎えに行きます。道に水があふれていたら、危険です。その時は、${KID}に、｛${SC}で待って｝もらいます。`, p:["迎えの決まりは、学校で違います。どんな時に連絡が来るかと、道が危ない時に、子どもがどこで待つかを、先に聞いておきます。"], l:"約束", v:SC + "の連絡を待つ。道に水があふれていたら、危険"}]} : null
  ] : d === "fl" ? [
    {n:"洪水の時に逃げる所", w:"道に水があふれていたら、遠くへ行くのは危険です。すぐに、上の階へ。", s:[
      {t:"川があふれそうな時は、どこへ逃げる？", ct:"事例：1時間くらいで、1階が全部水につかった家があります。", cs:["平成16年 新潟・福島豪雨　三条市 40代 女性", "テレビで、あの辺の川がはんらんしそうですとか、三条市は大雨で大変ですみたいのを見ていたんだけど、うちのところに水が来るなんてことは、全然想像できませんでした。（中略）ワーッと水が来たのが午後3時か3時半ごろでした。うちの中に水が入って来たんです。早かったですよ、水が来てからは。1時間くらいで1階がすべて水につかってしまいました。", "内閣府「一日前プロジェクト」2008年"],
        x:"地震の集合場所とは別に、｛洪水で使える所｝を決めて、水があふれる前に逃げます。", p:["市区町村が「洪水」の避難場所に決めた所や、水につからない親戚や友人の家などです。ハザードマップで調べます。"], i:[{k:"evac.home.flood.a", ph:"例：みどり小学校、叔父の家", l:"洪水の時に逃げる所"}], old:[{k:"evac.home.flood.b", l:"前に書いた、第二候補"}]},
      {red:1, t:"道に水があふれていたら、遠くへ行くのは危険です。", t2:"すぐに、上の階へ。", x:"家の上の階か、近くの｛頑丈な建物｝の上の階へ移ってください。", p:["川やがけから、少しでも離れた建物にします。"]}]}
  ] : d === "ts" ? [
    {n:"津波から逃げる所", w:"揺れたら、すぐに高い所へ。家族を待つのは危険です。", s:[
      {red:1, t:"海の近くで、強い揺れや、長い揺れを感じたら", t2:"すぐに、高い所へ。", ct:"事例：目の不自由な夫を、先に高台へ逃がした人がいます。", cs:["平成23年 東日本大震災　釜石市 60代 女性", "昼食後にコーヒーを飲んでいたら、地震が起きました。すると、目が不自由な主人が「普通の地震じゃないから逃げた方がいい」、「これは大津波の地震だ、いつものと違う、早く逃げろ！」とか言って、階段を降りて行こうとするんですよ。「じゃ、革ジャン着て」って出していたら、「そんなの着ているヒマないよ」って。とにかく着の身着のままで、先に主人を高台の神社に避難させました。", "内閣府「一日前プロジェクト」2014年"],
        x:"｛警報を待つ｝のは危険です。家族を待つのも、迎えに行くのも危険です。", p:["津波は、警報より先に来ることがあります。弱くても、長くゆっくりした揺れの時は、逃げます。"]},
      kmLand("tsunami") === "yes" ? {t:"家から、どこへ逃げる？", x:"津波で使える避難場所を、決めておきます。もっと高い所へ行けるかも、｛地図で調べて｝おきます。", p:["ハザードマップで、「津波」の避難場所に決まっている高台や、津波避難ビルを探します。実際に歩いて、道も確かめておきます。"], i:[{k:"evac.home.tsunami.a", ph:"例：みどり高台", l:"家から逃げる所"}], old:[{k:"evac.home.tsunami.b", l:"前に書いた、第二候補"}]} : null,
      {t:"家にいない時は、どこへ逃げる？", x:"家族がそれぞれ、今いる所から逃げます。先に決めておけば、｛探しに行かずに｝逃げられます。", p:["家族が逃げる所を知っていれば、「逃げているはず」と思えます。学校では、先生と一緒に逃げます。どこへ逃げるかを、学校に聞いておきます。"],
        i:kmTsPl().length ? kmTsPl().map((p, i) => ({k:`evac.${p.id}.tsunami.a`, ph:["例：会社の近くの高台","例：駅前の津波避難ビル","例：学校の裏の高台"][p.kind === "school" || p.kind === "nursery" ? 2 : i % 2], l:plName(p) + "から"})) : [{k:"km.tso", ph:"例：駅にいる時は、駅前の津波避難ビル", l:"家にいない時に逃げる所", area:1}]},
      {t:"津波のあと、どこに集まる？", x:"津波は、何回も来ます。警報と注意報が、｛全部解除｝されてから集まる所を、決めておきます。", p:["半日や1日以上、続くこともあります。出ている間は、家に戻るのも、会いに行くのも危険です。"], i:[{k:"km.t4", ph:"例：市役所の前", l:"津波のあとに集まる所"}]}]}
  ] : d === "ls" ? [
    {n:"土砂災害の時に逃げる所", w:"外へ出るのが危険な時は、がけから遠い、2階の部屋へ。", s:[
      {t:"山やがけが、くずれそうな時は、どこへ逃げる？", ct:"事例：家を出たあとに、土砂くずれが起きた家があります。", cs:["平成16年 台風第23号　京都府宮津市 30代 女性", "実家のほうに、「雨がすごいし、川の水があふれてきているみたいだから、私の家のほうに行っといて」とお願いしたんです。（中略）結局、母が家を出た何分後かに土砂崩れがあって、家は全壊しました。実家は一番山側にあって、その年は結構雨が多く、何回か近くのがけが崩れていたので、何となく「怖いな」と思っていました。早く移動してもらって、ほんとに良かったなと思っています。", "内閣府「一日前プロジェクト」2008年"],
        x:"地震の集合場所とは別に、｛土砂災害で使える所｝を決めておきます。夜に大雨になりそうな時は、暗くなる前に逃げます。", p:["市区町村が「土砂災害」の避難場所に決めた所や、危険のない所にある、親戚や友人の家などです。ハザードマップで調べます。"], i:[{k:"evac.home.landslide.a", ph:"例：みどり中学校、叔父の家", l:"土砂災害の時に逃げる所"}], old:[{k:"evac.home.landslide.b", l:"前に書いた、第二候補"}]},
      {red:1, t:"外へ出るのが、危険な時は", t2:"がけから遠い、2階の部屋へ。", x:"近くに｛頑丈な建物｝があれば、その2階より上へ移ってください。", p:["鉄筋コンクリートの建物などです。家の中にいるのは、ほかに方法がない時です。早めに逃げるのが、一番安全です。"]}]}
  ] : d === "st" ? [
    {n:"高潮の時に逃げる所", w:"道に水があふれていたら、遠くへ行くのは危険です。すぐに、上の階へ。", s:[
      {t:"台風で、海の水があふれそうな時は、どこへ逃げる？", ct:"事例：夜に、海の水が家に入ってきた市があります。", cs:["平成16年 台風第16号の高潮　高松市", "台風0416号による高潮で高松市中心部が広範囲にわたって浸水した．（中略）最も浸水がひどかった福岡町や松島町の界隈は避難勧告が出されなかった（中略）高松市は日新小学校を避難場所に指定したが，体育館が浸水して使えず，自宅の二階や近所の店舗に避難した住民があった．", "国土技術政策総合研究所「台風0416号高潮による家屋・公益施設の被害の状況」国総研資料 第268号"],
        x:"｛高潮で使える所｝を決めて、台風が近づく前に逃げます。広い範囲が水につかる所では、遠くの親戚の家なども考えます。", p:["市区町村が「高潮」の避難場所に決めた所や、水につからない所にある、親戚や友人の家、ホテルなどです。ハザードマップで調べます。"], i:[{k:"evac.home.storm.a", ph:"例：みどり小学校、叔父の家", l:"高潮の時に逃げる所"}], old:[{k:"evac.home.storm.b", l:"前に書いた、第二候補"}]},
      {red:1, t:"道に水があふれていたら、遠くへ行くのは危険です。", t2:"すぐに、上の階へ。", x:"家の上の階か、近くの｛頑丈な建物｝の上の階へ移ってください。", p:["鉄筋コンクリートの建物などです。"]}]}
  ] : d === "ns" ? [
    {n:"内水氾濫の時に逃げる所", w:"水がたまった道を、歩くのも、車で通るのも危険です。", s:[
      {t:"大雨で、家の前の道に水がたまったら、どこへ移る？", ct:"事例：戸を開けたら、水が入ってきた家があります。", cs:["平成24年8月の大雨　京都府宇治市 70代 男性", "私の家は少し高台なので何とか前の道路だけですみましたけど、みなさんのところは戸を開けたとたんに水が入ってきちゃうから、外に出られる状態じゃないんです。戸を開けて水が入ってきて、玄関の靴を流されてしまった家もありました。周辺の排水溝には、プランターやら自転車やらものすごい量のゴミがつまっていましたし、ボンネットの上近くまで水が上がった自動車は、みなアウトですわ。思わぬ水が出て大変なことになりましたが、水が引くのは早かったです。１時間もついてなくて、スーッと引いて行きました。", "内閣府「一日前プロジェクト」2014年"],
        x:"｛内水氾濫｝は、川から遠い町でも起きます。急に水がたまるので、家の中の、高い所にある部屋を決めておきます。", p:["下水道などで流しきれない雨の水が、町にあふれることです。1階だけの家や、2階まで水が来る家は、早めに逃げる、ほかの所を決めておきます。"], i:[{k:"evac.home.naisui.a", ph:"例：2階の寝室", l:"水がたまった時に移る所"}], old:[{k:"evac.home.naisui.b", l:"前に書いた、第二候補"}]},
      {red:1, t:"水がたまった道を、歩くのも、車で通るのも", t2:"危険です。", x:"｛マンホールや溝｝が見えません。車は、動かなくなることがあります。", p:["ふたが外れていても、水の上からは分かりません。"]}]}
  ] : [
    {n:"大きな火事の時に逃げる所", w:"火が近づく前に、逃げます。", s:[
      {t:"地震のあと、火事が広がったら、どこへ逃げる？", ct:"事例：地震のあとの火事で、約240棟が焼けた市があります。", cs:["令和6年 能登半島地震　石川県輪島市", "この地震の後、輪島市河井町及び輪島市鳳至町の震度観測点からほど近い輪島市河井町地内の建物から火災が発生し、延焼拡大の結果、約49,000㎡に及ぶ広範囲な市街地において約240棟の建物が焼失するという大規模な火災となりました", "消防庁「消防の動き」2024年10月号"],
        x:"火事がいくつも起きて、町に広がることがあります。｛大きな火事の時に使える所｝を、決めておきます。", p:["市区町村が「大規模な火事」の避難場所に決めた、大きな公園などです。集合場所とは、ちがう所のことがあります。"], i:[{k:"evac.home.fire.a", ph:"例：みなみ中央公園", l:"大きな火事の時に逃げる所"}]},
      {t:"そこへ行く道が、燃えていたら？", x:"火が来ない方へ逃げるのが、一番大切です。｛ちがう方向｝にある所も、決めておきます。", p:["1つ目と反対の方向にあると、どちらかへ逃げられます。行く道も、2つ調べておきます。"], i:[{k:"evac.home.fire.b", ph:"例：川の近くの広場", l:"第2候補の逃げる所", same:"evac.home.fire.a"}]}]}
  ];
  return e.filter(Boolean).map(q => Object.assign({}, q, {s:q.s.filter(Boolean)}));
}
const kmKeys = s => (s.pr ? [s.pr] : []).concat(s.k ? [s.k] : [], (s.i || []).map(x => x.k));
const kmMiss = d => kmQs(d).some(q => q.s.flatMap(kmKeys).some(k => !kmHas(k)));
const kmDone = d => !!((S.km || {}).done || {})[d];
const kmAll = () => kmDs().every(d => kmDone(d) && !kmMiss(d));
/* 1つの質問の、書いた内容［見出し, 内容, 場所］。old は、書いてある時だけ */
const kmAns = q => q.s.flatMap(s => (s.pr ? [[s.l, s.pr, kmHas(s.pr) ? s.v : ""]] : []).concat(s.k ? [[s.l, s.k, kmV(s.k)]] : [], (s.i || []).map(x => [x.s || x.l, x.k, kmV(x.k)]), (s.old || []).map(x => [x.l, x.k, kmV(x.k)]))).filter(x => x[2]).map(([l, k, v]) => [l, v, k]);
/* 防災手帳に出す分。集合場所・171・逃げる所のように、別の所に出る物は、くり返さない。一覧から自分ではずした項目のメモは出さない */
const KM_ELSE = /^(meet\.|msgTel$|contactOther$|kaeriNote$|evac\.)|^km\.(d|f|ft)$/;
const kmOffed = k => { const m = /^todo\.([^.]+)\./.exec(k), t = m && S.todo[m[1]]; return !!t && (t.on === false || !!t.hide); };
const kmPdf = () => ["e", "r", "ts"].filter(d => d !== "ts" || kmDs().includes(d)).flatMap(d => kmQs(d).map(q => [KM_N[d] + "：" + q.n, kmAns(q).filter(([, , k]) => !KM_ELSE.test(k) && (/^todo\.w-route:/.test(k) ? kmOffed(k) : !kmOffed(k)))])).filter(x => x[1].length)
  .map(([t, a]) => [t, a.map(([l, v]) => l + "：" + v)]);

/* 備えるコトの一覧の中 */
const KM_OLD = [["meet","家族で集まる場所と、知らせ方を決める"],["evacplace","避難する場所を決める"],["k171tel","災害用伝言ダイヤル171で、伝言を残す電話番号を決める"],["kaeri","電車やバスが止まった時の帰宅方法を、家族や友人と話し合う"],["hinan-info","避難情報（警戒レベル）の意味を調べて、家族の動きを決める"]];
const kmState = d => kmDone(d) ? (kmMiss(d) ? "まだ途中です" : "✓ 終わりました") : kmQs(d).some(q => q.s.flatMap(kmKeys).some(kmHas)) ? "まだ途中です" : "これから";
const kmBlock = () => `<ul class="howlist kmst">${kmDs().map(d => `<li>${KM_N[d]}の時：<b>${kmState(d)}</b></li>`).join("")}</ul><button type="button" class="btn block" data-act="kmOpen">${kmDs().some(d => kmState(d) !== "これから") ? "続きを決める・決めたことを見る" : "はじめる"}</button>${oldDone(KM_OLD)}`;

/* ===== 画面 ===== */
const kmMark = (x, f) => { let j = f; return x.replace(/｛(.+?)｝/g, (m, w) => `<span role="button" tabindex="0" class="w" data-n="${j++}" aria-expanded="false" aria-controls="kmpop">${w}</span>`); };
const kmInp = x => x.area ? `<textarea data-p="${esc(x.k)}" rows="4" placeholder="${esc(x.ph)}" aria-label="${esc(x.l)}">${esc(val(x.k))}</textarea>` : `<input type="${x.tel ? "tel" : "text"}" data-p="${esc(x.k)}" value="${esc(val(x.k))}" placeholder="${esc(x.ph)}" aria-label="${esc(x.l)}">`;
function kmShell(){
  const page = (bar, body, nav) => `<div class="wz wzbg km"><div class="wrap">${saveBar("hero")}${heroBand()}${bar}<main class="stack">${body}</main></div><nav class="wznav" aria-label="進む・戻る"><div class="wznav-in">${nav}</div></nav></div>`;
  const wide = (a, t) => `<div class="row2 one"><button class="btn wznx long" data-act="${a}"><span>${t}</span></button></div>`;
  if (KM.v === "top"){
    const dz = d => { const Q = kmQs(d), ok = kmDone(d), n = KM_HZ[d] ? Q[0].s.filter(x => kmKeys(x).length).length : Q.length; return `<button class="dz ${d}${ok ? " ok" : ""}" data-act="kmD" data-d="${d}"><b>${KM_N[d]}</b><small>${ok ? (kmMiss(d) ? "まだ途中です" : "終わりました") : n + "つの質問"}</small><span>${ok ? "✓ 見る" : "はじめる"}</span></button>`; };
    const hz = kmDs().slice(2), un = kmUnk();
    return page('<div class="wzstep"></div>', `<section class="card stack"><h2 class="wzq">家族で決めておくこと</h2><p class="wzhint ex"><span class="sn">災害は、家族が一緒にいる時に起きるとは限りません。</span><span class="sn">起きてからでは間に合わないので、どうするかを、今のうちに家族で決めておきます。</span></p>
      <div class="dzs">${["e", "r"].map(dz).join("")}</div>${hz.length ? `<h3 class="lsh">ハザードマップで「あり」の災害</h3><div class="dzs">${hz.map(dz).join("")}</div>` : ""}
      ${un.length ? `<div class="kmun"><b>まず、ハザードマップで確かめる</b><p>家に危険があるかが、まだ分からない災害です。<br>${un.map(d => `<span class="nb">${d === "fi" ? "大規模火災" : KM_N[d]}</span>`).join("、")}</p><button type="button" class="btn block ghost" data-act="kmHaz">ハザードマップで確かめる</button></div>` : ""}</section>`, wide("kmClose", "備えるコトへ戻る"));
  }
  if (KM.v === "list") return page('<div class="wzstep"></div>', `<section class="card stack"><h2 class="wzq">決めたこと</h2><p class="wzhint ex">押すと、直せます。</p><h3 class="lsh">${KM_N[KM.d]}の時</h3>${kmQs(KM.d).map((q, i) => { const a = kmAns(q);
      return `<button class="lsb${a.length ? " ok" : ""}" data-act="kmEdit" data-i="${i}"><span>${q.n}${a.length ? a.map(([l, v]) => `<small>${esc(l)}：${esc(v)}</small>`).join("") : '<small class="no">まだ決めていません</small>'}${q.w ? `<small class="kmw">${q.w}</small>` : ""}</span><i aria-hidden="true">›</i></button>`; }).join("")}
      ${KM.d === "e" ? evacMore() : KM.d === "r" ? `<a class="btn small ghost" href="https://www.gov-online.go.jp/article/202607/entry-11422.html" target="_blank" rel="noopener">政府広報「レベル4までに、危険な場所から全員避難」のページを開く</a>` : ""}</section>`, wide("kmTop", "最初の画面へ戻る"));
  const Q = kmQs(KM.d), q = Q[KM.q], s = q.s[KM.s], hz = !!KM_HZ[KM.d], N = hz ? q.s.length : Q.length, gi = hz ? KM.s : KM.q, ask = !!kmKeys(s).length;
  const ex = `<p class="wzhint ex">${kmMark(s.x.replace(/[^。]+。(?:｝)?/g, z => `<span class="sn">${z}</span>`), 0)}</p>` + (s.ct ? `<p class="wzhint ex ct"><button type="button" class="w" data-c="1" aria-expanded="false" aria-controls="kmpop">${s.ct}</button></p>` : "");
  let m = (s.x.match(/｛/g) || []).length;
  const lv = s.lv ? `<div class="lv">${s.lv.map(([n, x, y]) => { const h = kmMark(x, m); m += (x.match(/｛/g) || []).length; return `${n === 5 ? '<p class="lvm">レベル5まで待つのは、危険です。</p>' : ""}<div class="l${n}"><b><small>レベル</small>${n}</b><span>${h}<small>${y}</small></span></div>`; }).join("")}</div>` : "";
  const cur = s.k ? kmV(s.k) : "", own = s.k && (KM.own || (cur && !s.o.includes(cur)));
  const opts = s.k ? `<div class="wzopts"><div class="opts col">${s.o.concat(s.ot).map(o => { const ot = o === s.ot; return `<label class="opt blk"><input type="radio" name="kmo" value="${ot ? "" : esc(o)}" ${(ot ? own : !own && cur === o) ? "checked" : ""}><span>${esc(o)}</span></label>`; }).join("")}</div></div>${own ? kmInp({k:s.k, ph:s.ph, l:s.l}) : ""}` : "";
  const olds = (s.old || []).filter(x => kmHas(x.k) || (KM.keep || {})[x.k]).map(x => { (KM.keep = KM.keep || {})[x.k] = 1; return `<label class="il old">${esc(x.l)}<textarea data-p="${esc(x.k)}" rows="2" aria-label="${esc(x.l)}">${esc(val(x.k))}</textarea></label>${x.cp ? `<button type="button" class="btn small ghost" data-act="kmCopy" data-a="${esc(x.k)}" data-b="${esc(x.cp)}">この場所を、上の欄に入れる</button>` : ""}`; }).join("");
  const pop = '<div class="pop" id="kmpop" role="status" hidden></div>', tag = `<div class="when ${KM.d}">${KM.d === "e" ? "地震が起きた時のこと" : KM.d === "r" ? "大雨が降った時のこと" : KM_N[KM.d] + "の時のこと"}</div>`;
  const inputs = (s.i || []).map(x => s.i.length > 1 ? `<label class="il">${esc(x.l)}${kmInp(x)}</label>` : kmInp(x)).join("");
  return page(`<div class="wzstep wzrow"><b>${KM_N[KM.d]}${hz ? "のこと" : "の質問"} ${gi + 1}／${N}</b><div class="wzdots d9">${Array.from({length:N}, (_, j) => `<i class="${j <= gi ? "on" : ""}"></i>`).join("")}</div></div>`,
    s.red ? `<section class="card stack tsu"><h2 class="t">${s.t}</h2><p class="t">${s.t2}</p>${ex}${pop}</section>`
      : `<section class="card stack">${tag}<h2 class="wzq">${s.t}</h2>${ex}${lv}${s.al ? `<p class="alr">${s.al}</p>` : ""}${opts}${inputs}<p class="same" id="kmsame" role="status" hidden>1つ目と同じ名前です。ほかの名前を書いてください。</p>${olds}${pop}</section>`,
    `<div class="row2"><button class="btn ghost wzbk" data-act="kmBack"><i aria-hidden="true">←</i>戻る</button><button class="btn wznx${s.pr ? " long" : ""}" id="kmnx" data-act="kmNext"><span>${s.pr ? "家族みんなで<br>約束した" : ask ? "次へ" : "分かった"}</span>${s.pr ? "" : '<i aria-hidden="true">›</i>'}</button></div>${ask ? '<button class="linkbtn" data-act="kmFwd">あとで決める</button>' : ""}`);
}
/* 描いたあとに、折り返しの切れ目を入れて、下線と入力をつなぐ */
let KM_JA = null;
const KM_BL = "h2,h3,p,small,label,.pop,.pop em,.sn,.lv>div>span,.lsb>span,.dz b,.opt span,.kmun b";
/* iPhone の Safari は、CSS だけでは言葉の切れ目を選べない。切れ目に、見えない文字（ゼロ幅スペース）を入れる */
function kmWrap(root){
  if (!KM_JA) KM_JA = customElements.get("budoux-ja") ? document.createElement("budoux-ja").parser : {parse:t => [t]};
  [root, ...root.querySelectorAll(KM_BL)].filter(e => e.matches(KM_BL)).forEach(b => {
    const T = [], w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.parentElement.closest(KM_BL) === b && n.parentElement.tagName !== "TEXTAREA") T.push(n);
    const cut = new Set(); let c = 0;
    KM_JA.parse(T.map(x => x.data = x.data.replace(/\u200b/g, "")).join("")).forEach((x, i, z) => { c += x.length; /* 「使える所」「いる時」「その日」は、離さない */ if (!/^[時所日人道]/.test(z[i + 1] || "") || /[、。）」]$/.test(x)) cut.add(c); }); c = 0;
    T.forEach(x => { let o = ""; for (const ch of x.data){ if (c && cut.has(c)) o += "\u200b"; o += ch; c += ch.length; } x.data = o; }); });
}
let kmPopOff = () => {};
function kmWire(){
  const root = document.querySelector(".km"); if (!root) return; kmWrap(root);
  kmPopOff = () => {}; const p = document.getElementById("kmpop"); if (KM.v !== "q" || !p) return;
  const s = kmQs(KM.d)[KM.q].s[KM.s], nx = document.getElementById("kmnx"), same = document.getElementById("kmsame"), ask = !!kmKeys(s).length; let on = null;
  const ok = () => { const dup = (s.i || []).some(x => x.same && kmHas(x.k) && kmV(x.k) === kmV(x.same)); if (same) same.hidden = !dup; nx.disabled = dup || (ask && !s.pr && !kmKeys(s).some(kmHas)); };
  root.querySelectorAll("main input[data-p],main textarea[data-p]").forEach(e => e.oninput = () => { setPath(e.dataset.p, e.value); ok(); });
  root.querySelectorAll("input[name=kmo]").forEach(r => r.onchange = () => { setPath(s.k, r.value); KM.own = !r.value; save(); render(true); if (KM.own){ const e = document.querySelector(".km main input[type=text]"); if (e){ e.focus({preventScroll:true}); e.scrollIntoView({block:"center"}); } } });
  const off = kmPopOff = () => { if (on) on.setAttribute("aria-expanded", "false"); on = null; p.hidden = true; p.textContent = ""; };
  const show = w => { off(); on = w; p.hidden = false; p.classList.toggle("ca", !!w.dataset.c);
    if (w.dataset.c) p.innerHTML = caseBody(...s.cs); else p.textContent = s.p[+w.dataset.n];
    kmWrap(p); w.setAttribute("aria-expanded", "true");
    /* 下線のすぐ下に、重ねて出す。下のボタンにかくれる時は、下線の上に出す。下の行は動かさない */
    const R = w.getClientRects(), z = R[0], r = R[R.length - 1], m = root.querySelector(".wznav").getBoundingClientRect().top, sb = document.querySelector(".savebar"), hb = sb ? Math.max(0, sb.getBoundingClientRect().bottom) : 0; if (w.dataset.c) exFit(p, Math.max(m - 8 - r.bottom - 3, z.top - 11 - hb)); else p.style.maxHeight = "";
    const q = p.getBoundingClientRect(), c = p.offsetParent.getBoundingClientRect(), up = r.bottom + 3 + q.height > m - 4 && z.top - 3 - q.height > (w.dataset.c ? hb : 0);
    p.classList.toggle("up", up); p.style.top = (up ? z.top - 3 - q.height : r.bottom + 3) - c.top - p.offsetParent.clientTop + "px";
    p.style.setProperty("--x", Math.max(16, Math.min(q.width - 34, ((up ? z : r).left + (up ? z : r).right) / 2 - q.left - 10)) + "px"); };
  root.querySelectorAll(".w").forEach(w => { w.onclick = e => { e.stopPropagation(); on === w ? off() : show(w); }; if (w.tagName === "SPAN") w.onkeydown = e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); w.click(); } }; });
  p.onclick = e => { if (p.style.maxHeight) e.stopPropagation(); };   /* 長い事例を読んでいる途中で、消えないように */
  ok();
}
document.addEventListener("click", () => kmPopOff());
document.addEventListener("keydown", e => { if (e.key === "Escape") kmPopOff(); });

/* ===== 進む・戻る。災害ごとに終わり、最初の画面に戻る ===== */
function kmGo(o){ KM = Object.assign({d:"e", q:0, s:0, ed:false}, KM, {own:false, keep:null}, o); render(false); window.scrollTo(0, 0); const h = document.querySelector(".km h2"); if (h){ h.tabIndex = -1; h.focus({preventScroll:true}); } }
function kmFwd(){
  const Q = kmQs(KM.d); if (KM.s < Q[KM.q].s.length - 1) return kmGo({s:KM.s + 1}); if (KM.ed) return kmGo({v:"list"}); if (KM.q < Q.length - 1) return kmGo({q:KM.q + 1, s:0});
  S.km.done = Object.assign({}, S.km.done, {[KM.d]:true}); const t = S.todo.kimeru = S.todo.kimeru || {};
  if (kmAll()){ if (t.st !== 3){ t.st = 3; t.doneAt = todayStr(); } S.km.auto = true; } else if (!(t.st >= 2)) t.st = 2;
  save(); kmGo({v:"top"});
}
Object.assign(ACT, {
  kmOpen: () => kmGo({v:"top"}),
  kmTop: () => kmGo({v:"top"}),
  kmClose: () => { KM = null; S.ui.tab = "koto"; save(); render(false); const e = document.getElementById("kc-kimeru"); if (e) e.scrollIntoView(); },
  kmHaz: () => { KM = null; go("risk", "m-pl-home"); },
  kmD: t => kmGo(kmDone(t.dataset.d) ? {v:"list", d:t.dataset.d} : {v:"q", d:t.dataset.d, q:0, s:0, ed:false}),
  kmEdit: t => kmGo({v:"q", q:+t.dataset.i, s:0, ed:true}),
  kmFwd,
  kmNext: () => { const s = kmQs(KM.d)[KM.q].s[KM.s]; if (s.pr){ setPath(s.pr, "1"); save(); } kmFwd(); },
  kmBack: () => { const Q = kmQs(KM.d); KM.s ? kmGo({s:KM.s - 1}) : KM.ed ? kmGo({v:"list"}) : KM.q ? kmGo({q:KM.q - 1, s:Q[KM.q - 1].s.length - 1}) : kmGo({v:"top"}); },
  kmCopy: t => { setPath(t.dataset.b, kmV(t.dataset.a)); save(); render(true); }
});
