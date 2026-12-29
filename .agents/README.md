# FSL Skill adapters

FSL のスキル本文、参照資料、UI メタデータの正本は [公式配布物](../skills/) です。Codex は [検出用アダプター](skills/) を通じて各スキルを読み込みます。共通の開発指示は [AGENTS.md](../AGENTS.md) にまとめています。

各アダプターの`SKILL.md`は、検出に必要な`name`と`description`、対応する正本への参照、利用先リポジトリに存在しない上流パスの解釈だけを持ちます。ワークフロー指示や参照資料をアダプターへ複製しないでください。

## FSL

[ymm-oss/fsl](https://github.com/ymm-oss/fsl) のリリース `v4.12.0` から、次の公式Skillを導入しています。

- `fsl`: FSL構文、検証、修復ループの共通知識
- `fsl-business`: ビジネスフロー、統制、KPI
- `fsl-requirements`: 要件、受入条件、禁止フロー、NFR
- `fsl-design`: 設計仕様と要件へのrefinement
- `fsl-design-review`: 設計レビューと契約適合性
- `fsl-delivery`: businessから実装適合性までの一貫した進行
- `fsl-from-code`: 実装から仕様を抽出する分析
- `fsl-requirements-document`: 仕様から要件文書の生成・検査
- `fsl-verify`: 検証手順、結果解釈、証明範囲の報告

`skills/`は、公式`v4.12.0` Releaseのチェックサム付き`fsl-skills.tar.gz`から導入した無改変の配布物です。更新時は`fslc`と同じFSL ReleaseのSkill bundleを検証してから`skills/fsl*`をまとめて交換し、正本の`name`または`description`が変わった場合だけアダプターのfrontmatterを同期します。正本へローカル指示を追加しないでください。

正本内の `docs/`、`examples/`、`specs/`、`schemas/` は上流 FSL ソースツリーのパスです。これらを利用先のパスと混同しないための注記はアダプター側で管理します。

ネイティブCLIはリポジトリに含めません。各開発環境に同じリリースの `fslc` をインストールし、`fslc --version` で確認してください。
