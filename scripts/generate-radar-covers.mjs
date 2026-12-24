import { createCanvas } from "canvas";
import fs from "fs";
import path from "path";
import matter from "gray-matter";

const WIDTH = 1200;
const HEIGHT = 630;
const postsDir = path.join(process.cwd(), "content/posts");
const outDir = path.join(process.cwd(), "public/blog-covers");

function wrap(ctx, text, maxWidth) {
  const chars = [...text];
  const lines = [];
  let line = "";
  for (const ch of chars) {
    const next = line + ch;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = ch;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

const files = fs
  .readdirSync(postsDir)
  .filter((name) => name.startsWith("niche-radar-") && name.endsWith(".mdx"))
  .sort();

for (const file of files) {
  const raw = fs.readFileSync(path.join(postsDir, file), "utf8");
  const { data } = matter(raw);
  const slug = file.replace(/\.mdx$/, "");
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#FAF9F5";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "#B1422D";
  ctx.fillRect(0, 0, WIDTH, 10);

  ctx.fillStyle = "#5C564C";
  ctx.font = "36px 'WenQuanYi Micro Hei', sans-serif";
  ctx.fillText("趋势雷达", 64, 88);

  ctx.fillStyle = "#1C1A17";
  ctx.font = "bold 64px 'WenQuanYi Micro Hei', sans-serif";
  const title = String(data.title || slug).split("｜")[0];
  const lines = wrap(ctx, title, 1070);
  lines.forEach((line, i) => ctx.fillText(line, 64, 190 + i * 82));

  ctx.fillStyle = "#4A4640";
  ctx.font = "40px 'WenQuanYi Micro Hei', sans-serif";
  ctx.fillText(String(data.date || "").replaceAll("-", "."), 64, 500);

  ctx.fillStyle = "#B1422D";
  ctx.font = "36px 'WenQuanYi Micro Hei', sans-serif";
  ctx.fillText("本周 13 个跨领域信号", 64, 560);

  const output = path.join(outDir, `${slug}.png`);
  fs.writeFileSync(output, canvas.toBuffer("image/png"));
  console.log(output);
}
