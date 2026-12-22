<div align="center">

# 🎼 PaperOrchestra

### **基于 PaperOrchestra 多 Agent 流程的通用科研论文撰写与修订工作流：带原子快照、构建审计与评分门控回滚**

*原始材料 → 大纲 → 核验文献与图表批评 → 分节撰写 → 评分门控迭代与自动回滚*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blueviolet?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg==)](https://docs.anthropic.com/en/docs/claude-code)
[![通过 bunx 安装](https://img.shields.io/badge/%E5%AE%89%E8%A3%85%E6%96%B9%E5%BC%8F-bunx_|_npx-success?logo=bun)](https://bun.sh)
[![Platform](https://img.shields.io/badge/Platform-Win%20%7C%20Mac%20%7C%20Linux-brightgreen)]()

<br/>

**[English](README.md)** | **[简体中文](README.zh-CN.md)** | **[日本語](README.ja.md)**

<br/>

<p align="center">
  <img src="assets/architecture.svg" alt="PaperOrchestra 架构图" width="100%" />
</p>

</div>

---

## 🌟 为什么需要 PaperOrchestra？

用大模型写长篇论文最容易翻在五个地方：编造/错配引用、数字和实验日志对不上、内部工单代号漏进正文、构建脚本顺手改写了源文件、以及一轮越改越差把之前的好版本覆盖掉。

**PaperOrchestra** 把 `google-research/paper-orchestra` 多 Agent 流程装进了一套**合同驱动、Fail-closed、可原子回滚**的工程框架里，核心由 [`workflow-template.js`](workflow-template.js) 和 [`draft_store.py`](draft_store.py) 协同完成。

### 核心保障机制

- **单一规范源（[`reference.md`](reference.md)）**：所有调度分支、构建校验、范围控制、标签/数字检查与接受/回滚规则只在这里定义一次。
- **原子快照存储（[`draft_store.py`](draft_store.py)）**：每次改稿前先跑 `begin` 核对实时 digest；构建前后用 `check-input` 和 `inventory` 拦截 `unlisted_output`；回滚通过原子重命名完成并支持 `restore-pending` 续跑。
- **统一的 `NOT_RUN` 停机规则**：任何缺失或不可用的评分、审查或构建产物都会带原因直接停下，绝不兜底补打分或静默修复。
- **面向读者的硬门禁**：检查渲染成品中的内部/未定义代号（`Reader label check`）、把所有研究数字追溯回 `experimental_log.md`（`Number trace check`）、联动 [`storyline-review`](https://github.com/wray-lee/storyline-review)，并在最后串行审计所有快照标签与交付物哈希。
- **评分门控迭代**：对 7 个子维度（`1–4`）、总分（`1–10`）和置信度（`1–5`）打分——涨分接受继续，掉分、阻断或 Reject 自动回滚到上一标签。

---

## 🔄 五阶段流水线

<p align="center">
  <img src="assets/workflow.svg" alt="PaperOrchestra 流程图" width="100%" />
</p>

1. **阶段 0 — 原始材料**（`orchestra/raw_materials/`）：`idea.md`、`experimental_log.md`、`guidelines.md`、`storyline.md`。
2. **阶段 1 — 大纲规划**（`outline.json`）：`plotting_plan`、`intro_related_work_plan`、`section_plan`，含 `citation_hints` 与主线 `serves` 映射。
3. **阶段 2 — 2a 文献 / 2b 图表**：按 `cutoff` 核验引用并撰写对应期刊要求的 Related Work；逐图评审 `plotting_plan`。
4. **阶段 3 — 分节撰写**：严格按大纲、日志精确数值与核验引用撰写，构建并打 `write` 快照，过标签与主线检查。
5. **阶段 4 — 评分门控精修**：带自动回滚的迭代轮次 → `accepted` 快照 → 排版构建 → 最终门禁与串行证据审计。

---

## 🚀 快速上手

### 1. 一行命令洁净安装（`bunx` 或 `npx`）

**使用 `bunx`（推荐）：**
```bash
bunx github:wray-lee/paper-orchestra
```

**或者用 `npx`：**
```bash
npx github:wray-lee/paper-orchestra
```

> 💡 阶段 3 与终审的主线检查会调用 [`storyline-review`](https://github.com/wray-lee/storyline-review)，建议一键装好这一对：
> `bunx github:wray-lee/skills --only paper-orchestra,storyline-review`

<details>
<summary><b>指定自定义安装路径</b></summary>

```bash
bunx github:wray-lee/paper-orchestra --path /custom/path/to/skills/paper-orchestra
```
</details>

装好后在 Claude Code 中重载插件：
```
/reload-plugins
```

### 2. 调用方式

项目合同放在 `<paper>/orchestra/process.md`（已有合同只读）。通过 Workflow 调用 `workflow-template.js`：

- **必填参数**：`paper`、`orch`（均为绝对路径）、`run`（每次运行唯一的安全标签名）、`rules`。
- **常用可选参数**：`build`、`shell`（Windows 下 `draft_store.py` 走 Git Bash）、`stages`（默认全部；`0–2` 无需构建，`3–4` 需要）、`cutoff`、`storyline`、`draft_files`、`outputs`、`source_outputs`、`output_dirs`、`intermediates`、`venue`、`storyline_skill`。

---

## 📁 仓库结构

```
paper-orchestra/
├── SKILL.md              # 精简协议、合同旋钮与调用说明
├── reference.md          # 所有规则的唯一权威规范源
├── draft_store.py        # 原子快照、Digest、恢复与构建核验工具
├── workflow-template.js  # 多阶段 Workflow 编排模板
├── install.ts            # 安装脚本源码（TypeScript）
├── install.js            # 编译后的 bunx / npx 入口文件
├── tsconfig.json         # TypeScript 编译配置
├── package.json          # CLI 与构建配置
├── LICENSE               # MIT 开源协议
├── assets/
│   ├── architecture.svg
│   └── workflow.svg
├── README.md             # English documentation
├── README.zh-CN.md       # 简体中文文档
└── README.ja.md          # 日本語ドキュメント
```

---

## 📄 开源协议

基于 [MIT License](LICENSE) 开源。

<div align="center">
<sub>专为 <a href="https://docs.anthropic.com/en/docs/claude-code">Claude Code</a> 打造 · 原子快照护航，评分门控精修 🎼</sub>
</div>
