import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const version = process.env.RELEASE_TAG ?? "0.0.0";
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

const targetDir = "dist";
const packagedDirs = ["src", "icons"];
const manifestTemplate = "manifest.template.json";

if (!versionPattern.test(version)) {
    throw new Error(`Version ${version} must use N.N.N without a suffix`);
}

const manifest = JSON.parse(readFileSync(manifestTemplate, "utf8"));
manifest.version = version;

rmSync(targetDir, { recursive: true, force: true });
for (const dir of packagedDirs) {
    cpSync(dir, `${targetDir}/${dir}`, { recursive: true });
}
writeFileSync(`${targetDir}/manifest.json`, JSON.stringify(manifest, null, 4));
