# ケンジへの申し送り

対象は `kishroom/kishroom.github.io` の `cinematic-adv-phase2`。最初にルートの DEVELOPMENT_CATALOG.md を読み、そのコミットのSchema・エンジン・Studioをセットで使用する。音響28点は `audio-library-v1` にある。

## ① 既存13話を載せる

`docs/SCENARIO.md` と `schemas/adv-1.0.schema.json` が契約。 `docs/minimal.adv.json` は絵も音も指定しない最小シナリオ。段落をノードに割り当て、元IDを保持し、本文と改行をそのままtextに入れる。選択肢はlabelとnext、分岐先は既存ノードID。台詞の種別や素材IDの割当は別フィールドで行う。Museの手元の実JSONを比較できていないので、そのまま読める保証はない。

Cinematic v1無版JSONに限り、 `python3 tools/import-cinematic.py old.json new.adv.json` でバージョンを補える。他形式では、このスクリプトと別にマッピングを用意し、旧→新のID対応、原作段落数、全選択肢、全遷移、終幕到達を比較する。未公開本文はローカルか許可された非公開領域で扱う。

試遊ページ adv.html を複製し、 `launchADV(story)` へ検証済みJSONを渡す。演出は下記のように素材IDで指定する。

```json
{"type":"background","asset":"car","at":0,"ms":350}
```

## ② 素材を置いて渡す

`games/<game-id>/assets/images/characters/` に人物PNG、 `.../images/backgrounds/` に背景WebP、 `.../audio/ambience/` にWAV。 `games/rain-car-demo/assets.json` が目録の例。UTF-8だけ書ける場合は先にパスとIDを合意し、バイナリ一式と権利情報を別途渡す。ChatGPT側がBlobとして開発ブランチへ載せたら、同じコミットの目録とファイルを取得する。手順と代替手段は `docs/ASSETS.md`。

StudioではJSONファイルを選ぶと複数ノードの編集対象を切り替えられる。ローカル画像を追加するとJSONに埋め込み、相対パスの素材は展開した配布フォルダ内から解決される。素材を読み込んだ後は「タイムラインに追加」で演出として配置する。
