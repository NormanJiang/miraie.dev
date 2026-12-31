import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import MarkdownIt from "markdown-it";
import sanitizeHtml from "sanitize-html";
import { projectCategories, shelves } from "../src/data.js";
const markdown = new MarkdownIt({ html: true, linkify: true });
const categories = {
  blog: shelves.map(({ id }) => id),
  projects: projectCategories.map(({ id }) => id),
};
export function renderMarkdown(body) {
  let html = sanitizeHtml(markdown.render(body), {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      "img",
      "figure",
      "figcaption",
      "span",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      span: ["lang"],
      code: ["class"],
      th: ["scope", "align"],
      td: ["align"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: (tag, attrs) => ({
        tagName: tag,
        attribs: {
          ...attrs,
          ...(/^https?:/.test(attrs.href || "")
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {}),
        },
      }),
    },
  });
  // Attributes added by transforms are trusted, but retain only safe link targets.
  html = html.replace(
    /<table>/g,
    '<div class="table-scroll" tabindex="0"><table>',
  );
  html = html.replace(/<\/table>/g, "</table></div>");
  return html;
}
export function readContent(root = process.cwd()) {
  const result = { blog: [], projects: [] };
  const search = [];
  const files = [];
  for (const kind of Object.keys(result)) {
    const dir = path.join(root, "content", kind);
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs
      .readdirSync(dir, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name))) {
      if (!entry.isDirectory()) continue;
      const id = entry.name;
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))
        throw Error(
          `content/${kind}/${id}: 文件夹名请只使用小写英文、数字和短横线`,
        );
      const translations = {};
      for (const file of fs
        .readdirSync(path.join(dir, id))
        .filter((f) => f.endsWith(".md"))
        .sort()) {
        const lang = file.slice(0, -3);
        const relative = `content/${kind}/${id}/${file}`;
        if (!["zh", "en"].includes(lang))
          throw Error(`${relative}: 文件名必须是 zh.md 或 en.md`);
        const raw = fs.readFileSync(path.join(root, relative), "utf8");
        let parsed;
        try {
          parsed = matter(raw);
        } catch (error) {
          throw Error(`${relative}: 文件开头的配置格式有误：${error.message}`);
        }
        const data = parsed.data;
        const fail = (msg) => {
          throw Error(`${relative}: ${msg}`);
        };
        if (data.draft !== undefined && typeof data.draft !== "boolean")
          fail("draft 必须为 true 或 false，不能加引号");
        if (data.draft === true) continue;
        for (const key of ["title", "summary"])
          if (typeof data[key] !== "string" || !data[key].trim())
            fail(`请填写 ${key}`);
        if (!parsed.content.trim()) fail("正文不能为空");
        const date = (key) => {
          let v = data[key];
          if (v instanceof Date) v = v.toISOString().slice(0, 10);
          if (
            typeof v !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(v) ||
            Number.isNaN(Date.parse(v)) ||
            new Date(v).toISOString().slice(0, 10) !== v
          )
            fail(`${key} 请填写有效日期 YYYY-MM-DD`);
          return v;
        };
        if (!categories[kind].includes(data.category))
          fail(`category 必须是 ${categories[kind].join("、")} 之一`);
        if (
          data.tags !== undefined &&
          (!Array.isArray(data.tags) ||
            data.tags.some((t) => typeof t !== "string" || !t.trim()))
        )
          fail("tags 请使用文字列表，如 [语言学习, 日语]");
        if (data.blog !== undefined && typeof data.blog !== "boolean")
          fail("blog 必须为 true 或 false，不能加引号");
        if (data.aiGenerated !== undefined && typeof data.aiGenerated !== "boolean")
          fail("aiGenerated 必须为 true 或 false，不能加引号");
        const inBlog = kind === "blog" || data.blog === true;
        if (inBlog) {
          const shelf = shelves.find(({ id }) => id === data.category);
          if (!shelf || data.tags?.[0] !== shelf.label)
            fail(`tags 的第一个标签应为 ${shelf?.label || "已配置的博客主标签"}`);
        }
        const publishedAt = date("publishedAt");
        const meta = {
          id,
          inBlog,
          language: lang,
          title: data.title,
          summary: data.summary,
          path: "/" + relative,
          aiGenerated: data.aiGenerated === true,
          tags: data.tags || [],
          category: data.category,
          publishedAt,
          updatedAt: data.updatedAt ? date("updatedAt") : publishedAt,
        };
        const html = renderMarkdown(parsed.content);
        const images = [...html.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/g)].map(
          (match) => match[1].replaceAll("&amp;", "&"),
        );
        if (kind === "projects") {
          if (data.cover != null && typeof data.cover !== "string")
            fail("cover 请填写图片文件名或路径");
          if (data.coverAlt != null && typeof data.coverAlt !== "string")
            fail("coverAlt 请填写图片说明");
          if (
            data.coverFit != null &&
            !["cover", "contain"].includes(data.coverFit)
          )
            fail("coverFit 请填写 cover 或 contain");
          // A filename in a submitted draft belongs to this project's image folder.
          let cover = data.cover?.trim() || images[0];
          if (cover && !/[\\/:]/.test(cover))
            cover = `/images/projects/${id}/${cover}`;
          if (cover) {
            meta.cover = cover;
            meta.coverAlt = data.coverAlt || "";
            meta.coverFit = data.coverFit || "cover";
            images.push(cover);
          }
        }
        // Check both the list cover and the images in the article.
        const imageDir = path.resolve(root, "public", "images");
        for (const src of new Set(images)) {
          if (/^https?:\/\//.test(src)) continue;
          if (!src.startsWith("/images/"))
            fail("本地图片请使用 /images/ 开头的网站路径");
          const asset = path.resolve(
            root,
            "public",
            "." + decodeURI(src.split(/[?#]/)[0]),
          );
          if (
            !asset.startsWith(imageDir + path.sep) ||
            !fs.statSync(asset, { throwIfNoEntry: false })?.isFile()
          )
            fail(`找不到图片 ${src}`);
        }
        translations[lang] = meta;
        files.push({ path: meta.path, html });
        const plain = sanitizeHtml(html, {
          allowedTags: [],
          allowedAttributes: {},
        })
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/\s+/g, " ")
          .trim();
        search.push({ path: meta.path, text: plain });
      }
      const versions = Object.values(translations);
      if (!versions.length) continue;
      const base = translations.zh || translations.en;
      for (const version of versions)
        for (const key of ["category", "publishedAt", "updatedAt", "inBlog", "aiGenerated"])
          if (version[key] !== base[key])
            throw Error(`content/${kind}/${id}: 各语言版本的 ${key} 必须一致`);
      result[kind].push({ ...base, translations });
    }
  }
  // Both URLs use the same translations, body imports and search text.
  for (const project of result.projects.filter((item) => item.inBlog)) {
    if (result.blog.some(({ id }) => id === project.id))
      throw Error(`content/projects/${project.id}: 与同名博客网址冲突`);
    result.blog.push(project);
  }
  for (const items of Object.values(result)) {
    items.sort(
      (a, b) =>
        b.publishedAt.localeCompare(a.publishedAt) || a.id.localeCompare(b.id),
    );
  }
  return { manifest: result, search, files };
}

export function contentPlugin() {
  let root;
  return {
    name: "local-markdown-content",
    configResolved(config) {
      root = config.root;
    },
    resolveId(id) {
      if (
        [
          "virtual:content",
          "virtual:content-search",
          "virtual:content-bodies",
        ].includes(id)
      )
        return "\0" + id;
    },
    load(id) {
      if (!id.startsWith("\0virtual:content")) return;
      const data = readContent(root);
      if (id === "\0virtual:content")
        return `export default ${JSON.stringify(data.manifest)}`;
      if (id === "\0virtual:content-search")
        return `export default ${JSON.stringify(data.search)}`;
      return `export default {${data.files.map((file) => `${JSON.stringify(file.path)}:()=>import(${JSON.stringify(file.path)})`).join(",")}}`;
    },
    transform(_code, id) {
      if (
        id.endsWith(".md") &&
        id.replaceAll("\\", "/").includes("/content/")
      ) {
        const parsed = matter(fs.readFileSync(id, "utf8"));
        return {
          code: `export default ${JSON.stringify(parsed.data.draft === true ? "" : renderMarkdown(parsed.content))}`,
          map: null,
        };
      }
    },
    configureServer(server) {
      const refresh = (file) => {
        if (
          !file
            .replaceAll("\\", "/")
            .startsWith(path.join(root, "content").replaceAll("\\", "/") + "/")
        )
          return;
        server.moduleGraph.invalidateAll();
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.add(path.join(root, "content"));
      server.watcher.on("add", refresh).on("unlink", refresh);
    },
    handleHotUpdate(ctx) {
      if (ctx.file.replaceAll("\\", "/").includes("/content/")) {
        ctx.server.moduleGraph.invalidateAll();
        ctx.server.ws.send({ type: "full-reload" });
        return [];
      }
    },
  };
}
