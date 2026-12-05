import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const version = process.env.RELEASE_TAG ?? "0.0.0";
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

const distDir = "dist";
const firefoxDir = `${distDir}/firefox`;
const chromeDir = `${distDir}/chrome`;
const packagedDirs = ["src", "icons"];
const manifestTemplate = "manifest.template.json";

// Chrome runs only Manifest V3 and does not know the Firefox keys.
function toChromeManifest(firefoxManifest) {
    const { browser_specific_settings, ...manifest } = structuredClone(firefoxManifest);
    manifest.manifest_version = 3;
    manifest.web_accessible_resources = [
        {
            resources: firefoxManifest.web_accessible_resources,
            matches: firefoxManifest.content_scripts[0].matches,
        },
    ];
    delete manifest.options_ui.browser_style;
    return manifest;
}

function writePackage(targetDir, manifest) {
    for (const dir of packagedDirs) {
        cpSync(dir, `${targetDir}/${dir}`, { recursive: true });
    }
    writeFileSync(`${targetDir}/manifest.json`, JSON.stringify(manifest, null, 4));
}

if (!versionPattern.test(version)) {
    throw new Error(`Version ${version} must use N.N.N without a suffix`);
}

const firefoxManifest = JSON.parse(readFileSync(manifestTemplate, "utf8"));
firefoxManifest.version = version;

rmSync(distDir, { recursive: true, force: true });
writePackage(firefoxDir, firefoxManifest);
writePackage(chromeDir, toChromeManifest(firefoxManifest));
