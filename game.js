#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const os = require("os");
const https = require("https");
const http = require("http");
const util = require("util");

const sleep = util.promisify(setTimeout);
const CONCURRENCY = 5;
const TIMEOUT = 5000;

const color = {
  green: (t) => `\x1b[32m${t}\x1b[0m`,
  red: (t) => `\x1b[31m${t}\x1b[0m`,
  yellow: (t) => `\x1b[33m${t}\x1b[0m`,
  cyan: (t) => `\x1b[36m${t}\x1b[0m`,
};

function checkSubdomain(mainDomain) {
  return new Promise((resolve) => {
    const subUrl = `https://game.${mainDomain}`;
    const client = subUrl.startsWith("https") ? https : http;

    const req = client.get(subUrl, { timeout: TIMEOUT }, (res) => {
      resolve({
        domain: mainDomain,
        url: subUrl,
        status: res.statusCode,
        ok: res.statusCode >= 200 && res.statusCode < 400,
      });
      res.destroy();
    });

    req.on("error", () =>
      resolve({ domain: mainDomain, url: subUrl, status: "error", ok: false })
    );
    req.on("timeout", () => {
      req.destroy();
      resolve({ domain: mainDomain, url: subUrl, status: "timeout", ok: false });
    });
  });
}

async function checkAll(domains) {
  const results = [];
  const queue = [...domains];

  async function worker() {
    while (queue.length) {
      const domain = queue.shift();
      const res = await checkSubdomain(domain);
      results.push(res);

      const statusText = res.ok
        ? color.green(`✅ 可访问`)
        : res.status === "timeout"
        ? color.yellow(`⏱ 超时`)
        : color.red(`❌ 无法访问`);

      console.log(`${statusText}  ${color.cyan(res.url)} (${res.status})`);
      await sleep(100);
    }
  }

  const workers = Array(CONCURRENCY).fill(0).map(worker);
  await Promise.all(workers);
  return results;
}

(async () => {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log("❗ 用法: game-check <domains.txt路径>");
    process.exit(1);
  }

  const inputPath = path.resolve(args[0]);
  if (!fs.existsSync(inputPath)) {
    console.log(`❌ 文件不存在: ${inputPath}`);
    process.exit(1);
  }

  const content = fs.readFileSync(inputPath, "utf8");
  const domains = content.split(/\r?\n/).map((d) => d.trim()).filter(Boolean);

  if (domains.length === 0) {
    console.log("❌ 域名列表为空，请检查文件内容。");
    process.exit(1);
  }

  console.log(`📄 从 ${inputPath} 读取到 ${domains.length} 个域名\n`);

  const results = await checkAll(domains);
  const okCount = results.filter((r) => r.ok).length;

  // 桌面路径
  const desktopPath = path.join(os.homedir(), "Desktop", "result.json");
  fs.writeFileSync(desktopPath, JSON.stringify(results, null, 2), "utf8");

  console.log(`\n📊 检查完成: ${color.green(okCount + " 可访问")} / ${results.length} 总数`);
  console.log(`💾 结果已保存到: ${color.cyan(desktopPath)}`);
})();
