<div align="center">

# 🎼 PaperOrchestra

### **PaperOrchestra マルチエージェントフロー（`google-research/paper-orchestra`）で、あらゆる分野の論文執筆・改訂を原子スナップショット＆スコアゲート付きで実行するスキル**

*一次資料 → アウトライン → 文献検証・図批評 → セクション執筆 → スコアゲート改訂＆自動ロールバック*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blueviolet?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg==)](https://docs.anthropic.com/en/docs/claude-code)
[![bunx でインストール](https://img.shields.io/badge/%E3%82%A4%E3%83%B3%E3%82%B9%E3%83%88%E3%83%BC%E3%83%AB-bunx_|_npx-success?logo=bun)](https://bun.sh)
[![Platform](https://img.shields.io/badge/Platform-Win%20%7C%20Mac%20%7C%20Linux-brightgreen)]()

<br/>

**[English](README.md)** | **[简体中文](README.zh-CN.md)** | **[日本語](README.ja.md)**

<br/>

<p align="center">
  <img src="assets/architecture.svg" alt="PaperOrchestra アーキテクチャ" width="100%" />
</p>

</div>

---

## 🌟 なぜ PaperOrchestra を使うのか？

LLM に長文論文を任せると、未検証の引用が混入したり、数値が実験ログからズレたり、内部チケット番号が本文に漏れたり、改悪したラウンドで前の良い版を失ったりしがちです。

**PaperOrchestra** は [`workflow-template.js`](workflow-template.js) と [`draft_store.py`](draft_store.py) を組み合わせ、**契約駆動・フェイルクローズ・原子ロールバック可能**なパイプラインとして動作します。

### 主な安全・品質ガード

- **単一規範ソース（[`reference.md`](reference.md)）**：分岐・ビルド検証・スコープ・ラベル/数値検査・採否ルールを1ファイルに集約。
- **原子スナップショットストア（[`draft_store.py`](draft_store.py)）**：全編集前に `begin` でライブ digest を照合し、`check-input` / `inventory` で `unlisted_output` を検出、中断時も `restore-pending` で安全に復帰。
- **統一 `NOT_RUN` 停止ルール**：スコアや検査結果が欠損・使用不可なら理由付きで即停止し、フォールバック採点や暗黙修復を行いません。
- **読者視点ゲート**：内部/未定義ラベル検査（`Reader label check`）、`experimental_log.md` への数値トレース（`Number trace check`）、[`storyline-review`](https://github.com/wray-lee/storyline-review) 連携、全スナップショットの直列証拠監査を実施。
- **スコアゲート改訂**：7つの副軸（`1–4`）・総合（`1–10`）・確信度（`1–5`）で判定し、低下・ブロッカー・Reject 時は自動で前タグへ巻き戻します。

---

## 🔄 5ステージ・パイプライン

<p align="center">
  <img src="assets/workflow.svg" alt="PaperOrchestra ワークフロー" width="100%" />
</p>

1. **Stage 0 — 一次資料**（`orchestra/raw_materials/`）：`idea.md`, `experimental_log.md`, `guidelines.md`, `storyline.md`。
2. **Stage 1 — アウトライン**（`outline.json`）：`plotting_plan`, `intro_related_work_plan`, `section_plan`（`citation_hints` と `serves` 付き）。
3. **Stage 2 — 2a 文献 / 2b 図**：cutoff 付きの引用検証・関連研究執筆と、計画図の批評。
4. **Stage 3 — セクション執筆**：正確なログ値と検証済み引用で執筆し、ビルド＆`write` スナップショット取得後にラベル／ストーリーライン検査。
5. **Stage 4 — スコアゲート改訂**：自動リバート付き反復 → `accepted` スナップショット → フォーマット・ビルド・最終ゲート＆直列証拠監査。

---

## 🚀 クイックスタート

### 1. クリーンインストール（`bunx` または `npx`）

**`bunx` を使う場合（推奨）：**
```bash
bunx github:wray-lee/paper-orchestra
```

**`npx` を使う場合：**
```bash
npx github:wray-lee/paper-orchestra
```

> 💡 Stage 3 および最終ゲートで [`storyline-review`](https://github.com/wray-lee/storyline-review) を利用します。まとめて導入するには：
> `bunx github:wray-lee/skills --only paper-orchestra,storyline-review`

<details>
<summary><b>任意のディレクトリにインストール</b></summary>

```bash
bunx github:wray-lee/paper-orchestra --path /custom/path/to/skills/paper-orchestra
```
</details>

インストール後、Claude Code でリロードします：
```
/reload-plugins
```

### 2. 実行方法

プロジェクト契約は `<paper>/orchestra/process.md`（既存は読み取り専用）。Workflow の `scriptPath` に `workflow-template.js` を指定します：

- **必須引数**：`paper`, `orch`（ともに絶対パス）、`run`（実行ごとの安全な固有タグ）、`rules`。
- **主な任意引数**：`build`, `shell`（Windows では `draft_store.py` を Git Bash で実行）、`stages`（既定は全段階；`0–2` はビルド不要、`3–4` は必須）、`cutoff`, `storyline`, `draft_files`, `outputs`, `source_outputs`, `output_dirs`, `intermediates`, `venue`, `storyline_skill`。

---

## 📁 リポジトリ構成

```
paper-orchestra/
├── SKILL.md              # 簡潔な手順・ノブ・起動パラメータ概要
├── reference.md          # 全ルールの単一規範ソース
├── draft_store.py        # 原子スナップショット・ダイジェスト・復元・ビルド検証
├── workflow-template.js  # 多段階 Workflow テンプレート
├── install.ts            # インストーラソース（TypeScript）
├── install.js            # bunx / npx 用コンパイル済みエントリポイント
├── tsconfig.json         # TypeScript コンパイル設定
├── package.json          # CLI・ビルド設定
├── LICENSE               # MIT ライセンス
├── assets/
│   ├── architecture.svg
│   └── workflow.svg
├── README.md             # English documentation
├── README.zh-CN.md       # 简体中文文档
└── README.ja.md          # 日本語ドキュメント
```

---

## 📄 ライセンス

[MIT License](LICENSE) の下で公開されています。

<div align="center">
<sub><a href="https://docs.anthropic.com/en/docs/claude-code">Claude Code</a> 対応 · スナップショット保護＆スコアゲート論文執筆 🎼</sub>
</div>
