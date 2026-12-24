import { createCanvas } from "canvas";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { spawnSync } from "child_process";

const WIDTH = 1200;
const HEIGHT = 630;
const postsDir = path.join(process.cwd(), "content/posts");
const outDir = path.join(process.cwd(), "public/blog-covers");

function tokenize(text) {
  const result = spawnSync(
    "python3",
    [
      "-c",
      "import json,sys,jieba\nfor w in ['新模型','生成式搜索','少数人','不受控','模型评测','生成式','跨领域']:\n    jieba.add_word(w)\nprint(json.dumps(list(jieba.cut(sys.argv[1], cut_all=False)), ensure_ascii=False))",
      text,
    ],
    { encoding: "utf8" },
  );
  if (result.status !== 0) {
    throw new Error(result.stderr || "jieba failed");
  }
  const words = JSON.parse(result.stdout);
  const tokens = [];
  const glue = /^[，。！？、；：,.!?;:）)」』】》%]+$/;
  const openers = /^[「『（(]+$/;
  for (const word of words) {
    if (!word) continue;
    if (tokens.length && (glue.test(word) || /^[，。！？、；：,.!?;:）)」』】》]/.test(word))) {
      tokens[tokens.length - 1] += word;
      continue;
    }
    if (tokens.length && openers.test(tokens[tokens.length - 1])) {
      tokens[tokens.length - 1] += word;
      continue;
    }
    if (tokens.length && /^[+＋%]$/.test(word) && /[0-9]$/.test(tokens[tokens.length - 1])) {
      tokens[tokens.length - 1] += word;
      continue;
    }
    tokens.push(word);
  }
  return tokens;
}

function wrap(ctx, text, maxWidth) {
  const tokens = tokenize(text);
  const lines = [];
  let line = "";
  let lineTokens = [];
  const flush = () => {
    if (line) lines.push(line);
    line = "";
    lineTokens = [];
  };
  for (const token of tokens) {
    const next = line + token;
    if (line && ctx.measureText(next).width > maxWidth) {
      let breakAt = -1;
      for (let i = lineTokens.length - 1; i >= 0; i -= 1) {
        if (/[，。！？、；：,.!?;:]$/.test(lineTokens[i])) {
          breakAt = i;
          break;
        }
      }
      if (breakAt >= 0 && breakAt < lineTokens.length - 1) {
        lines.push(lineTokens.slice(0, breakAt + 1).join(""));
        lineTokens = lineTokens.slice(breakAt + 1);
        line = lineTokens.join("");
        const retry = line + token;
        if (line && ctx.measureText(retry).width > maxWidth) {
          flush();
          line = token.trimStart();
          lineTokens = [line];
        } else {
          line = retry;
          lineTokens.push(token);
        }
      } else {
        flush();
        line = token.trimStart();
        lineTokens = [line];
      }
    } else {
      line = next;
      lineTokens.push(token);
    }
  }
  if (line) lines.push(line);

  const alone = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return true;
    if (/^[，。！？、；：,.!?;:）)」』】》+＋/]+$/.test(trimmed)) return true;
    return tokenize(trimmed).filter((part) => part.trim()).length <= 1;
  };

  for (let i = 1; i < lines.length; i += 1) {
    while (lines[i] && /^[，。！？、；：,.!?;:）)」』】》+＋]/.test(lines[i].trim()) && lines[i - 1].length > 1) {
      const mark = lines[i].trim()[0];
      lines[i - 1] += mark;
      lines[i] = lines[i].trim().slice(1);
    }
  }

  for (let i = lines.length - 1; i >= 1; i -= 1) {
    while ((alone(lines[i]) || [...lines[i].trim()].length <= 4) && tokenize(lines[i - 1]).length > 1) {
      const prevTokens = tokenize(lines[i - 1]);
      const moved = prevTokens.pop();
      const candidatePrev = prevTokens.join("");
      const candidateNext = moved + lines[i];
      if (!candidatePrev.trim() || ctx.measureText(candidateNext).width > maxWidth) break;
      lines[i - 1] = candidatePrev;
      lines[i] = candidateNext;
    }
  }
  return lines.filter((line) => line.trim());
}

function signalCount(raw) {
  const trend = raw.match(/mode="trend"[\s\S]*?rows=\{\[([\s\S]*?)\]\}/);
  if (trend) return (trend[1].match(/\{\s*keyword:/g) || []).length;
  const heading = raw.search(/^## 本周 \d+ 个信号/m);
  if (heading < 0) return 13;
  const section = raw.slice(heading).split(/\n## /)[0];
  const lines = section.split("\n");
  let rows = 0;
  let inTable = false;
  for (const line of lines) {
    if (line.startsWith("|")) {
      inTable = true;
      if (/^\|\s*-+/.test(line) || line.includes("本期依据")) continue;
      rows += 1;
      continue;
    }
    if (inTable) break;
  }
  return rows || 13;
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
  const title = String(data.title || slug).split("｜")[0];
  let fontSize = 64;
  let lines = [];
  while (fontSize >= 44) {
    ctx.font = `bold ${fontSize}px 'WenQuanYi Micro Hei', sans-serif`;
    lines = wrap(ctx, title, 1070);
    const overflow = lines.some((line) => ctx.measureText(line).width > 1070);
    if (lines.length <= 3 && !overflow) break;
    fontSize -= 4;
  }
  const lineHeight = Math.round(fontSize * 1.28);
  lines.forEach((line, i) => ctx.fillText(line, 64, 190 + i * lineHeight));

  ctx.fillStyle = "#4A4640";
  ctx.font = "40px 'WenQuanYi Micro Hei', sans-serif";
  ctx.fillText(String(data.date || "").replaceAll("-", "."), 64, 500);

  ctx.fillStyle = "#B1422D";
  ctx.font = "36px 'WenQuanYi Micro Hei', sans-serif";
  ctx.fillText(`本周 ${signalCount(raw)} 个跨领域信号`, 64, 560);

  const output = path.join(outDir, `${slug}.png`);
  fs.writeFileSync(output, canvas.toBuffer("image/png"));
  console.log(output);
}
