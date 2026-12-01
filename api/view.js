import fs from "node:fs";
import path from "node:path";

export default function handler(req, res) {
  const candidates = [
    path.join(process.cwd(), "public", "view.html"),
    path.join(process.cwd(), "dist", "view.html"),
  ];

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      const html = fs.readFileSync(filePath, "utf8");
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).send(html);
    }
  }

  return res.status(404).send("view.html 파일을 찾을 수 없습니다. public/view.html 경로를 확인해 주세요.");
}
