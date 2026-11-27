# KISHROOM SOFT 共通音響ライブラリ 1.0

ZIPをすべて展開して index.html をブラウザで開き、「試聴」を押してください。サーバーやインストールは不要です。WAVの完成品は audio/ 以下にあり、ブラウザ以外のゲームや編集ソフトにも直接取り込めます。

## 収録内容
システム音5、ゲーム効果音6、演出音5、環境音5、BGM7。22,050 Hz・モノラル・16-bit PCM WAV。BGMは各8小節（12〜20秒）。環境音は4〜10秒。ループ素材は波形の両端に短い傾斜を設けています。詳細は catalog.json の用途、秒数、分類、パス、推奨ループを参照してください。

## ゲームへの導入
engine.js と必要なWAVをコピーし、HTMLで engine.js を読み込みます。変数 audio はゲームにつき一度だけ作ります。サンプルのファイルパスはゲームHTMLのURLを基準にします。

```js
const audio = new KishAudio("my-game.audio.v1");
startButton.onclick = async () => {
  await audio.unlock();
  await audio.load("day", "./audio/bgm/day.wav");
  await audio.load("love", "./audio/bgm/love.wav");
  await audio.load("tile", "./audio/game/tile.wav");
  audio.play("day", {bus:"bgm", fade:0.6});
};
```

登録後、audio.play("love",{bus:"bgm",fade:1.2}) で前の曲からクロスフェード。音量は audio.volume("bgm",0.4)、消音は audio.mute(true)。bgm・ambience 各バスは1トラックを切替え、se は重ねて鳴らせます。play の戻り値.stop(秒) で個別フェードアウト。audio.stopAll(秒) で全停止。スマートフォンではユーザー操作の先頭で unlock() を呼び、バックグラウンド復帰で再生が止まったときも次のタップで unlock() を呼んでください。

load は同一オリジンのHTTP配信で同梱素材を読む機能です。オフライン単独HTMLやユーザー選択のファイルには register(id,ArrayBuffer) を使います。試聴画面と sample.html は同梱の再現用合成器からPCMを生成して登録するため、音源取得の通信も不要です。再現用コードを載せないゲームではWAVを使用してください。音量と消音のみをブラウザに記録します。

## ファイル
index.html・studio.js は試聴用。sample.html はBGMと環境音の重ね合わせ、曲切替、連打できるSEの実装例。catalog.js は file:// 用のJSON相当の定義です。synth.js の render(カタログ項目) はRIFF/WAVのバイト配列を返します。全素材の出典と利用方針は RIGHTS.md にまとめています。

## 検証範囲
全28点の生成時にPCMピークとエネルギーを検査。ブラウザ実機の聴感、自動再生解除、連続ループの聴感、端末別のダウンロード操作は未検証です。
