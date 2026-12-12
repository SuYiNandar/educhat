import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
const require = createRequire(import.meta.url),
  cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file);
  const exports = {};
  cache.set(file, exports);
  const code = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  vm.runInNewContext(code, {
    exports,
    require: (name) => {
      if (name === "next/link")
        return {
          __esModule: true,
          default: ({ href, children, ...props }) =>
            React.createElement("a", { ...props, href }, children),
        };
      if (name.startsWith("@/")) {
        const path = "src/" + name.slice(2);
        const resolved = [path + ".tsx", path + ".ts"].find(existsSync);
        if (!resolved) throw Error("Unresolved local module");
        return load(resolved);
      }
      return require(name);
    },
    console,
    setTimeout,
    clearTimeout,
    URL,
  });
  return exports;
}
test("ownership affordances fail closed until a trusted teacher matches the loaded owner", () => {
  const { canManageSubject } = load("src/lib/ui/ownership.ts");
  const subject = { teacher_id: "teacher-a" };
  for (const profile of [
    null,
    { id: "teacher-b", role: "teacher" },
    { id: "teacher-a", role: "student" },
    { id: "teacher-a", role: null },
  ])
    assert.equal(canManageSubject(profile, subject), false);
  assert.equal(
    canManageSubject({ id: "teacher-a", role: "teacher" }, null),
    false,
  );
  assert.equal(
    canManageSubject({ id: "teacher-a", role: "teacher" }, subject),
    true,
  );
});
test("navigation cards expose real links without placing sibling actions inside them", () => {
  const Card = load("src/components/ui/Card.tsx").default;
  const html = renderToStaticMarkup(
    React.createElement(
      Card,
      { href: "/student/chat/synthetic", label: "Open synthetic chat" },
      React.createElement("button", null, "Delete synthetic chat"),
    ),
  );
  assert.match(html, /<a[^>]+href="\/student\/chat\/synthetic"/);
  assert.match(html, /aria-label="Open synthetic chat"/);
  assert.ok(html.indexOf("</a>") < html.indexOf("<button"));
  assert.ok(!html.includes('role="button"'));
});
test("field errors are programmatically associated and preserve existing descriptions", () => {
  for (const component of ["Input", "Textarea"]) {
    const Field = load(`src/components/ui/${component}.tsx`).default;
    const html = renderToStaticMarkup(
      React.createElement(Field, {
        id: "question",
        label: "Question",
        error: "Too long",
        "aria-describedby": "limit",
      }),
    );
    assert.match(html, /for="question"/);
    assert.match(html, /aria-invalid="true"/);
    assert.match(html, /aria-describedby="limit question-error"/);
    assert.match(html, /id="question-error"/);
  }
});
test("dialogs expose a native modal and a title association before browser focus verification", () => {
  const Modal = load("src/components/ui/Modal.tsx").default;
  const html = renderToStaticMarkup(
    React.createElement(
      Modal,
      { isOpen: false, onClose() {}, title: "Edit information" },
      React.createElement("input", { name: "title" }),
    ),
  );
  const titleId = html.match(/aria-labelledby="([^"]+)"/)[1];
  assert.ok(html.includes(`<h2 id="${titleId}"`));
  assert.match(html, /<dialog/);
  assert.match(html, /aria-label="Close Edit information"/);
});

test("composer submits Enter only outside IME composition and preserves Shift+Enter", () => {
  const { shouldSubmitOnEnter } = load("src/lib/ui/composer.ts");
  assert.equal(
    shouldSubmitOnEnter({ key: "Enter", shiftKey: false, isComposing: false }),
    true,
  );
  for (const event of [
    { key: "Enter", shiftKey: true, isComposing: false },
    { key: "Enter", shiftKey: false, isComposing: true },
    { key: "Enter", shiftKey: false, isComposing: false, keyCode: 229 },
    { key: "a", shiftKey: false, isComposing: false },
  ])
    assert.equal(shouldSubmitOnEnter(event), false);
});
test("message foundation escapes untrusted text and exposes its author and text direction", () => {
  const Message = load("src/components/chat/ChatMessage.tsx").default;
  const html = renderToStaticMarkup(
    React.createElement(Message, {
      author: "EduChat",
      content: "<img src=x onerror=alert(1)>\nภาษาไทย မြန်မာစာ",
    }),
  );
  assert.match(html, /aria-label="Message from EduChat"/);
  assert.match(html, /dir="auto"/);
  assert.ok(!html.includes("<img"));
  assert.ok(html.includes("&lt;img"));
});
test("all light and dark semantic text pairs meet normal-text contrast, and control outlines meet 3:1", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  function luminance(hex) {
    const values = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return values.reduce(
      (sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i],
      0,
    );
  }
  function contrast(a, b) {
    const [lo, hi] = [luminance(a), luminance(b)].sort((x, y) => x - y);
    return (hi + 0.05) / (lo + 0.05);
  }
  for (const theme of ["light", "dark"]) {
    const block =
      theme === "light"
        ? css.match(/:root, \[data-theme="light"\] \{([^}]+)\}/)[1]
        : css.match(/\[data-theme="dark"\] \{([^}]+)\}/)[1];
    const tokens = Object.fromEntries(
      [...block.matchAll(/--ui-([\w-]+):\s*(#[\da-fA-F]{6})/g)].map((m) => [
        m[1],
        m[2],
      ]),
    );
    const pairs = [
      ["text", "panel"],
      ["text", "background"],
      ["muted", "panel"],
      ["muted", "background"],
      ["on-primary", "primary"],
      ["on-primary", "primary-hover"],
      ["on-secondary", "secondary"],
      ["on-secondary", "secondary-hover"],
      ["on-danger", "danger"],
      ["on-danger", "danger-hover"],
      ["primary", "primary-soft"],
      ["success", "success-soft"],
      ["warning", "warning-soft"],
      ["danger", "danger-soft"],
    ];
    for (const [fg, bg] of pairs)
      assert.ok(
        contrast(tokens[fg], tokens[bg]) >= 4.5,
        `${theme}: ${fg}/${bg}`,
      );
    for (const bg of ["panel", "background", "raised"])
      assert.ok(
        contrast(tokens["input-border"], tokens[bg]) >= 3,
        `${theme}: input boundary/${bg}`,
      );
    for (const bg of ["panel", "background"])
      assert.ok(
        contrast(tokens.focus, tokens[bg]) >= 3,
        `${theme}: focus/${bg}`,
      );
  }
});
