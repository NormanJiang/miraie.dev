> 写作与内容维护请阅读 [博客与项目更新指南](note_update.md)。

# Personal Digital Garden

站点名称为 `Miraie.dev`，作者为 `Miraie`。右上角的“文/A”菜单可以切换中文和英文。首次打开时，首选语言为中文的浏览器显示中文，其余显示英文。手动选择后，浏览器会记住选择。遇到已失效的旧偏好时，网站重新按浏览器首选语言显示。

翻译文案集中在 `src/i18n.js`，语言菜单组件为 `src/LanguageSwitcher.jsx`。新增固定界面文案时，请同时填写中英文版本。

右上角全站搜索会索引 `content/` 中的 Markdown 文章（标题、摘要、正文、标签）、项目，以及分类介绍与个人资料，结果展示标题和两行匹配上下文。新增内容后自动参与搜索；当前没有独立的文件上传后台。搜索组件为 `src/GlobalSearch.jsx`，索引逻辑为 `src/search.js`。

项目页标题下的搜索框只查找项目板块和项目文章，支持标题、标签和正文关键词。博客和项目列表页按 `/` 可聚焦页面搜索框，清空关键词后恢复原列表。

左下邮件按钮会打开联系方式弹窗，展示邮箱和微信 ID，支持复制、Esc 关闭及背景虚化。联系方式保存在 `profile.email` 和 `profile.wechat`，弹窗组件为 `src/ContactDialog.jsx`。

参考 https://www.taniarascia.com/ 的布局与交互，独立实现的个人网站。未使用 Link.txt 的内容。

## 本地启动

需要 Node.js 20.19+ 或 22.12+。

```powershell
cd G:\MYPAGE
npm.cmd install --cache .npm-cache
npm.cmd run dev
```

浏览器打开终端显示的地址（默认为 http://127.0.0.1:5173）。

## 构建和预览

```powershell
npm.cmd run build
.\preview.bat
```

也可以在构建成功后直接双击 `preview.bat`。它会调用 `scripts/preview.mjs` 并打开浏览器，按一次 Ctrl+C 即可退出。

`dist/` 是构建好的静态网站，可以上传到静态托管服务。使用 hash 路由，不需要服务端路由重写。

## 推送更新

双击根目录的 `git-update.bat`，脚本会执行 `git add .`、`git commit -m "update"` 和 `git push`。运行前请确认项目中所有未被忽略的改动都可以公开，包括新增和删除的文件。推送到 `main` 后，GitHub Actions 会自动构建并部署网站。

任一步骤报错时脚本会停止。如果上次已经提交但推送失败，解决问题后可以再次双击。没有新改动时脚本会跳过提交，直接重试推送。

## 修改内容

- `src/data.js` 保存个人资料、社交链接、博客分类和项目板块。
- `src/Projects.jsx` 显示项目卡片与分类列表。首页和项目页共用相同的两个入口。
- `src/main.jsx`：页面结构、导航、搜索、主题交互。
- `src/styles.css`：配色、排版及响应式布局。
- `index.html`：网页语言、搜索引擎摘要、默认标题。
- `public/favicon.svg` 是左上角的品牌图标和浏览器标签页共用的软盘图标。

每篇文章在 `content/blog/` 或 `content/projects/` 里有一个文件夹，可放 `zh.md` 和 `en.md`。项目原稿加上 `blog: true` 和有序的 `tags` 即可同步到博客。主标签「语言学习」对应 `language-learning`，「MMD」对应 `models-mmd`。当前四篇文章都在 `content/projects/` 维护。

## 相册

在 [content/albums.js](content/albums.js) 里改相册名称、封面、照片顺序和中英文图注。每个 `photo` 依次填写照片编号、中文图注和英文图注。每行放 1 至 3 张照片，手机上按同样顺序排成单列。全站搜索支持相册名称和图注。

相册入口为 `#/albums`。网页图片放在 `public/images/albums/相册ID/`，每张照片保留原构图，分别导出为宽 660、1200、2160 像素的 WebP，例如 `0013-660.webp`。原片留在站外。运行 `npm.cmd run check:content` 可以检查照片编号、图注和文件是否齐全。

## 已实现

首页、文章归档、关键词搜索、分类筛选、文章详情、项目板块及详情、关于页面、深浅色模式、固定粉红强调色、浏览器本地保存主题偏好、移动端导航、键盘焦点与跳至正文。

默认使用浅色主题，手动切换后浏览器会记住选择。网站使用本地汉仪文黑字体。侧栏头像使用根目录的 `Anna Yanami’s Winking Paper Portrait.png`。像素小芽、书本和立方体均使用内联 SVG 绘制。

## 设计来源

布局参考 https://www.taniarascia.com/ 。本站使用固定侧栏、文章列表和像素插图，文章由 Miraie 提供。
