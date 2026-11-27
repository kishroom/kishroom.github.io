# KISHROOM SOFT 共通ゲーム開発基盤 Phase 2

単独版 `KISHROOM-ADV-Studio-offline.html` をブラウザで開き、「デモを始める」で雨の車内を試遊します。「ADV Studio」から場面JSONの読み込み、画像の追加、タイムラインの調整、プレビュー、書き出しができます。

GitHubの開発ブランチ取得後は、リポジトリルートで `python3 -m http.server 4173 --bind 127.0.0.1` を起動し、ブラウザで `http://127.0.0.1:4173/adv.html` を開けます。音源は同梱の相対パスから読みます。単独版は `python3 tools/build.py` で再生成できます。通常の再生にライブラリ追加や外部通信は不要です。

- [共通資産目録](DEVELOPMENT_CATALOG.md)
- [シナリオ1.0仕様](docs/SCENARIO.md)
- [ケンジ向け申し送り](docs/MUSE-HANDOFF.md)
- [素材登録・管理手順](docs/ASSETS.md)
- [検証結果](docs/QA.md)

自動検査は `node tests/check.cjs` と `python3 tools/assets.py`（後者はPillow使用）。JSONを書き出したら同じSchemaとエンジンを使う。開発ブランチのルート index.html は公式サイトの入口なので、共通ツールの入口はadv.html。
