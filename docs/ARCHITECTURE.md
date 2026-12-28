# アーキテクチャと分業ガイドライン（Mechanics vs Presentation）

本作 `one-in-360man` は、**「メカニクス・統計・イベント（Antigravity側）」**と**「演出・ビジュアル・サウンド（スマホのMuse側）」**が衝突せずに並行開発できるよう、責務とディレクトリを明確に分離しています。

## ディレクトリ構成と担当境界

```text
one-in-360man/
├── docs/
│   ├── ARCHITECTURE.md          # 本ドキュメント（担当境界・設計方針）
│   ├── PRESENTATION_HOOKS.md    # 演出・ビジュアル・音声用の連携フック仕様
│   ├── REVIEW_LOG.md            # 新規レビュアー＆AIプレイヤーの感想・改善履歴
│   └── research/
│       └── 日本企業の生存率と経営判断分析.txt  # 一次統計リサーチ資料
├── scripts/
│   └── verify-balance.ts        # AIエージェントによる数千社バランス検証 (`npm run verify`)
├── public/                      # 静的アセット（画像・効果音・BGMなどを配置予定）
└── src/
    ├── types/                   # 【メカニクス】データ契約・型定義 (game.ts)
    ├── data/                    # 【メカニクス】業種・マクロ・56イベント・出典データ
    │   ├── archetypes.ts
    │   ├── macros.ts
    │   └── events/              # universal.ts / macro.ts / genres.ts / index.ts
    ├── engine/                  # 【メカニクス】純粋関数シミュレーションエンジン (simulator.ts)
    ├── utils/                   # 【共通】LocalStorage保存など
    ├── components/              # 【UI/演出】画面・カード・モーダル・アニメーション
    └── index.css                # 【UI/演出】デザイントークン（CSS変数）＆レイアウト
```

## 衝突を防ぐためのルール

1. **エンジン（`src/engine/`）とデータ（`src/data/`）はUI非依存の純粋ロジックに保つ**
   - これにより `npm run verify`（Node.jsヘッドレスAI検証）とブラウザUIの両方で同じエンジンが動き、演出変更でゲームバランスが壊れることがありません。
2. **演出・テーマ変更はまず `src/index.css` のCSS変数と `src/components/` で完結させる**
   - もし演出のために新しい状態フラグ（例：「直前に大成功した」「赤字警告中」「マクロ突入直後」等）が必要になった場合は、`docs/PRESENTATION_HOOKS.md` に追記してエンジン側から安全に公開します。
3. **出典・エビデンスの厳格管理**
   - すべての統計・イベント・エンディングには `evidenceLevel: 'primary' | 'calibrated' | 'unknown'` を必須付与し、根拠のない数値を混ぜない運用を徹底します。
