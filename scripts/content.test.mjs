import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { readContent, renderMarkdown } from "./content.mjs";
import { languages, messages } from "../src/i18n.js";
import { initialLanguage } from "../src/language.js";

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "miraie-content-"));
  t.after(() => {
    if (
      path.dirname(root) === os.tmpdir() &&
      path.basename(root).startsWith("miraie-content-")
    )
      fs.rmSync(root, { recursive: true, force: true });
  });
  return root;
}
function write(
  root,
  language,
  extra = "",
  body = "## Heading\n\nOriginal text",
) {
  const dir = path.join(root, "content/projects/example");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, language + ".md"),
    `---\ntitle: Test\nsummary: Summary\ncategory: language-learning\npublishedAt: "2025-08-12"\nupdatedAt: "2026-11-17"\n${extra}\n---\n${body}\n`,
  );
}
test("automatically discovers translations and excludes draft bodies from search and output", (t) => {
  const root = fixture(t);
  write(root, "zh");
  write(root, "en");

  const data = readContent(root);
  assert.equal(data.manifest.projects.length, 1);
  assert.deepEqual(Object.keys(data.manifest.projects[0].translations), [
    "en",
    "zh",
  ]);
  assert.equal(data.files.length, 2);
  assert.equal(data.search.length, 2);
  write(root, "en", "draft: true", "PRIVATE DRAFT");
  const visible = readContent(root);
  assert.equal(visible.files.length, 1);
  assert.equal(visible.search.length, 1);
  assert.ok(!JSON.stringify(visible).includes("PRIVATE DRAFT"));
  assert.deepEqual(Object.keys(visible.manifest.projects[0].translations), [
    "zh",
  ]);
});
test("only Chinese and English are available, even with an obsolete saved preference", () => {
  assert.deepEqual(
    languages.map(({ code }) => code),
    ["zh", "en"],
  );
  for (const values of Object.values(messages)) assert.equal(values.length, 2);
  assert.equal(initialLanguage("ja", "zh-CN"), "zh");
  assert.equal(initialLanguage("ja", "ja-JP"), "en");
  assert.equal(initialLanguage("en", "zh-TW"), "en");
  assert.equal(initialLanguage("zh", "en-US"), "zh");
});

test("rejects unsupported translations and retired project categories", (t) => {
  const root = fixture(t);
  write(root, "ja");
  assert.throws(() => readContent(root), /zh\.md.*en\.md/);
  fs.unlinkSync(path.join(root, "content/projects/example/ja.md"));
  write(root, "zh");
  const file = path.join(root, "content/projects/example/zh.md");
  const raw = fs.readFileSync(file, "utf8");
  fs.writeFileSync(file, raw.replace("language-learning", "english"));
  assert.throws(() => readContent(root), /language-learning.*models-mmd/);
  fs.writeFileSync(file, raw.replace("language-learning", "models-mmd"));
  assert.equal(readContent(root).manifest.projects[0].category, "models-mmd");
});

test("rejects invalid calendar dates and mismatched translation metadata", (t) => {
  const root = fixture(t);
  write(root, "zh");
  write(root, "en");
  const file = path.join(root, "content/projects/example/en.md");
  let raw = fs.readFileSync(file, "utf8");
  fs.writeFileSync(file, raw.replace("2025-08-12", "2025-02-30"));
  assert.throws(() => readContent(root), /publishedAt/);
  fs.writeFileSync(
    file,
    raw.replace("category: language-learning", "category: models-mmd"),
  );
  assert.throws(() => readContent(root), /category/);
});
test("missing images produce file-specific errors", (t) => {
  const root = fixture(t);
  write(root, "zh", "", "![photo](/images/missing.png)");
  assert.throws(
    () => readContent(root),
    /content\/projects\/example\/zh.md.*missing.png/,
  );
});
test("a project cover is separate from its article and editor-only instructions", (t) => {
  const root = fixture(t);
  const images = path.join(root, "public/images/projects/example");
  fs.mkdirSync(images, { recursive: true });
  fs.writeFileSync(path.join(images, "封面.png"), "fixture");
  write(
    root,
    "zh",
    'cover: "封面.png"\ncoverAlt: "舞台"\ncoverFit: contain\neditorNotes: |-\n  PRIVATE INSTRUCTIONS',
    "![scene](/images/projects/example/scene.png)",
  );
  assert.throws(() => readContent(root), /scene\.png/);
  fs.writeFileSync(path.join(images, "scene.png"), "fixture");
  const data = readContent(root);
  const project = data.manifest.projects[0].translations.zh;
  assert.equal(project.cover, "/images/projects/example/封面.png");
  assert.equal(project.coverAlt, "舞台");
  assert.equal(project.coverFit, "contain");
  assert.doesNotMatch(data.files[0].html, /封面/);
  assert.doesNotMatch(JSON.stringify(data), /PRIVATE INSTRUCTIONS/);
});
test("covers fall back to the first body image and validate explicit files", (t) => {
  const root = fixture(t);
  write(root, "zh", "", "![scene](https://example.com/scene.jpg)");
  const project = readContent(root).manifest.projects[0];
  assert.equal(project.cover, "https://example.com/scene.jpg");
  assert.equal(project.coverFit, "cover");
  write(root, "zh", "cover: /images/missing-cover.jpg");
  assert.throws(() => readContent(root), /example\/zh.md.*missing-cover.jpg/);
  write(root, "zh", "coverFit: stretched");
  assert.throws(() => readContent(root), /coverFit/);
});
test("Markdown preserves tables and language spans while dropping executable content", () => {
  const html = renderMarkdown(
    '| A | B |\n| --- | --- |\n| 1 | 2 |\n\n<span lang="en">example</span><script>alert(1)</script><img src="/images/a.png" onerror="alert(2)"><a href="javascript:alert(3)">bad</a>',
  );
  assert.match(html, /table-scroll/);
  assert.match(html, /<span lang="en">example/);
  assert.doesNotMatch(html, /onerror|javascript:|<script|alert\(/);
});
