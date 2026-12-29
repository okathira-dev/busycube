# Busycube の開発ガイド

Busycube はブラウザーの Web API を使って箱を開けるパズルゲームです。
このファイルを共通の開発指示とし、`CLAUDE.md` からも読み込みます。

## 開発と検証

- パッケージ管理は pnpm のみを使います。対応する Node.js と pnpm のバージョンは [package.json](package.json) で確認してください。
- 既存の作業を保ち、変更は依頼の範囲に絞ります。現状の判断はコードと設定を優先し、文書との食い違いを報告してください。
- 認証情報、個人情報、個人用の権限設定、端末固有の絶対パスをコミットしないでください。

変更に該当する検証を組み合わせ、差分と結果を確認します。未実施の検証は理由を添えて報告してください。

| 変更対象 | 検証 |
| --- | --- |
| 文書・開発指示 | `pnpm run docs:lint` と `pnpm run docs:links`。エージェント設定の参照先と機密情報の有無も確認 |
| TypeScript・JavaScript・JSON・CSS・HTML | `pnpm run check`（文書の検査を含む） |
| 振る舞い | `pnpm run test:ci`。ブラウザーでの挙動は必要に応じて `pnpm run test:e2e` でも確認 |
| 依存関係・ビルド設定・配布物 | `pnpm run build` |
| ステージの追加・削除や一覧の変更 | `pnpm run busycube:catalog:update` を実行し、生成差分とステージ索引を確認 |

FSL を扱う場合は [導入・更新手順](.agents/README.md) を参照します。
[公式配布物](skills/) は無改変で維持し、[検出用アダプター](.agents/skills/) に手順を複製しません。
更新時は正本への参照を確認し、対応する `fslc` が利用できれば検証します。

## 実装

- フォーマット、lint、import 整理にはリポジトリの Biome 設定を使います。自動修正後は対象外の変更がないか確認します。
- HTML や実行時生成クラスの誤検知を避けるため `noUnusedClasses` は一括適用しません。新しい Web API を扱うステージのため `useBaseline` は無効に保ち、nursery ルールは実コードで試して個別に採用します。
- 外部パッケージは直接依存に宣言し、根拠のない `any`、型検査の回避、広すぎる型アサーションを避けます。
- MUI の外観は theme、component variant、`styled`、`sx`、`slotProps` の順に適用範囲を検討し、内部の `.Mui*` クラスをグローバルに上書きしません。
- CSS は対象の UI 部品やステージの近くに置き、意味と見た目の両方を共有する場合に共通化します。
- 進捗保存を変更するときは [保存仕様](docs/specifications/progress-schema.md) に従い、既存の IndexedDB、JSON、Google Drive バックアップとの互換性を確認します。

## ステージと Web API

- ステージ固有の定義、文言、実装は `src/stages/S-xxx/` の `manifest.ts`、`locale.ts`、`stage.tsx` にまとめます。
- 達成判定には実際に観測できた API の結果だけを使います。未対応、権限拒否、未観測、タイムアウトを区別し、代替値で成功にしません。
- センサー、メディア、端末識別子などの生データの保存・送信は判定に必要な最小限に抑えます。
- 離脱時にイベントリスナー、タイマー、ストリーム、アニメーションフレーム、Three.js や WebGL の資源を停止・解放します。
- ステージの JSDoc には目的、最初の一手、各 Bxx の実操作・観測値・厳密な成功条件、使用 API、権限・プライバシー、対応環境を記します。共通の確認事項は繰り返しません。
- 各 Bxx の解法はプレイヤーの操作から書き始めます。箱ラベルはアイコン名を基本に、位置自体が特徴的な場合だけ位置を添えます。重複するアイコンの区別に色、ID、操作、正答を足しません。
- `locale.ts` には表示文言と翻訳上の非自明な制約だけを置きます。
- テストには再現可能な fixture を使い、プレイヤーから見た結果を検証します。
- [レビュー方針](docs/notes/stage-review-decisions.md) と [進行記録](docs/notes/stage-review.md) を参照し、台帳を重複させず、決定事項をコードに反映します。
- 人手確認項目を削除せず、実機での確認状況はユーザーの最新報告を優先します。自動テストの成功だけで人手確認済みにはしません。

## 配信と CI

Cloudflare Workers Static Assets と Hono Worker で配信します。静的アセットのヘッダーは [public/_headers](public/_headers)、動的な応答は [Worker](worker/app.ts) で管理し、Service Worker やクライアント側の処理で代替しません。

- [Node.js CI](.github/workflows/node.js.yml) が検査、テスト、ビルド、ブラウザーテストを実行します。
- マージには `build` と `cloudflare-workers-preview` へのデプロイ成功が必要です。fork や Dependabot の PR コードにデプロイ用の認証情報を渡しません。
- Dependabot の Preview は main 側のコードで CI 成果物と PR の最新 SHA を照合し、PR の SHA に Deployment を記録します。
- [本番 Workflow](.github/workflows/deploy-cloudflare-workers.yml) は main の push または main への `workflow_dispatch` でビルドして直接配信します。詳細は [Cloudflare Workers の運用手順](docs/environment-setup/cloudflare-workers.md) を参照してください。
