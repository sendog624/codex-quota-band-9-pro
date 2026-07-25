import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { withBuiltPage } from "./support/built-page-harness.js";

const builtManifestUrl = new URL("../build/manifest-watch.json", import.meta.url);

function rulesForClass(styles, className) {
  return styles.find(([selectors]) =>
    selectors.some(([selectorType, value]) => selectorType === 0 && value === className),
  )?.[1];
}

function collectTags(node, tags = []) {
  if (!node) return tags;
  if (Array.isArray(node)) {
    for (const child of node) collectTags(child, tags);
    return tags;
  }
  if (typeof node === "object") {
    if (typeof node.tag === "string") tags.push(node.tag);
    collectTags(node.children, tags);
  }
  return tags;
}

function pixels(value) {
  return Number.parseInt(String(value), 10);
}

test("built app uses the full Xiaomi Smart Band 9 Pro canvas", async () => {
  const manifest = JSON.parse(await readFile(builtManifestUrl, "utf8"));
  assert.equal(manifest.config.designWidth, 336);

  await withBuiltPage((pageExports) => {
    pageExports.entry(pageExports);
    const pageRules = rulesForClass(pageExports.default.style, "page");
    const contentRules = rulesForClass(pageExports.default.style, "content");

    assert.deepEqual(
      { width: pageRules?.width, height: pageRules?.height },
      { width: "336px", height: "480px" },
    );
    assert.deepEqual(
      { width: contentRules?.width, height: contentRules?.height },
      { width: "336px", height: "480px" },
    );
  });
});

test("built replacement package has the unified 0.4.3 release identity", async () => {
  const manifest = JSON.parse(await readFile(builtManifestUrl, "utf8"));
  assert.equal(manifest.versionName, "0.4.3");
  assert.equal(manifest.versionCode, 43);
});

test("built Band 9 Pro page keeps the readable hierarchy within the wider canvas", async () => {
  await withBuiltPage((pageExports) => {
    pageExports.entry(pageExports);
    const styles = pageExports.default.style;
    const frame = pageExports.default.template({ ...pageExports.default.private });
    const tags = collectTags(frame);

    assert.equal(tags[0], "div");
    assert.equal(tags.filter((tag) => tag === "progress").length, 0);
    assert.equal(rulesForClass(styles, "ring-track"), undefined);
    assert.equal(rulesForClass(styles, "clock-time")?.fontSize, "36px");
    assert.deepEqual(
      {
        width: rulesForClass(styles, "sync-pill")?.width,
        height: rulesForClass(styles, "sync-pill")?.height,
      },
      { width: "196px", height: "40px" },
    );
    assert.equal(rulesForClass(styles, "section-label")?.fontSize, "22px");
    assert.equal(rulesForClass(styles, "quota-number")?.fontSize, "66px");
    assert.equal(rulesForClass(styles, "divider")?.height, "2px");
    assert.equal(rulesForClass(styles, "reset-number")?.fontSize, "56px");
    assert.equal(rulesForClass(styles, "reset-unit")?.fontSize, "18px");
    assert.equal(rulesForClass(styles, "reset-next")?.fontSize, "19px");
  });
});

test("built Band 9 Pro content uses explicit safe-area positions on one 480px screen", async () => {
  await withBuiltPage((pageExports) => {
    pageExports.entry(pageExports);
    const styles = pageExports.default.style;
    const content = rulesForClass(styles, "content");
    const clock = rulesForClass(styles, "clock-section");
    const sync = rulesForClass(styles, "sync-pill");
    const quota = rulesForClass(styles, "quota-section");
    const divider = rulesForClass(styles, "divider");
    const reset = rulesForClass(styles, "reset-section");

    assert.equal(content?.position, "relative");
    assert.deepEqual(
      {
        clock: pixels(clock?.top),
        sync: pixels(sync?.top),
        quota: pixels(quota?.top),
        divider: pixels(divider?.top),
        reset: pixels(reset?.top),
      },
      { clock: 34, sync: 92, quota: 154, divider: 310, reset: 334 },
    );
    assert.equal(pixels(sync?.left), 70);
    assert.equal(pixels(divider?.left), 38);
    assert.equal(pixels(reset?.top) + pixels(reset?.height), 458);
    assert.ok(pixels(reset?.top) + pixels(reset?.height) <= 480);
  });
});
