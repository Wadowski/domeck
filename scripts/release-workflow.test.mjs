// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const WORKFLOW = readFileSync(join(ROOT, ".github", "workflows", "release.yml"), "utf8");
const EXACT_VERSION_TAG = /^v\d+\.\d+\.\d+$/;
const ACTION_REFERENCE = /uses:\s*\S+@(\S+)/g;
const LATEST_TAG = /latest(?!=false)/;

const topLevelBlock = (key) => {
  const match = new RegExp(`^${key}:\\n((?:[ \\t]+.*\\n?|\\n)*)`, "m").exec(WORKFLOW);
  return match
    ? match[1]
        .trim()
        .split("\n")
        .map((line) => line.trim())
    : [];
};

describe("release workflow", () => {
  it("runs only for version tags and manual releases", () => {
    assert.deepEqual(topLevelBlock("on"), [
      "push:",
      "tags:",
      '- "v[0-9]+.[0-9]+.[0-9]+"',
      "workflow_dispatch:",
      "inputs:",
      "version:",
      "description: Version to release from main, as X.Y.Z",
      "required: true",
      "type: string",
    ]);
    assert.doesNotMatch(WORKFLOW, /pull_request|branches:/);
  });

  it("grants exactly contents and packages write and actions read", () => {
    assert.deepEqual(topLevelBlock("permissions"), [
      "contents: write",
      "packages: write",
      "actions: read",
    ]);
  });

  it("releases manually only from main, after CI passed, and tags after the checks", () => {
    const steps = [
      '"$GITHUB_REF" != "refs/heads/main"',
      "actions/workflows/ci.yml/runs?head_sha=$GITHUB_SHA",
      "git merge-base --is-ancestor",
      "MINIMUM_UPDATE_FROM",
      'gh release view "$TAG"',
      'git push origin "refs/tags/$TAG"',
    ];
    const positions = steps.map((step) => WORKFLOW.indexOf(step));
    assert.ok(!positions.includes(-1), "a release check is missing");
    assert.deepEqual(
      positions,
      [...positions].sort((a, b) => a - b),
    );
  });

  it("takes the release tag from the verified version, not from the ref", () => {
    const afterVerify = WORKFLOW.slice(WORKFLOW.indexOf("  build-server:"));
    assert.doesNotMatch(afterVerify, /github\.ref/);
    const imageTags = afterVerify.split("\n").filter((line) => line.includes("type=semver"));
    assert.equal(imageTags.length, 6);
    for (const line of imageTags) {
      assert.match(line, /value=\$\{\{ needs\.verify-tag\.outputs\.tag \}\}/);
    }
  });

  it("pins every third-party action to an exact version tag", () => {
    const references = [...WORKFLOW.matchAll(ACTION_REFERENCE)].map((match) => match[1]);
    assert.ok(references.length > 0);
    for (const reference of references) {
      assert.match(reference, EXACT_VERSION_TAG);
    }
  });

  it("publishes the updater image with version and minor tags", () => {
    const updaterJob = WORKFLOW.slice(
      WORKFLOW.indexOf("  build-updater:"),
      WORKFLOW.indexOf("  publish-release:"),
    );
    assert.match(
      updaterJob,
      /images: ghcr\.io\/\$\{\{ needs\.verify-tag\.outputs\.owner \}\}\/offgrid-updater/,
    );
    assert.match(updaterJob, /file: apps\/updater\/Dockerfile/);
    assert.match(updaterJob, /type=semver,pattern=\{\{version\}\}/);
    assert.match(updaterJob, /type=semver,pattern=\{\{major\}\}\.\{\{minor\}\}/);
  });

  it("waits for the updater image before publishing the release", () => {
    assert.match(WORKFLOW, /needs: \[verify-tag, build-server, build-web, build-updater\]/);
  });

  it("never pushes a latest tag", () => {
    const tagLines = WORKFLOW.split("\n").filter((line) => /tags:|type=/.test(line));
    for (const line of tagLines) {
      assert.doesNotMatch(line, LATEST_TAG);
    }
  });

  it("attaches the install script files and their checksums to the release", () => {
    const releaseCommand = WORKFLOW.split("\n").find((line) => line.includes("gh release create"));
    assert.ok(releaseCommand, "no gh release create command");
    for (const asset of [
      "release-manifest.json",
      "docker-compose.production.yml",
      "production.env.example",
      "install.sh",
      "SHA256SUMS",
    ]) {
      assert.ok(releaseCommand.includes(asset), `release does not attach ${asset}`);
    }
    assert.ok(
      WORKFLOW.includes(
        "sha256sum docker-compose.production.yml production.env.example install.sh > SHA256SUMS",
      ),
      "SHA256SUMS is not written from the attached files",
    );
  });
});
