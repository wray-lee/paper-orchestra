<div align="center">

# 🎼 PaperOrchestra

### **Write or revise a research paper in any field with the PaperOrchestra multi-agent flow, backed by atomic snapshots and score-gated refinement**

*Raw Materials → Outline → Verified Literature & Figure Critique → Section Writing → Score-Gated Refinement with Revert*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blueviolet?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg==)](https://docs.anthropic.com/en/docs/claude-code)
[![Install with bunx](https://img.shields.io/badge/Install_with-bunx_|_npx-success?logo=bun)](https://bun.sh)
[![Platform](https://img.shields.io/badge/Platform-Win%20%7C%20Mac%20%7C%20Linux-brightgreen)]()

<br/>

**[English](README.md)** | **[简体中文](README.zh-CN.md)** | **[日本語](README.ja.md)**

<br/>

<p align="center">
  <img src="assets/architecture.svg" alt="PaperOrchestra Architecture" width="100%" />
</p>

</div>

---

## Why PaperOrchestra?

Long-form paper drafting with LLMs breaks down in predictable ways: unverified citations sneak in, numbers drift from experiment logs, internal ticket codes leak into reader-facing prose, builds overwrite source files, and a bad revision round ruins an earlier good draft.

**PaperOrchestra** wraps the multi-agent PaperOrchestra flow (`google-research/paper-orchestra`) in a **strict, contract-driven, fail-closed harness** powered by [`workflow-template.js`](workflow-template.js) and [`draft_store.py`](draft_store.py).

### Key Safety & Quality Guarantees

- **Single source of truth (`reference.md`)**: Every dispatch rule, build check, scope constraint, label/number check, and accept/revert rule is specified once in [`reference.md`](reference.md).
- **Atomic snapshot store (`draft_store.py`)**: Every draft-changing call runs `begin` against a live digest first, pins build inputs with `check-input`, checks pre/post inventories for `unlisted_output`, and restores atomically with `restore` / `restore-pending`.
- **Single `NOT_RUN` stop rule**: Any missing or unusable score, review, or build artifact halts cleanly with its own reason—never repaired silently or replaced by a fallback scorer.
- **Reader-facing gates**: Checks every rendered deliverable for internal/unlisted/before-definition labels (`Reader label check`), traces every research number back to `experimental_log.md` (`Number trace check`), runs [`storyline-review`](https://github.com/wray-lee/storyline-review), and audits every snapshot tag serially.
- **Score-gated refinement**: Scores 7 sub-axes (`1–4`), `Overall` (`1–10`), and `Confidence` (`1–5`). Improvements accept and continue; drops, blockers, or rejects automatically revert to the prior tag.

---

## Five-Stage Pipeline

<p align="center">
  <img src="assets/workflow.svg" alt="PaperOrchestra Workflow" width="100%" />
</p>

1. **Stage 0 — Raw materials** (`orchestra/raw_materials/`): `idea.md`, `experimental_log.md`, `guidelines.md`, and `storyline.md`.
2. **Stage 1 — Outline** (`outline.json`): `plotting_plan`, `intro_related_work_plan`, and `section_plan` with `citation_hints` and storyline `serves` mappings.
3. **Stage 2 — 2a Literature / 2b Figures**: Verified citations (with cutoff bounds) and venue-appropriate Related Work; figure critique across planned plots.
4. **Stage 3 — Section writing**: Drafts sections from the outline with exact log numbers and verified keys, builds, snapshots `write`, and runs label & storyline checks.
5. **Stage 4 — Refinement**: Score-gated revision rounds with automatic revert on drops/blockers, accepted snapshot, formatting, build, and serial final gate + evidence audit.

---

## Quick Start

### 1. Install (`bunx` or `npx`)

**With `bunx` (Recommended):**
```bash
bunx github:wray-lee/paper-orchestra
```

**Or with `npx`:**
```bash
npx github:wray-lee/paper-orchestra
```

> 💡 Stage 3 and final-gate storyline checks use [`storyline-review`](https://github.com/wray-lee/storyline-review) (`<skill_dir>/../storyline-review/SKILL.md` or `args.storyline_skill`). Install both easily with `bunx github:wray-lee/skills --only paper-orchestra,storyline-review`.

<details>
<summary><b>Custom target path</b></summary>

```bash
bunx github:wray-lee/paper-orchestra --path /custom/path/to/skills/paper-orchestra
```
</details>

Then reload plugins in Claude Code:
```
/reload-plugins
```

### 2. Running It

Project rules live in `<paper>/orchestra/process.md` (existing contracts are read-only). Call the Workflow engine with `scriptPath` pointing to `workflow-template.js`:

- **Required args**: `paper`, `orch` (both absolute paths), `run` (safe tag name, unique per invocation), `rules`.
- **Common optional args**: `build`, `shell` (Git Bash on Windows for `draft_store.py`), `stages` (defaults to all; `0–2` need no build, `3–4` do), `cutoff`, `storyline`, `draft_files`, `outputs`, `source_outputs`, `output_dirs`, `intermediates`, `venue`, `storyline_skill`.

---

## Repository Structure

```
paper-orchestra/
├── SKILL.md              # Concise protocol, knobs & invocation overview
├── reference.md          # Single normative source of truth for all rules
├── draft_store.py        # Atomic snapshot, digest, restore & build verification store
├── workflow-template.js  # Multi-stage Workflow orchestration template
├── install.ts            # Clean installer source (TypeScript)
├── install.js            # Compiled CLI entrypoint for bunx / npx
├── tsconfig.json         # TypeScript compiler config
├── package.json          # CLI bin & build configuration
├── LICENSE               # MIT License
├── assets/
│   ├── architecture.svg
│   └── workflow.svg
├── README.md             # English documentation
├── README.zh-CN.md       # 简体中文文档
└── README.ja.md          # 日本語ドキュメント
```

---

## License

Distributed under the [MIT License](LICENSE).

<div align="center">
<sub>Built for <a href="https://docs.anthropic.com/en/docs/claude-code">Claude Code</a> · Snapshot-safe, score-gated research writing 🎼</sub>
</div>
