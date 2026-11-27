# KISHROOM ADV シナリオ仕様 1.0

書式は UTF-8 JSON。必須フィールドは `schemaVersion: "1.0"`、作品 `id`、開始ノード `start`、`nodes`。ノードはIDで索引する。IDは英数字で始まり、英数字・ピリオド・ハイフン・下線を使用できる。表示文には日本語・改行をそのまま記述できる。

[JSON Schema](../schemas/adv-1.0.schema.json) と [最小サンプル](minimal.adv.json)。Schemaの検証に加え、アプリで遷移先と素材IDの実在を検証する。

| フィールド | 役割と省略時 |
|---|---|
| assets、titles | 素材ID→同梱ファイルの相対パス、素材ID→表示名。初期値は空 |
| initial | フラグ・関係値の初期値。数値・文字列・真偽値。省略時は空 |
| text、kind、speaker | 本文は空文字、kindはnarration、話者名は空。台詞はdialogueを指定 |
| next、end、recall | 次のID、終幕名、回想開始ID。末端にendを指定 |
| window | 会話窓。既定true |
| wait、textAt、holds | ノード最低時間、本文表示開始、文字位置に達してからの追加停止。既定0、0、空。文字数はUnicodeコードポイント |
| events、defaults | ノード固有の演出、全ノード共通演出。既定空。at昇順、同時刻はdefaults→events→配列順 |
| choices | label・nextが必須。ifで表示条件、setで値代入、addで数値加算。set→add順。未定義の加算対象は0。既定は選択肢なし |
| routes | if・nextの配列。選択肢が出ない場合に上から最初の一致を採用。該当なしはnext |

条件は `{"met":true,"trust":{"gte":1,"lte":5}}` のように、全キー一致。数値比較はgteとlte。未定義キーは不一致。非表示の選択肢のみになる可能性がある場面にnextを設定する。関係値は任意で、使わない作品には不要。

## 演出

全時間はミリ秒。at（開始オフセット）とms（変化の継続）は既定0。ノードを切り替えると画面は初期化されるため、時刻0で背景と人物を置く。持続音はcarryを使うと同じ音源を次のノードへ継続できる。

| type | 詳細 |
|---|---|
| background | assetは画像ID。msでクロスフェード、galleryで鑑賞登録 |
| layout | modeはwide/cg/sprite/bust/close/memory/black |
| actor | idは登場者ID。初回はimage必須。同じidをface・imageで更新。x=50、y=0、size=96は画面比率%。face:nullでパーツ解除。瞬きは閉眼差分から短時間後に元に戻す |
| camera | zoom=1、x/y=0、focusX/Y=50。x/yは% |
| grade | presetはdawn/day/dusk/night/memory。brightness=1、blur=0px、saturation=1 |
| fade / shake | opacity（0〜1）、strength（0〜8px。既定2） |
| weather | kindはrain/snow/drops/glimmer/none。strength=.35、speed=1 |
| window | showで表示・非表示 |
| sound | assetは音素材ID。busはbgm/se/ambience/cabin/voice。既定se。bgm・ambience・cabinは既定ループ。msでフェード。action:stopはバスを停止、silenceは全停止 |

cabinは車内音など第2環境トラック。ambienceと同時に流れ、環境音量を共有する。voiceはSE音量を共有する。読み進める押下で未消化の時間演出を完了し、次の押下で次へ。未発火SE・ボイスは早送りで省略。保存復帰はノード先頭から再生する。

## バージョンと移植

新規ファイルには必ず1.0を宣言する。将来の互換性を壊す変更は新バージョンとして識別し、未知の版を黙って読み替えない。旧Cinematicの無版JSONは同じ構造ならバージョン宣言を加え、検証して移植する。Muse側の実データ形式は未受領なので個別変換が必要。各段落と改行、ID、選択肢、遷移を維持して検証する。
