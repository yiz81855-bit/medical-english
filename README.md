# Medical English · 医学英语工作台

面向临床医学本科生的本地学习应用。单词库以郭莉萍主编的《医学英语词汇学习手册（第 2 版）》为唯一词源，ISBN 978-7-81136-477-4。界面支持按原书 28 章及学科筛选、翻卡评分、错词专项、词素学习、病例和文献阅读。

## 打开学习站

1. 解压应用包。Windows 双击 `Start-Medical-English.cmd`。已有 Node.js 时也可在项目目录运行 `node start-local.mjs`。
2. 用原来的浏览器打开 [本机学习站](http://127.0.0.1:4173/)。继续使用原来的端口，浏览器会沿用已保存的词库和学习记录。
3. 首次使用点「导入本地词库」。把随附的本地 JSON 放在项目文件夹旁，可用「载入本机词库」。也可直接点「选择文件」。已经导入过的用户可重新载入整理包，以补齐已有词条的学习字段。应用保留原有 ID、复习记录、个人笔记和已填写的学习字段。

本地启动只侦听 127.0.0.1。压缩包里有预构建的站点，启动这一构建无需安装 npm 依赖。首次加载并完成 Service Worker 缓存后，学习与词库查询可在断网时继续。发音由浏览器和操作系统提供，离线时优先使用本机美式声库。

词库整理包当前有 3,036 个词条、99 张完整学习卡、15 项词根词缀。其余是可按章复习的基础英中释义，5 条待核片段另列供核对。术语、义项与原书页码可追溯。扩展的临床例句为原创教学材料。当前完整卡覆盖量低于最初的 1,500–2,000 条完整词条目标。

## 学习和交换

- 首页先安排到期卡片，再优先用带音标、解释、搭配与双语例句的完整学习卡。进入章节后，可筛选完整卡或基础释义并从当前范围发起学习。
- 空格翻卡，1–4 对应陌生、模糊、熟悉、轻松。键盘焦点在按钮上时也可用其原生键盘操作。Ctrl 或 ⌘ + K 打开全局查词。
- JSON 词库包适合完整搬运可学习词条与词根，CSV 适合批量编辑，CSV 保留主、附加出处与原书章页归属。需要同时搬运学习记录及待核片段时，用「下载完整备份」。
- Obsidian 支持一词一文件，正文可读并带关联词双链。回导时读取 YAML 属性和「笔记」一节，因此在 Obsidian 中修改术语本身请编辑 YAML。若对应的关联词文件也已导出，双链可直接打开。再次导入同 ID 的 Markdown 沿用原学习进度。
- 词条页可编辑，也可在词库中手动添加有原书页码的新词。同样的规范化英中义项只建一次，附加出处以页码列表储存。
- 原创病例和短篇有双语切换及理解题。划线是已载入词库中的重点词，点击后可查看释义、播放发音或收藏。

## 源码开发

需要 Node.js 24+、pnpm 11。

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm build
```

拥有本地词库文件时，可单独检查词条 ID、重复义项、词素和关联词引用。

```sh
pnpm exec tsx scripts/check-content.ts "/path/to/book-pack.json"
```

| 路径 | 职责 |
| --- | --- |
| `src/core/types.ts`、`chapters.ts` | 词条、来源、原书章节和学习数据类型 |
| `src/core/scheduler.ts`、`db.ts` | FSRS 日程、Dexie 存储、事务化评分、合并更新 |
| `src/core/exchange.ts`、`backup.ts` | JSON、CSV、Markdown 与备份交换 |
| `src/pages`、`src/data/readings.ts` | 学习页面、原创病例与文献短文 |
| `scripts/check-content.ts`、`tests` | 词库结构校验、章节、间隔复习及数据回导的回归测试 |

## 词库结构

`medical-english/terms` 版本 1 的词库包拥有 `isbn`、`terms` 和 `roots`，并可附 `corrections` 和 `pending`。词条的 `id` 是跨版本稳定的义项标识。主要字段有 `en`、`zh`、`ipa`、`definition`、`collocations`、`example`、`translation`、`parts`、`related`、`aliases`、`subjects`、`difficulty`、`page` 和可选的 `sourcePages`、`source`、`frequency`、`note`。临床频率没有经核实数据时留空。

扩库时先确认文字所在书页，再用同一 ID 补齐学习字段。基础 OCR 词条的书页来自识别与匹配，整库尚未逐条作医学审阅。新增原创用法及病例按照教材语境和临床参考核对。发病和患病术语的区分参考 CDC，临床解释与病例用语参考 Merck Manual 和 Cochrane。 [CDC 流行病学资料](https://stacks.cdc.gov/view/cdc/6914) · [Merck Manual Professional](https://www.merckmanuals.com/professional) · [Cochrane Handbook](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-15)

## 学习算法

调度使用 `ts-fsrs` 6.0.1 的 FSRS-7 模型，初始目标保留率 0.90。学习步长为 1 分钟和 10 分钟，重学步长 10 分钟。每次评分原子写入完整卡片状态和复习日志。每日新词目标默认 6 个，达到目标后可继续学习。每轮默认 20 个新词或 12 张到期卡片，首页可切换新词数量，偏好页可自定义。下一轮保留章节、系统与卡片类型筛选，未复习的卡会继续到期。练习错题单独保存，不自动修改 FSRS 日程。已掌握定义为已经进入复习状态且调度间隔达到 21 天。 [FSRS 官方文档](https://open-spaced-repetition.github.io/ts-fsrs/)

## GitHub Pages

仓库自带 `.github/workflows/deploy.yml`。在 GitHub Pages 的 Source 选 GitHub Actions，推送到 `main` 或手动运行工作流。构建从 Pages 配置取得项目子路径，路由使用 URL 片段。公开站点只使用 `dist`，请将 EPUB 和本地整理包留在应用构建之外。部署到新域名或不同端口会使用另一份浏览器存储，可通过备份迁移。

界面借鉴 OpenWords 的翻卡顺序。应用直接使用 React、Vite、Dexie、`ts-fsrs` 等 npm 依赖。首页心脏插图由 ImageGen 生成，提示词为“透明背景的单颗人类心脏前视图，旧式医学图谱铜版蚀刻风格，低饱和铁锈色与暗棕墨线，无文字和标注”，资产位于 `src/assets/heart.webp`。 [Vite 静态部署](https://vite.dev/guide/static-deploy)
