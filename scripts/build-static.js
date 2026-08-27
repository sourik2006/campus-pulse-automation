/* Build the static Vercel artifact and inject only the public API origin. */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "dist");
const excluded = new Set([".git", ".env", "backend", "campus_pulse.db", "dist", "scripts", "supabase", "tests", "__pycache__"]);

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

function copy(source, target) {
  const stat = fs.statSync(source);
  if (stat.isDirectory()) {
    fs.mkdirSync(target, { recursive: true });
    for (const name of fs.readdirSync(source)) {
      if (!excluded.has(name)) copy(path.join(source, name), path.join(target, name));
    }
  } else {
    fs.copyFileSync(source, target);
  }
}

for (const name of fs.readdirSync(root)) {
  if (!excluded.has(name)) copy(path.join(root, name), path.join(output, name));
}

const apiUrl = (process.env.CAMPUS_PULSE_API_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
fs.writeFileSync(
  path.join(output, "runtime-config.js"),
  `/* Generated during deployment. This value is public. */\nwindow.CAMPUS_PULSE_API_URL = ${JSON.stringify(apiUrl)};\n`,
);
