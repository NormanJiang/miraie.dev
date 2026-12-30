import { existsSync } from "node:fs";
import { preview } from "vite";

if (!existsSync("dist/index.html")) {
  console.error("找不到 dist/index.html，请先运行 npm run build。");
  process.exit(1);
}

const server = await preview({ preview: { host: "127.0.0.1", open: true } });
server.printUrls();
server.bindCLIShortcuts({ print: true });

if (process.stdin.isTTY) {
  // 直接读取 Ctrl+C，避免 cmd.exe 同时收到中断并询问是否终止批处理。
  process.stdin.setRawMode(true);
  process.stdin.on("data", (chunk) => {
    if (chunk.includes("\x03")) void server.close();
  });
  server.httpServer.once("close", () => {
    process.stdin.setRawMode(false);
    process.stdin.pause();
  });
}
