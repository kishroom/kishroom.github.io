# KISHROOM SOFT 共通開発資産目録

更新 2026-11-27。開発を始めるときは用途に合う行のブランチと版を確認する。

| 資産・版 | 保存場所・参照先 | 用途と依存・仕様 | 動作確認と制約 | 権利・更新 |
|---|---|---|---|---|
| 公式サイト | [main](https://github.com/kishroom/kishroom.github.io/tree/main) | KISHROOM SOFTの案内、静的HTML/CSS | Phase 2のマージ・公開対象外 | スタジオ管理、Phase 2変更なし |
| 共通音響・Audio Studio 1.0 | [audio-library-v1](https://github.com/kishroom/kishroom.github.io/tree/audio-library-v1)、本ブランチ shared/audio/ | 同梱WAV・標準Web Audio。試聴は上流index.html。catalog.jsonが用途・秒数 | Museで全28音源のファイル検証済みと報告。デモで雨・車内の2点を再利用 | 上流RIGHTS.md。基準a650dc5、Phase 2で車内トラックの互換対応 |
| ADVシナリオ仕様1.0 | [仕様](docs/SCENARIO.md)、[Schema](schemas/adv-1.0.schema.json)、[最小例](docs/minimal.adv.json) | UTF-8 JSON、Draft 2020-12、演出は任意 | Schema適合と参照検査。Muse独自形式は要変換 | Phase 2で定義 |
| Cinematic ADV Engine Phase 2 | shared/adv-engine/、shared/effects/、shared/audio/ | ADV進行・画面・音響。標準ブラウザ、シナリオ1.0 | 自動検査と実機範囲は docs/QA.md | 共通開発用途。Phase 1の実装を流用 |
| KISHROOM ADV Studio Phase 2 | adv.html、tools/adv-studio/ | JSON入出力、時間・画像・演出編集。オフラインHTMLも配布 | 任意ローカル素材は対応形式・1点8MBまで。分岐の編集はJSON側 | Phase 2で読込とカメラ位置編集を追加 |
| 雨が止むまで 1.0 | games/rain-car-demo/、adv.html | 本開発専用のオリジナルデモ。画像とループ音、分岐 | 閉眼・視線・微笑は動作確認用図版。実作品移植とは別 | docs/ASSETS.md、Phase 2で追加 |
| 素材台帳・移行補助1.0 | tools/assets.py、tools/import-cinematic.py、games/rain-car-demo/assets.json | メタデータ・欠落検査と旧Cinematic向けバージョン補完。開発機にPython/Pillow | 外部形式には個別マッピングが必要 | Phase 2で追加 |

共通資産の開発ブランチは [cinematic-adv-phase2](https://github.com/kishroom/kishroom.github.io/tree/cinematic-adv-phase2)。Phase 2で変更したパスは開発領域に限定。配信環境へ反映するときは制作者の確認を受ける。
