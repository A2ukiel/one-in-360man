# 演出・ビジュアル連携フック仕様（Muse向け）

スマホの Muse 等でグラフィック・アニメーション・サウンド演出を補強する際にそのまま使える、現在の画面状態・CSS変数・イベント発火ポイントの一覧です。

## 1. 画面遷移（`Screen`）

| 画面ID | コンポーネント | 演出を入れやすいポイント |
| :--- | :--- | :--- |
| `title` | `TitleScreen.tsx` | タイトルロゴ、背景テクスチャ、ジャンルカードのアイコン |
| `founding` | `FoundingCard.tsx` | **開業ガチャ演出**（登記簿・社印スタンプ・難易度バッジ演出） |
| `play` | `CompanyDashboard.tsx` / `TimelineFeed.tsx` / `ActionPanel.tsx` | ピンチ時の赤警告、マクロ発生時の号外バナー、ステータス変動アニメーション |
| `result` | `ResultScreen.tsx` | **エンディング別のハンコ・証書演出**、年商スパークライン、シェア画像化 |

## 2. 演出トリガーに使える主な状態値（`CompanyState`）

- **ピンチ演出**：`stats.cash <= 22` または `stats.health <= 22`（現在 `.play-top.danger-alert` が付与されます）
- **マクロ情勢の背景・雰囲気切替**：`activeMacro?.id`（8種：`pandemic`, `financial_crisis`, `deflation_bust`, `yen_inflation`, `ai_shock`, `labor_shortage`, `inbound_boom`, `regulation_change`）および `tone`（`crisis` / `warning` / `shift` / `boom`）
- **時間差結果の着弾演出**：`lastOutcome?.isDelayedReveal === true`（紫アクセント `.inline-outcome.delayed`）
- **周年記念の祝福演出**：`history` 最新要素の `type === 'milestone'`（3年・5年・10年・20年・30年・50年）
- **エンディング別演出**：`ending.tone`（`bad` / `neutral` / `good` / `legend`）および `ending.type`（全10種）
- **業種ビジュアルスロット**：`archetype.id`（全17業態）または `archetype.genre`（4大ジャンル）

## 3. デザイントークン（`src/index.css` の `:root`）

配色・角丸・フォントは `:root` の CSS カスタムプロパティ（`--bg`, `--surface`, `--ink`, `--accent`, `--good`, `--warn`, `--bad`, `--shift`, `--font-sans`, `--font-mono`）に集約されているため、テーマ全体の雰囲気刷新が最小変更で行えます。
