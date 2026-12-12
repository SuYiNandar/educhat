// Browser-test fixture using the installed React/TypeScript runtime; no new packages.
import { createServer } from "node:http";
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { join, basename } from "node:path";
import ts from "typescript";
const modules = {};
for (const [name, file] of Object.entries({
  react: "node_modules/react/cjs/react.production.js",
  "react/jsx-runtime": "node_modules/react/cjs/react-jsx-runtime.production.js",
  "react-dom": "node_modules/react-dom/cjs/react-dom.production.js",
  "react-dom/client":
    "node_modules/react-dom/cjs/react-dom-client.production.js",
  scheduler: "node_modules/scheduler/cjs/scheduler.production.js",
}))
  modules[name] = readFileSync(file, "utf8");
modules["next/link"] =
  `const React=require('react');exports.__esModule=true;exports.default=function Link({href,children,...props}){return React.createElement('a',{...props,href},children)}`;
function add(file, key) {
  modules[key] = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
}
for (const dir of ["src/components/ui", "src/components/chat"])
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".tsx")))
    add(join(dir, file), "@/" + dir.slice(4) + "/" + file.slice(0, -4));
add(
  "src/components/dashboard/NavigationItem.tsx",
  "@/components/dashboard/NavigationItem",
);
add("src/lib/utils.ts", "@/lib/utils");
add("src/lib/ui/composer.ts", "@/lib/ui/composer");
add("tests/fixtures/ui-foundations.tsx", "entry");
const bundle = `(()=>{const process={env:{NODE_ENV:'production'}};const modules={${Object.entries(
  modules,
)
  .map(
    ([name, code]) =>
      `${JSON.stringify(name)}:function(module,exports,require){\n${code}\n}`,
  )
  .join(
    ",",
  )}};const cache={};function require(name,parent=''){if(name.startsWith('.')){const parts=parent.split('/').slice(0,-1);for(const part of name.split('/')){if(part==='..')parts.pop();else if(part!=='.')parts.push(part)}name=parts.join('/')}if(cache[name])return cache[name].exports;if(!modules[name])throw Error('Unknown fixture module: '+name);const module={exports:{}};cache[name]=module;modules[name](module,module.exports,spec=>require(spec,name));return module.exports}require('entry')})();`;
const cssDir = ".next/static/css",
  css = readdirSync(cssDir)
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(join(cssDir, file), "utf8"))
    .join("\n");
const html =
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>EduChat — isolated component review</title><link rel="stylesheet" href="/styles.css"><div id="root"></div><script src="/bundle.js"></script></html>';
if (process.argv.includes('--export')) {
  const postcss = (await import('postcss')).default;
  const tailwind = (await import('@tailwindcss/postcss')).default;
  const output = '/private/tmp/educhat-component-review';
  const result = await postcss([tailwind({base:process.cwd()})]).process(readFileSync('src/app/globals.css','utf8'), {from:join(process.cwd(),'src/app/globals.css')});
  mkdirSync(output,{recursive:true});
  writeFileSync(join(output,'styles.css'), result.css);
  writeFileSync(join(output,'bundle.js'), bundle);
  writeFileSync(join(output,'index.html'), html.replace('/styles.css','./styles.css').replace('/bundle.js','./bundle.js'));
  console.log('Offline component review exported. No network listener or credentials.');
} else {
const server = createServer((req, res) => {
  const path = new URL(req.url, "http://127.0.0.1:3102").pathname;
  let body, type;
  if (path === "/") {
    body = html;
    type = "text/html";
  } else if (path === "/bundle.js") {
    body = bundle;
    type = "text/javascript";
  } else if (path === "/styles.css") {
    body = css;
    type = "text/css";
  } else if (/^\/_next\/static\/media\/[A-Za-z0-9_.-]+\.woff2$/.test(path)) {
    body = readFileSync(join(".next/static/media", basename(path)));
    type = "font/woff2";
  } else {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(body);
});
server.listen(3102, "127.0.0.1", () =>
  console.log(
    "Isolated component fixture: http://127.0.0.1:3102 — no auth, APIs or database connection.",
  ),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => server.close(() => process.exit(0)));

}
