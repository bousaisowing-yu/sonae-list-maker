/* ===== 使い方 ===== */
/* 短く、4つの順だけ。くわしい説明は、それぞれの画面に書く。ボタンの名前を変えたら、ここも直す */
const HELP_STEPS = [
  ["data", "わが家のデータを入れる", "わが家に合った備えが増えます。"],
  ["koto", "備えるコトを進める", "できたら、チェックを入れます。"],
  ["mono", "備えるモノをそろえる", "そろえたら、チェックを入れます。"],
  ["export", "印刷する", "防災手帳などのPDFができます。"]
];
/* ===== 参考にした資料 =====
   使い方の一番下に、閉じた形で出す。載せるのは、元のページを開いて確かめた物だけ。
   ［発行者, 資料の名前, 年（分からない時は空）, 場所］。項目の文を直して資料が変わったら、ここと SRC_DATE も直す */
const SRC_DATE = "2026年12月";
const SOURCES = [
  ["災害のリスク・避難", [
    ["気象庁", "津波発生と伝播のしくみ", "", "https://www.jma.go.jp/jma/kishou/know/jishin/tsunami/generation.html"],
    ["気象庁", "高潮（解説の資料）", "2022年", "https://www.jma.go.jp/jma/kishou/know/expert/pdf/r3_text/r3_takashio.pdf"],
    ["国土交通省 北海道開発局", "外水氾濫・内水氾濫", "", "https://www.hkd.mlit.go.jp/sp/kasen_keikaku/e1lg9o000000h7xn-att/e1lg9o000000h80v.pdf"],
    ["国土交通省", "下水道による浸水対策", "", "https://www.mlit.go.jp/mizukokudo/sewerage/crd_sewerage_tk_000117.html"],
    ["国土交通省", "土砂災害防止法に基づく取り組み", "2013年", "https://www.mlit.go.jp/river/sabo/dosyahou_torikumi/130129/130129_sankoshiryo2.pdf"],
    ["国土交通省", "液状化現象について", "", "https://www.mlit.go.jp/toshi/toshi_fr1_000010.html"],
    ["中央防災会議", "大規模地震防災・減災対策大綱", "2014年", "https://www.bousai.go.jp/jishin/pdf/daikibo.pdf"],
    ["国土地理院", "地形分類（自然災害と地形の表）", "", "https://www.gsi.go.jp/bousaichiri/lc_configuration.html"],
    ["政府広報オンライン", "「レベル4」までに危険な場所から全員避難", "2026年", "https://www.gov-online.go.jp/article/202607/entry-11422.html"],
    ["内閣府", "避難情報に関するガイドライン", "2026年", "https://www.bousai.go.jp/oukyu/hinanjouhou/r3_hinanjouhou_guideline/pdf/hinan_guideline_r8_3.pdf"],
    ["気象庁", "津波から身を守るために", "", "https://www.jma.go.jp/jma/kishou/know/jishin/tsunami_bosai/"],
    ["消防庁", "防災気象情報・避難情報等に基づく避難行動（風水害編）", "", "https://www.fdma.go.jp/relocation/e-college/cat63/cat38/cat69/2-33.html"],
    ["NTT東日本", "災害用伝言ダイヤル（171）", "", "https://www.ntt-east.co.jp/saigai/voice171s/intro.html"]]],
  ["家族で決めておくこと", [
    ["内閣府", "「ぼうさい」66号（家族の防災会議）", "2011年", "https://www.bousai.go.jp/kohou/kouhoubousai/h23/66/special_01.html"],
    ["内閣府", "一日前プロジェクト「釜石市の小学4年生の男の子の話」", "2014年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/thh26021.html"],
    ["内閣府", "一日前プロジェクト「釜石市の小学4年生の女の子の話」", "2014年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/thh26004.html"],
    ["内閣府", "一日前プロジェクト「釜石市の60代の女性の話」", "2014年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/thh26013.html"],
    ["内閣府", "一日前プロジェクト「福岡市の50代の女性の話」", "2008年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/ksh19003.html"],
    ["内閣府", "一日前プロジェクト「福岡市の消防団員の話」", "2011年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/ksh23009.html"],
    ["内閣府", "一日前プロジェクト「三条市の40代の女性の話」", "2008年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/cbh19019.html"],
    ["内閣府", "一日前プロジェクト「宮津市の30代の女性の話」", "2008年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/kkh20001.html"],
    ["内閣府", "一日前プロジェクト「宇治市の70代の男性の話」", "2014年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/kkh26003.html"],
    ["内閣府", "東日本大震災を踏まえた検討事項整理（避難行動についての調査）", "2012年", "https://www.bousai.go.jp/jishin/tsunami/hinan/2/pdf/2-3.pdf"],
    ["内閣府", "津波避難対策の検討の報告", "2012年", "https://www.bousai.go.jp/jishin/tsunami/hinan/pdf/report.pdf"],
    ["熊本市", "令和8年熊本地震の検証（第二弾）", "2026年", "https://www.city.kumamoto.jp/kiji00372512/3_72512_up_64v45vak.pdf"],
    ["文部科学省", "東日本大震災における学校等の対応等に関する調査", "2012年", "https://www.mext.go.jp/a_menu/kenko/anzen/__icsFiles/afieldfile/2012/07/12/1323511_1.pdf"],
    ["文部科学省", "水害リスクを踏まえた学校施設の水害対策の手引", "2023年", "https://www.mext.go.jp/content/20230530-mxt_bousai-000030037_10.pdf"],
    ["長野県教育委員会", "学校の、災害の時の対応", "", "https://www.pref.nagano.lg.jp/kyoiku/hokenko/hoken/gakkoanzen/documents/taiorei.pdf"],
    ["消防庁", "消防白書 平成23年版（帰れなかった人）", "2011年", "https://www.fdma.go.jp/publication/hakusho/h23/cat-2/5/577.html"],
    ["内閣府", "首都圏で帰れなくなった人への対策の資料", "2011年", "https://www.bousai.go.jp/jishin/syuto/kitaku/pdf/dai1kai/shiryo1.pdf"],
    ["国土交通省", "土砂災害から身を守るために", "", "https://www.mlit.go.jp/river/sabo/pdf/miwomamorutameni.pdf"],
    ["国土技術政策総合研究所", "台風0416号高潮による家屋・公益施設の被害の状況（国総研資料 第268号）", "", "https://www.nilim.go.jp/lab/bcg/siryou/tnn/tnn0268pdf/ks026804.pdf"],
    ["江戸川区", "水害の時の避難", "", "https://www.city.edogawa.tokyo.jp/e007/bosaianzen/bosai/kanrenmap/hazardmap/suigaihinan.html"],
    ["川崎市", "内水氾濫の時の行動", "", "https://www.city.kawasaki.jp/601/cmsfiles/contents/0000117/117867/naisui.pdf"],
    ["横浜市", "広域避難場所", "", "https://www.city.yokohama.lg.jp/bousai-kyukyu-bohan/bousai-saigai/map/koiki/koiki.html"],
    ["消防庁", "消防の動き 2024年10月号（輪島市の火事）", "2024年", "https://www.fdma.go.jp/publication/ugoki/items/rei_0610_14.pdf"]]],
  ["家の中・建物・火事", [
    ["東京消防庁", "地震 その時10のポイント", "", "https://www.tfd.metro.tokyo.lg.jp/lfe/bou_topic/jisin/point10.html"],
    ["東京消防庁", "家具類の転倒・落下・移動防止対策ハンドブック", "2024年", "https://www.tfd.metro.tokyo.lg.jp/content/000010472.pdf"],
    ["国土交通省", "国土交通白書 2021（阪神・淡路大震災）", "2021年", "https://www.mlit.go.jp/hakusyo/mlit/r02/hakusho/r03/html/n1122000.html"],
    ["国土交通省", "新築住宅の住宅性能表示制度ガイド", "2015年", "https://www.mlit.go.jp/common/001114500.pdf"],
    ["国土交通省", "マンション耐震化マニュアル", "2014年", "https://www.mlit.go.jp/common/001086801.pdf"],
    ["内閣府・消防庁・経済産業省", "大規模地震時の電気火災の発生抑制に関する検討会 報告書について", "", "https://www.bousai.go.jp/jishin/syuto/denkikasaitaisaku/pdf/gaiyou_houkoku.pdf"],
    ["消防庁", "感震ブレーカー", "", "https://www.fdma.go.jp/relocation/html/life/yobou_contents/earthquake-sensitive_breaker/index.html"],
    ["消防庁", "住宅用火災警報器Q＆A", "", "https://www.fdma.go.jp/relocation/html/life/yobou_contents/qa/"],
    ["マニュアル編集会議", "住宅用火災警報器の適正な設置と維持管理マニュアル", "2013年", "https://www.fdma.go.jp/relocation/html/life/yobou_contents/materials/pdf/21_kasaikeihou_manual.pdf"]]],
  ["備えるモノ", [
    ["厚生労働省", "日本人の食事摂取基準（2025年版）", "", "https://www.mhlw.go.jp/content/10904750/001734207.pdf"],
    ["首相官邸", "災害への備え 事前にできること", "", "https://www.kantei.go.jp/jp/headline/bousai/sonae.html"],
    ["消防庁", "非常用持出品チェックシート", "", "https://www.fdma.go.jp/relocation/bousai_manual/too/pdf/mocidashi.pdf"],
    ["農林水産省", "災害時に備えた食品ストックガイド", "", "https://www.maff.go.jp/j/zyukyu/foodstock/chapter07.html"],
    ["環境省", "熱中症環境保健マニュアル", "2014年", "https://www.wbgt.env.go.jp/pdf/envman/full.pdf"],
    ["富山県", "令和6年能登半島地震に係る県民アンケート調査 報告書", "2024年", "https://www.pref.toyama.jp/documents/42925/kenminankehoukokusyo.pdf"],
    ["ウェザーニュース", "非常用持ち出し袋のチェックリスト", "", "https://weathernews.jp/s/gensai/handbook/page1-5.html"]]],
  ["事例（本当にあった話）", [
    ["内閣府", "一日前プロジェクト「気仙沼市 40代 男性 漁協職員の話」", "2013年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/thh25055.html"],
    ["内閣府", "一日前プロジェクト「相模原市 30代 男性の話」", "2012年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/kth24055.html"],
    ["内閣府", "一日前プロジェクト「宮古市 40代 男性 鉄道会社職員の話」", "2013年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/thh25005.html"],
    ["内閣府", "一日前プロジェクト「福島県新地町 70代 女性の話」", "2013年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/thh25059.html"],
    ["国土交通省", "「自助」「共助」「公助」連携により難を逃れた事例（佐賀県鹿島市）", "", "https://www.mlit.go.jp/river/sabo/200914_R2.7gouu_hinanjirei.pdf"],
    ["内閣府", "平成30年7月豪雨を踏まえた水害・土砂災害からの避難のあり方について 参考資料2（倉敷市真備町の現地調査）", "2018年", "https://www.bousai.go.jp/kaigirep/chuobou/jikkoukaigi/13/pdf/shiryo5.pdf"],
    ["内閣府", "一日前プロジェクト「石巻市の70代の男性の話」", "2008年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/thh20012.html"],
    ["内閣府", "一日前プロジェクト「東松島市の50代の女性の話」", "2008年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/thh20022.html"],
    ["内閣府", "一日前プロジェクト「栗原市の60代の男性の話」", "2010年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/thh22006.html"],
    ["内閣府", "一日前プロジェクト「仙台市の40代の男性の話」", "2012年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/thh24003.html"],
    ["内閣府", "一日前プロジェクト「仙台市の30代の男性の話」", "2012年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/thh24009.html"],
    ["内閣府", "一日前プロジェクト「新地町の60代の女性の話（いつものバッグ）」", "2013年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/thh25065.html"],
    ["内閣府", "一日前プロジェクト「新地町の60代の女性の話（炊き出し）」", "2013年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/thh25076.html"],
    ["内閣府", "一日前プロジェクト「新地町の60代の女性の話（介護用のおむつ）」", "2013年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/thh25072.html"],
    ["内閣府", "一日前プロジェクト「宮古市の消防団員の話」", "2013年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/thh25027.html"],
    ["内閣府", "一日前プロジェクト「淡路市の50代の男性の話」", "2009年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/kkh21014.html"],
    ["内閣府", "一日前プロジェクト「穴水町の60代の女性の話」", "2008年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/cbh20003.html"],
    ["内閣府", "一日前プロジェクト「輪島市の60代の女性の話」", "2008年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/cbh20007.html"],
    ["内閣府", "一日前プロジェクト「松江市の60代の女性の話」", "2012年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/cgh24085.html"],
    ["内閣府", "一日前プロジェクト「川口市の40代の男性の話」", "2012年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/kth24057.html"],
    ["内閣府", "広報誌「ぼうさい」第64号（釜石市の中学校の話）", "2011年", "https://www.bousai.go.jp/kohou/kouhoubousai/h23/64/special_01.html"],
    ["内閣府", "一日前プロジェクト「清須市の60代の女性の話（トイレ）」", "2011年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/cbh23010.html"],
    ["内閣府", "一日前プロジェクト「倉敷市の40代の女性の話」", "2020年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/2020014.html"],
    ["内閣府", "一日前プロジェクト「北海道の80代の男性の話」", "2022年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/2022001.html"],
    ["内閣府", "一日前プロジェクト エピソード集（能登半島地震の話）", "2026年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/pdf/ichinichi_web2025.pdf"],
    ["消防庁", "住宅用火災警報器の奏功事例", "", "https://www.fdma.go.jp/relocation/html/life/yobou_contents/qa/pdf/05-6_shiryou.pdf"],
    ["消防庁", "住宅用火災警報器の奏功事例（富山市など）", "", "https://www.fdma.go.jp/relocation/html/life/yobou_contents/info/notice_08_zoukangou_2302.pdf"],
    ["製品評価技術基盤機構（NITE）", "震災に伴う電気ストーブからの出火", "", "https://www.nite.go.jp/data/000059911.pdf"],
    ["内閣府", "避難所におけるトイレの確保・管理ガイドライン", "2016年", "https://www.bousai.go.jp/taisaku/hinanjo/pdf/1604hinanjo_toilet_guideline.pdf"],
    ["障害者放送協議会", "災害時における放送・通信のありかたに関する要望書", "2012年", "https://www8.cao.go.jp/shougai/suishin/seisaku_iinkai/k_12/pdf/0428-s1.pdf"],
    ["厚生労働科学研究", "東日本大震災における発達障害（児）者のニーズと有効な支援のあり方に関する研究", "", "https://www.rehab.go.jp/application/files/9916/5053/4232/h24-1.pdf"],
    ["内閣府", "一日前プロジェクト「倉敷市の40代の女性の話（人工呼吸器）」", "2020年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/2020013.html"],
    ["内閣府", "一日前プロジェクト「熊本市の40代の女性の話（お産）」", "2020年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/2020004.html"],
    ["環境省", "東日本大震災における被災動物対応記録集", "2013年", "https://www.env.go.jp/nature/dobutsu/aigo/2_data/pamph/h2508c/full.pdf"]]],
  ["赤ちゃん・妊娠中の人", [
    ["NPO法人 MAMA-PLUG", "あかちゃんとママを守る防災ノート", "", "https://www.bousai.go.jp/kaigirep/kentokai/hinanzyokakuho/wg_situ/pdf/dai3kaisankou4.pdf"],
    ["こども家庭庁", "避難所等で生活している妊産婦、乳幼児の支援のポイント", "2023年", "https://www.cfa.go.jp/assets/contents/node/basic_page/field_ref_resources/23d4d14b-12f4-439a-9b22-64671504c7c9/59350f92/20230105_23d4d14b-12f4-439a-9b22-64671504c7c9_15.pdf"],
    ["内閣府", "一日前プロジェクト「乳幼児に必要なもの」", "2012年", "https://www.bousai.go.jp/kyoiku/keigen/ichinitimae/kth24029.html"],
    ["内閣府", "在宅・車中泊避難者等の支援の手引き", "2024年", "https://www.bousai.go.jp/taisaku/shien/pdf/tebiki.pdf"],
    ["日本乳業協会", "育児用粉ミルクを溶かす水のQ＆A", "", "https://nyukyou.jp/dairyqa/2107_219_403/"],
    ["日本産科婦人科学会", "妊娠高血圧症候群", "", "https://www.jsog.or.jp/citizen/5709/"],
    ["国立成育医療研究センター", "妊娠高血圧症候群", "", "https://www.ncchd.go.jp/hospital/sickness/children/037.html"],
    ["日本血栓止血学会誌", "産科領域の血栓・出血への対応，臨床的な側面から（安達知子）", "2021年", "https://www.jstage.jst.go.jp/article/jjsth/32/5/32_2021_JJTH_32_5_582-593/_html/-char/ja"]]],
  ["高齢の人・障害や病気のある人", [
    ["宮崎市", "要配慮者防災行動マニュアル", "", "https://www.city.miyazaki.miyazaki.jp/life/fire_department/occurrence/228573.html"],
    ["羽咋市", "要配慮者のための 防災行動マニュアル", "2023年", "https://www.city.hakui.lg.jp/material/files/group/11/koudou-hairyosya.pdf"],
    ["神戸市", "住宅用火災警報器（補助警報装置）", "", "https://www.city.kobe.lg.jp/a10878/bosai/shobo/bouka/jyuukeiki/index.html"],
    ["内閣府", "避難行動要支援者の避難行動支援に関する取組指針", "2021年", "https://www.bousai.go.jp/taisaku/hisaisyagyousei/pdf/sanko2-02.pdf"],
    ["静岡県", "災害時要配慮者支援の手引き", "2021年", "https://www.pref.shizuoka.jp/_res/projects/default_project/_page_/001/013/768/saigaiji.pdf"],
    ["東京都心身障害者福祉センター", "目の不自由な方のための防災マニュアル", "", "https://www.fukushi.metro.tokyo.lg.jp/shinsho/saigai/saigaimanual/menofujiyuu.files/Bousai10.25-2.html"],
    ["東京都心身障害者福祉センター", "耳の不自由な方のための災害時初動行動マニュアル", "2013年", "https://www.fukushi.metro.tokyo.lg.jp/shinsho/saigai/saigaimanual/choukaku.files/choukaku-2.html"],
    ["京都府", "避難所のユニバーサルデザインに向けた取組ガイドライン（内部障害のある人）", "2013年", "https://www.pref.kyoto.jp/fukushi-hinan/documents/3-5.pdf"],
    ["新宿区保健所", "精神障害者保健福祉手帳をお持ちの方へ（大地震への備え）", "", "https://www.city.shinjuku.lg.jp/content/000436481.pdf"],
    ["厚生労働省の研究班", "災害時難病患者個別支援計画を策定するための指針（改訂版）", "2022年", "https://www.bousai.go.jp/taisaku/hisaisyagyousei/pdf/r4_sanko02.pdf"],
    ["国立障害者リハビリテーションセンター", "もしものときのために、そなえておきたいこと", "2026年", "https://www.city.nagoya.jp/_res/projects/default_project/_page_/001/016/627/saigai.pdf"],
    ["認知症介護研究・研修東京センター", "避難所でがんばっている認知症の人・家族等への支援ガイド", "", "https://www.dcnet.gr.jp/pdf/earthquake/support_guide.pdf"],
    ["認知症の人と家族の会", "認知症の人の家族に向けた、災害の備えの冊子（令和7年度の事業）", "", "https://www.pref.aichi.jp/uploaded/attachment/611256.pdf"],
    ["厚生労働省", "熊本地震の避難所での、心身の機能の低下の予防と認知症の人への支援（事務連絡）", "2026年", "https://www.mhlw.go.jp/content/001742615.pdf"],
    ["内閣府", "「避難生活支援」リーダー／サポーター研修テキスト", "2025年", "https://www.bousai.go.jp/kyoiku/bousai-vol/pdf/r7kensyu.pdf"],
    ["新潟県", "災害時の口腔ケアについて", "2025年", "https://www.pref.niigata.lg.jp/sec/kenko/disaster-oral-care.html"],
    ["立命館大学 障害学生支援室", "障害学生等の災害時対応ハンドブック", "", "https://www.ritsumei.ac.jp/drc/common/file/publication/saigaijitaiou-handbook.pdf"],
    ["東京都", "ヘルプマーク", "", "https://www.fukushi.metro.tokyo.lg.jp/shougai/shougai_shisaku/helpmark.html"]]],
  ["ペット", [
    ["環境省", "人とペットの災害対策ガイドライン", "2026年", "https://www.env.go.jp/nature/dobutsu/aigo/2_data/saigai_guide_pet/r08_05/mat02.pdf"],
    ["NPO法人 人と動物の共生センター", "ペット防災", "", "https://human-animal.jp/actions/pet-bousai"]]],
  ["職場・帰宅", [
    ["大阪府", "社員と会社を守る防災ガイド", "2025年", "https://www.pref.osaka.lg.jp/documents/27/kigyobosai_guide070401.pdf"],
    ["東京都", "東京都帰宅困難者対策ハンドブック", "2023年", "https://www.bousai.metro.tokyo.lg.jp/content/kitakukonnansya-handbook/original.pdf"],
    ["堺市", "堺市帰宅困難者対策ガイドライン", "2016年", "https://www.city.sakai.lg.jp/kurashi/bosai/kojo/kitakukonnan.files/02.pdf"]]]
];
const sourcesBox = () => `<details class="srcbox" id="sec-src"><summary>参考にした資料</summary>
    <p>資料をもとに、防災Sowingがまとめました。内容は、${SRC_DATE}に確認した物です。資料を作った所が、このアプリをすすめている物ではありません。</p>
    ${SOURCES.map(([h, l]) => `<h3>${h}</h3><ul>${l.map(([o, t, y, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a><small>${esc(o)}${y ? "・" + y : ""}</small></li>`).join("")}</ul>`).join("")}</details>`;
function screenHelp(){
  return pageHead("使い方", "この順に進めます。")
  + `<div class="stack">${HELP_STEPS.map(([tab, t, d], i) => `<button class="hpstep" data-act="tab" data-tab="${tab}"><i>${i + 1}</i><span><b>${t}</b><small>${d}</small></span><u aria-hidden="true">›</u></button>`).join("")}</div>
  <button class="linkbtn" data-act="inOpen">はじめの説明を、もう一度見る</button>
  <section class="card stack"><h2 class="band">入力した内容</h2><ul class="hplist">
    <li>${ex("自動で保存されます", "この端末の中だけに残り、" + (FS_ON ? "自分で「家族に送る」を押した時のほかは、外に送られません。" : "外には送られません。"))}</li>
    <li>${ex("ブラウザのデータを消すと、入力も消えます", "心配な時は、ホームの一番下の「使い方・このアプリについて」を開いて、「ファイルに残す」を押してください。")}</li>
    <li>${ex("スマホを替えた時", "ホームの一番下の「使い方・このアプリについて」を開いて、「ファイルから戻す」を押します。前のスマホで残したファイルを選ぶと、元に戻ります。")}</li></ul><button class="linkbtn" data-act="pickImp">メモに残した文字から戻す</button></section>
  <section class="card stack"><h2 class="band">困った時</h2>${consultBox()}</section>
  ${sourcesBox()}`;
}
