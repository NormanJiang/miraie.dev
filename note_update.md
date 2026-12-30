# 更新博客和项目

## 用 update 交稿

1. 在 `update` 里复制 [文章模板](<update/(不要清理)文章模板.md>)，改成自己的文件名。博客和项目共用这份模板。
2. 用中文填写必填项，写好正文。选填项可以留空。配图与稿件放在一起。
3. 写好后告诉我文件名。我会按分类整理成网站需要的格式，移除编辑备注，检查预览，再将稿件归入 `content/blog` 或 `content/projects`。

放进 `update` 的稿件不会自动发布。这里的「上线」指更新本地网站、构建并预览。对外发布需要另行说明。

## 1. 先找到要改的文件

```text
MYPAGE/
├─ update/                          交稿用的 Markdown 和配图
├─ content/
│  ├─ blog/                         博客
│  │  ├─ a-place-on-the-web/zh.md
│  │  ├─ learning-in-public/zh.md
│  │  ├─ small-details/zh.md
│  │  └─ slow-weekend/zh.md
│  └─ projects/                     项目记录
│     ├─ jlpt-n2-review/
│     │  ├─ zh.md
│     │  └─ en.md
│     └─ pte-review/
│        ├─ zh.md
│        └─ en.md
├─ public/images/projects/          项目配图和成绩图
├─ preview.bat                      打开本地构建预览
└─ note_update.md                   这份说明
```

每个文件夹对应一篇文章，`zh.md` 是中文，`en.md` 是英文。只写其中一种语言也可以。

## 2. 修改已有内容

例如，要修改 PTE 中文复盘，打开 [content/projects/pte-review/zh.md](content/projects/pte-review/zh.md)。修改正文后按 **Ctrl + S** 保存。如果更新了开头的 `updatedAt`，记得把同一文件夹里的英文版日期改成相同的值。

在 VS Code 中按 **Ctrl + Shift + V** 可以预览 Markdown。要看网站里的实际排版，请按第 8 节操作。每次构建都会重新生成 `dist`，请在 `content` 里改原文。

## 3. 向「语言学习」或「模型与MMD」添加项目

首页和项目页都会显示这两个板块。项目会按发布日期从新到旧排列。

| 项目板块 | `category` | 板块地址 |
| --- | --- | --- |
| 语言学习 | `language-learning` | `#/projects/language-learning` |
| 模型与MMD | `models-mmd` | `#/projects/models-mmd` |

例如，想在「模型与MMD」发布一篇制作记录，可以新建 `content/projects/first-model/zh.md`，复制以下模板并换成自己的内容。

```markdown
---
title: "我的第一个模型"
summary: "记录模型的造型、材质和灯光设置。"
category: models-mmd
publishedAt: "2026-12-30"
updatedAt: "2026-12-30"
cover: "cover.png"
coverAlt: "模型的正面效果"
coverFit: cover
draft: false
---

在这里介绍作品。

## 制作过程

写下制作步骤和遇到的问题。

## 最终效果

可以在这里插入成品图。
```

这篇记录的网址是 `#/project/first-model`。文件夹名只用小写英文字母、数字和短横线，发布后改名会让原链接失效。发布后，板块里的空白提示会自动换成文章列表。

上面的例子需要把 `cover.png` 放到 `public/images/projects/first-model/`。没有单独封面时可以删除 `cover`、`coverAlt` 和 `coverFit` 三行，列表会优先使用正文第一张图片。正文也没有图片时显示板块插画。

| 字段 | 填写方法 |
| --- | --- |
| `title` | 标题，建议使用英文双引号包围 |
| `summary` | 列表和搜索里显示的简介 |
| `category` | 上方表格中的项目代码，或第 4 节中的博客代码 |
| `publishedAt` | 首次发布日期，格式为 `"YYYY-MM-DD"` |
| `updatedAt` | 最近修改日期，省略时沿用发布日期 |
| `cover` | 项目列表封面，可填该项目图片目录里的文件名或以 `/images/` 开头的路径 |
| `coverAlt` | 描述图片的简短文字，方便使用屏幕阅读器的读者 |
| `coverFit` | `cover` 居中铺满，`contain` 完整显示并用白底留边 |
| `draft` | `true` 隐藏，`false` 显示，不加引号 |

## 4. 新增一篇博客

在 `content/blog` 新建文件夹，如 `my-weekend`，然后创建 `zh.md`：

```markdown
---
title: "我的周末"
summary: "散步、阅读和一些新的想法。"
category: life
publishedAt: "2026-11-17"
updatedAt: "2026-11-17"
icon: "☕"
tags: [生活, 阅读]
draft: false
---

今天想记录一些屏幕之外的事情。

## 散步

在这里写你的故事。

## 阅读

在这里写你的读书感想。
```

博客分类沿用现有四个分类：

| 网站分类 | `category` |
| --- | --- |
| 从基础开始 | `learning` |
| 深入探索 | `building` |
| 动手创造 | `making` |
| 代码之外 | `life` |

`icon` 是文章列表的小图标，可以换成一个 emoji。`tags` 是标签列表，用英文逗号分隔。博客按发布日期从新到旧排列，新增年份的文章也会正常显示。网址是 `#/post/my-weekend`。

## 5. 维护中英文版本

在同一文件夹内把 `zh.md` 复制为 `en.md`，然后翻译标题、简介和正文。两个文件的 `category`、`publishedAt`、`updatedAt` 必须一致。图片可以共用，也可以分别指定。

网站不会自动翻译新文章。缺少某个语言版本时会展示现有版本并说明原因。某个文件设为 `draft: true` 时，该版本不会加入搜索和构建结果。要整篇撤下，需将两个版本都设为草稿。

## 6. 图片、表格和其他常用写法

### 插入图片

1. 将图片复制到 `public/images`，可以在里面再建一个子文件夹，比如 `my-weekend`。
2. 假设图片实际位置为 `public/images/my-weekend/park.jpg`，在正文写：

```markdown
![公园散步时拍下的树木](/images/my-weekend/park.jpg)

图片说明：周末在公园拍摄。
```

注意：文章里的路径从 `/images/` 开始，不要写 `G:\...`，也不要包含 `public`。文件名、扩展名、大小写都要对应。建议图片文件名使用英文，不要只把 Notion 临时下载地址粘进去，因为那类地址可能过期。

### 表格

```markdown
| 练习项目 | 我的发现 | 下一步 |
| --- | --- | --- |
| 听力 | 容易漏掉词尾 | 对照原文复听 |
| 口语 | 停顿偏多 | 先练短句 |
```

### 标题、加粗、列表、引用、链接

```markdown
## 一个小节

### 小节里的小标题

这是 **加粗的重点**，这是 *斜体*。

- 无序列表第一项
- 无序列表第二项

1. 第一步
2. 第二步

> 引用或提醒文字。

[点击查看参考资料](https://example.com/)

---
```

正文从 `##` 开始即可，页面已经根据 `title` 显示了文章大标题。最后的 `---` 在正文里表示分隔线；只有文件最开头的两条 `---` 用来包围配置。

## 7. 成绩图与个人资料

PTE 和 JLPT N2 的四张成绩图保存在 `public/images/projects`。正文和图表里的数字需要分别更新。如需重新生成成绩图，修改 `scripts/create-score-charts.mjs` 中的分数后运行 `node scripts/create-score-charts.mjs`。这个命令会覆盖现有的四张成绩图。

个人资料和社交链接在 `src/data.js`，菜单文案在 `src/i18n.js`。

## 8. 保存以后，怎么在网页上看到

在 VS Code 菜单中选择“终端 → 新建终端”，确认终端位置是 `G:\MYPAGE`。

**日常边写边看，推荐使用开发预览：**

```powershell
npm.cmd run dev
```

打开终端显示的 Local 地址，通常是 `http://127.0.0.1:5173/`。保存、增加或删除文章文件后，页面会自动刷新。这个终端要保持运行；结束时按 **Ctrl + C**。

**使用 `preview.bat` 预览正式构建**

先在终端执行：

```powershell
npm.cmd run build
```

看到构建成功后，再双击 `preview.bat`，或刷新已打开的 `http://127.0.0.1:4173/`。修改 Markdown 后需要重新构建，按一次 **Ctrl + C** 可退出预览。

需要只检查内容格式时：

```powershell
npm.cmd run check:content
```

第一次在一台新电脑上使用项目，先执行 `npm.cmd install` 安装依赖，然后再启动。

这些操作更新本地网站，不会自动上传到 GitHub 或发布到互联网。

## 9. 常见问题

| 现象 | 优先检查 |
| --- | --- |
| 新文章没出现 | 文件位置、文件名和 `draft`，以及是否已重新构建 |
| 项目进了错误板块 | 检查两个版本的 `category` 是否一致，参考第 3 节 |
| 报错指出某个 `.md` 文件 | 根据提示检查引号、分类代码和日期格式 |
| 找不到图片 | 文件是否在 `public/images`，Markdown 路径是否从 `/images/` 开始 |
| 修改中文后英文没变 | 两个语言文件独立保存，需要分别编辑 |
| 只想临时隐藏英文版 | 将 `en.md` 的 `draft` 设为 `true`，然后重新构建 |
