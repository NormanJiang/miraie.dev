import fs from "node:fs";
import { albums, photoPath, photoWidths } from "../content/albums.js";
import { readContent } from "./content.mjs";

function checkAlbum(album) {
  const ids = new Set();
  for (const row of album.rows) {
    if (row.length < 1 || row.length > 3)
      throw Error(`${album.id}: 每行应放 1 至 3 张照片`);
    for (const { id, zh, en } of row) {
      if (!id || ids.has(id)) throw Error(`${album.id}: 照片编号为空或重复 ${id}`);
      ids.add(id);
      if (!zh?.trim() || !en?.trim()) throw Error(`${album.id}/${id}: 请补齐中英文图注`);
      for (const width of photoWidths) {
        const file = "public" + photoPath(album, id, width);
        if (!fs.existsSync(file)) throw Error(`缺少相册图片 ${file}`);
      }
    }
  }
  if (album.cover.length !== 3 || album.cover.some((id) => !ids.has(id)))
    throw Error(`${album.id}: 封面请选用相册里的 3 张照片`);
  return ids.size;
}

try {
  const data = readContent();
  const photos = albums.reduce((sum, album) => sum + checkAlbum(album), 0);
  console.log(
    `内容检查通过，${data.manifest.blog.length} 篇博客、${data.manifest.projects.length} 篇项目记录，共 ${data.files.length} 个语言文件。另有 ${albums.length} 本相册、${photos} 张照片。`,
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
