# Hi, I'm Zoe 👋

**AI application & backend engineer** · [Portfolio](https://zoeimport.github.io/) · [中文主页](https://zoeimport.github.io/zh/)

I build Go backends and tools for coding agents. When something breaks, I like to reproduce it with one request, trace it through the system, then replay it against the deployed fix.

我写 Go 后端，也做编程 Agent 的工具。排查问题时，我喜欢拿一条能复现的请求一路追到根因，等修复上线，再用同一条请求验一遍。

## Three questions behind my projects

### What’s worth fetching? · [search-x](https://github.com/ZoeImport/search-x)

I split web search and page reading into two independent Go services. A caller can look through search results before fetching a single page. The reader tries plain HTTP first and only starts Chromium when the page needs it.

### Should this command run? · [pi-auto-classifier](https://github.com/ZoeImport/pi-agent-plugins/tree/main/packages/pi-auto-classifier)

`grep DROP migration.sql` searches a file. It doesn’t drop a table. I built a Pi extension that checks shell commands before execution, using rules for clearly destructive operations and model review for cases where context matters.

### How much context came from cache? · [Token Atlas](https://zoeimport.github.io/token-atlas/)

I built a [static dashboard](https://github.com/ZoeImport/token-atlas) that separates fresh tokens from cache reads. You can explore the totals without seeing prompts, responses, or individual sessions.

---

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ZoeImport/ZoeImport/output/github-contribution-grid-snake-dark.svg" />
  <img alt="A snake tracing my GitHub contribution history" src="https://raw.githubusercontent.com/ZoeImport/ZoeImport/output/github-contribution-grid-snake.svg" />
</picture>
