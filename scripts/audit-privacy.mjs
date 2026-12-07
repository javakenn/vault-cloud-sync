import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";

// A pattern audit complements review; it cannot prove that arbitrary text is non-personal.
const patterns = [
  ["local home path", /\/(?:Users|home)\/[^\s/]+\//],
  ["local machine email", /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.local\b/i],
  ["GitHub access token", /gh[pousr]_[A-Za-z0-9]{30,}/],
  ["private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["database connection string", /postgres(?:ql)?:\/\/[^\s]+/],
];
const privatePaths =
  /(^|\/)(?:\.data|\.obsidian|backups)(\/|$)|(^|\/)(?:\.env(?:\..*)?|\.dev\.vars(?:\..*)?|wrangler\.local\.jsonc)$|\.(?:pem|key)$/;
const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });
let findings = 0;
function check(label, body) {
  for (const [name, expression] of patterns) {
    if (expression.test(body)) {
      console.error(`${label}: ${name}`); // Never echo the matched value.
      findings++;
    }
  }
}
const names = git("ls-files", "-z").split("\0").filter(Boolean);
for (const name of names) {
  if (privatePaths.test(name) && name !== ".env.example") {
    console.error(`${name}: private configuration path`);
    findings++;
  }
  if (
    name !== "scripts/audit-privacy.mjs" &&
    name !== "scripts/audit-release.mjs"
  ) {
    check(name, await readFile(name, "utf8"));
  }
}
if (process.argv.includes("--history")) {
  const commits = git("rev-list", "--all").trim().split("\n").filter(Boolean);
  const seen = new Set();
  for (const commit of commits) {
    const metadata = git("show", "-s", "--format=%an%n%ae%n%cn%n%ce", commit);
    check(`commit ${commit.slice(0, 8)}`, metadata);
    for (const row of git("ls-tree", "-r", commit).trim().split("\n")) {
      if (!row) continue;
      const [entry, name] = row.split("\t");
      const [, type, object] = entry.split(" ");
      if (privatePaths.test(name) && name !== ".env.example") {
        console.error(
          `commit ${commit.slice(0, 8)}: private configuration path`,
        );
        findings++;
      }
      if (type !== "blob" || seen.has(object)) continue;
      seen.add(object);
      if (
        name === "scripts/audit-privacy.mjs" ||
        name === "scripts/audit-release.mjs"
      )
        continue;
      check(`history ${name}`, git("cat-file", "blob", object));
    }
  }
  console.log(
    `Checked ${commits.length} reachable commits and ${seen.size} unique blobs.`,
  );
}
console.log(
  `Privacy pattern audit: ${findings} findings. Review screenshots, release assets and public profile separately.`,
);
process.exitCode = findings ? 1 : 0;
