const catalog = [
  {
    "id": "select",
    "category": "system",
    "name": "選択",
    "seconds": 0.11,
    "file": "audio/system/select.wav",
    "loop": false,
    "variant": 0,
    "use": "カーソル移動"
  },
  {
    "id": "confirm",
    "category": "system",
    "name": "決定",
    "seconds": 0.27,
    "file": "audio/system/confirm.wav",
    "loop": false,
    "variant": 1,
    "use": "メニュー確定"
  },
  {
    "id": "cancel",
    "category": "system",
    "name": "キャンセル",
    "seconds": 0.23,
    "file": "audio/system/cancel.wav",
    "loop": false,
    "variant": 2,
    "use": "前の画面へ戻る"
  },
  {
    "id": "warn",
    "category": "system",
    "name": "警告",
    "seconds": 0.45,
    "file": "audio/system/warn.wav",
    "loop": false,
    "variant": 3,
    "use": "残量低下"
  },
  {
    "id": "notify",
    "category": "system",
    "name": "通知",
    "seconds": 0.65,
    "file": "audio/system/notify.wav",
    "loop": false,
    "variant": 4,
    "use": "新着メッセージ"
  },
  {
    "id": "hit",
    "category": "game",
    "name": "打撃",
    "seconds": 0.25,
    "file": "audio/game/hit.wav",
    "loop": false,
    "variant": 0,
    "use": "近接攻撃の命中"
  },
  {
    "id": "damage",
    "category": "game",
    "name": "ダメージ",
    "seconds": 0.43,
    "file": "audio/game/damage.wav",
    "loop": false,
    "variant": 1,
    "use": "被弾の反動"
  },
  {
    "id": "shot",
    "category": "game",
    "name": "射撃",
    "seconds": 0.24,
    "file": "audio/game/shot.wav",
    "loop": false,
    "variant": 2,
    "use": "架空のパルス発射"
  },
  {
    "id": "tile",
    "category": "game",
    "name": "牌",
    "seconds": 0.16,
    "file": "audio/game/tile.wav",
    "loop": false,
    "variant": 3,
    "use": "打牌・卓への着地"
  },
  {
    "id": "score",
    "category": "game",
    "name": "得点",
    "seconds": 0.52,
    "file": "audio/game/score.wav",
    "loop": false,
    "variant": 4,
    "use": "スコア加算"
  },
  {
    "id": "item",
    "category": "game",
    "name": "アイテム獲得",
    "seconds": 0.74,
    "file": "audio/game/item.wav",
    "loop": false,
    "variant": 5,
    "use": "報酬を拾う"
  },
  {
    "id": "win",
    "category": "cue",
    "name": "勝利",
    "seconds": 1.8,
    "file": "audio/cue/win.wav",
    "loop": false,
    "variant": 0,
    "use": "対戦勝利"
  },
  {
    "id": "lose",
    "category": "cue",
    "name": "敗北",
    "seconds": 2.1,
    "file": "audio/cue/lose.wav",
    "loop": false,
    "variant": 1,
    "use": "敗戦リザルト"
  },
  {
    "id": "clear",
    "category": "cue",
    "name": "クリア",
    "seconds": 2.3,
    "file": "audio/cue/clear.wav",
    "loop": false,
    "variant": 2,
    "use": "ステージ達成"
  },
  {
    "id": "level",
    "category": "cue",
    "name": "レベルアップ",
    "seconds": 1.45,
    "file": "audio/cue/level.wav",
    "loop": false,
    "variant": 3,
    "use": "成長の通知"
  },
  {
    "id": "title",
    "category": "cue",
    "name": "タイトルジングル",
    "seconds": 3.1,
    "file": "audio/cue/title.wav",
    "loop": false,
    "variant": 4,
    "use": "冒頭ロゴ"
  },
  {
    "id": "rain",
    "category": "ambience",
    "name": "雨",
    "seconds": 8,
    "file": "audio/ambience/rain.wav",
    "loop": true,
    "variant": 0,
    "use": "雨夜の屋外"
  },
  {
    "id": "wind",
    "category": "ambience",
    "name": "風",
    "seconds": 10,
    "file": "audio/ambience/wind.wav",
    "loop": true,
    "variant": 1,
    "use": "木々のざわめき"
  },
  {
    "id": "cabin",
    "category": "ambience",
    "name": "車内",
    "seconds": 8,
    "file": "audio/ambience/cabin.wav",
    "loop": true,
    "variant": 2,
    "use": "停車中の低い機械音"
  },
  {
    "id": "steps",
    "category": "ambience",
    "name": "足音",
    "seconds": 4,
    "file": "audio/ambience/steps.wav",
    "loop": true,
    "variant": 3,
    "use": "一定の歩調"
  },
  {
    "id": "room",
    "category": "ambience",
    "name": "室内",
    "seconds": 8,
    "file": "audio/ambience/room.wav",
    "loop": true,
    "variant": 4,
    "use": "静かな空調"
  },
  {
    "id": "day",
    "category": "bgm",
    "name": "日常",
    "seconds": 16,
    "file": "audio/bgm/day.wav",
    "loop": true,
    "variant": 0,
    "use": "会話・探索"
  },
  {
    "id": "tension",
    "category": "bgm",
    "name": "緊張",
    "seconds": 12,
    "file": "audio/bgm/tension.wav",
    "loop": true,
    "variant": 1,
    "use": "潜入・待機"
  },
  {
    "id": "sorrow",
    "category": "bgm",
    "name": "悲哀",
    "seconds": 20,
    "file": "audio/bgm/sorrow.wav",
    "loop": true,
    "variant": 2,
    "use": "回想・別れ"
  },
  {
    "id": "battle",
    "category": "bgm",
    "name": "戦闘",
    "seconds": 12,
    "file": "audio/bgm/battle.wav",
    "loop": true,
    "variant": 3,
    "use": "戦闘ループ"
  },
  {
    "id": "comic",
    "category": "bgm",
    "name": "コミカル",
    "seconds": 14,
    "file": "audio/bgm/comic.wav",
    "loop": true,
    "variant": 4,
    "use": "軽快な掛け合い"
  },
  {
    "id": "retro",
    "category": "bgm",
    "name": "レトロゲーム",
    "seconds": 12,
    "file": "audio/bgm/retro.wav",
    "loop": true,
    "variant": 5,
    "use": "アーケード風ステージ"
  },
  {
    "id": "love",
    "category": "bgm",
    "name": "恋愛",
    "seconds": 18,
    "file": "audio/bgm/love.wav",
    "loop": true,
    "variant": 6,
    "use": "二人の会話"
  }
];