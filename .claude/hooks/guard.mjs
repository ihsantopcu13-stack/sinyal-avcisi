// PreToolUse koruması (Bash + Edit|Write).
// - git push --force / -f ve git reset --hard: engel (exit 2)
// - diğer her git push: engel (exit 2) — push'u kullanıcı terminalden elle yapar
// - .env.local ve tasarim-adim-1.patch yazma/düzenleme: engel (exit 2)
// Her çağrı guard.log'a tarih + komutun ilk 80 karakteri olarak kaydedilir.
// Girdi: stdin'den Claude Code hook JSON'u.
import { appendFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const PROTECTED_FILES = new Set([".env.local", "tasarim-adim-1.patch"]);
const LOG_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "guard.log");
const PROJECT_DIR = process.env.CLAUDE_PROJECT_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

// Bash/PowerShell komutunun ilk 80 karakteri (TOKEN/KEY/SECRET/PASSWORD=değer maskeli)
// ya da Edit/Write için dosya adı yazılır; dosya içeriği asla yazılmaz.
function log(tool, ti) {
  let what =
    tool === "Bash" || tool === "PowerShell"
      ? String(ti.command || "")
          .replace(/\s+/g, " ")
          .slice(0, 80)
          .replace(/(\w*(?:TOKEN|KEY|SECRET|PASSWORD)\w*\s*=\s*)("[^"]*"|'[^']*'|\S+)/gi, "$1***")
      : path.basename(String(ti.file_path || ""));
  try {
    appendFileSync(LOG_FILE, `${new Date().toISOString()}\t${tool}\t${what}\n`);
  } catch {
    // log yazılamazsa koruma yine çalışsın
  }
}

function block(reason) {
  process.stderr.write(`ENGELLENDI: ${reason}\n`);
  process.exit(2);
}

// Komutu ; && || | ve satır sonlarından parçalara ayırıp her parçada
// "git ... <alt komut>" arar (git -C <dizin> push gibi ara seçenekler dahil).
function gitSegments(command, sub) {
  return command
    .split(/;|&&|\|\||\||\r?\n/)
    .map((s) => s.trim().split(/\s+/).map((t) => t.replace(/^["']|["']$/g, "")))
    .filter((tokens) => {
      const g = tokens.findIndex((t) => t === "git" || /[\\/]git(\.exe)?$/i.test(t));
      return g !== -1 && tokens.indexOf(sub, g + 1) !== -1;
    })
    .map((tokens) => tokens.slice(tokens.indexOf(sub)));
}

function checkBash(command) {
  if (command.toLowerCase().includes(".env.local")) block(".env.local komutlarda kullanılamaz.");
  for (const args of gitSegments(command, "reset")) {
    if (args.includes("--hard")) block("git reset --hard yasak (geri alınamaz).");
  }
  const pushes = gitSegments(command, "push");
  for (const args of pushes) {
    if (args.some((a) => a === "-f" || a.startsWith("--force"))) {
      block("git push --force / -f yasak. Force push yapılmaz.");
    }
  }
  if (pushes.length) block("git push engelli: push'u kullanıcı terminalden elle yapar");
  if (gitSegments(command, "commit").length) runTestsBeforeCommit();
}

// git commit öncesi tüm testler çalışır. Biri düşerse commit engellenir.
function runTestsBeforeCommit() {
  const r = spawnSync(process.execPath, ["--test", ...testFiles()], {
    cwd: PROJECT_DIR, encoding: "utf8", timeout: 25000,
  });
  if (r.error || r.status !== 0) {
    const out = ((r.stdout || "") + (r.stderr || "")).trim().split("\n").slice(-15).join("\n");
    block(`testler geçmedi, commit engellendi:\n${out || r.error}`);
  }
}

function testFiles() {
  return readdirSync(path.join(PROJECT_DIR, "tests"))
    .filter((f) => f.endsWith(".test.mjs"))
    .map((f) => path.join("tests", f));
}

function checkFile(filePath) {
  if (!filePath) return;
  const abs = path.resolve(PROJECT_DIR, filePath);
  const name = path.basename(abs).toLowerCase();
  if (PROTECTED_FILES.has(name)) block(`${name} korumalı bir dosya, düzenlenemez.`);
  const rel = path.relative(PROJECT_DIR, abs).split(path.sep).join("/").toLowerCase();
  if (rel.startsWith(".claude/hooks/") || /^\.claude\/settings[^/]*\.json$/.test(rel)) {
    block(`${rel} korumalı (hook/ayar dosyası), elle düzenlenir.`);
  }
}

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let input;
  try {
    input = JSON.parse(raw || "{}");
  } catch {
    if (/"tool_name"\s*:\s*"(?:Bash|PowerShell)"/.test(raw)) {
      block("hook girdisi çözülemedi, komut engellendi (fail-closed).");
    }
    process.exit(0);
  }
  const tool = input.tool_name || "";
  const ti = input.tool_input || {};
  log(tool, ti);
  if (tool === "Bash" || tool === "PowerShell") checkBash(String(ti.command || ""));
  else if (tool === "Edit" || tool === "Write") checkFile(ti.file_path);
  process.exit(0);
});
