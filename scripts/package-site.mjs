import fs from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";
const assets = {};
async function add(url, file, type) {
  assets[url] = [type, await fs.readFile(file, "utf8")];
}
await add("/", ".next/server/app/index.html", "text/html");
await add("/widget", ".next/server/app/widget.html", "text/html");
await add("/embed.js", "public/embed.js", "application/javascript");
for (const file of await fs.readdir(".next/static", { recursive: true })) {
  const type = {
    ".css": "text/css",
    ".js": "application/javascript",
    ".json": "application/json",
  }[path.extname(file)];
  if (type)
    await add(
      "/_next/static/" + file.replaceAll("\\", "/"),
      path.join(".next/static", file),
      type,
    );
}
await fs.mkdir("dist/.openai", { recursive: true });
await fs.copyFile(".openai/hosting.json", "dist/.openai/hosting.json");
await build({
  stdin: {
    contents: `
import {POST} from './app/api/studio/route.js'
const assets=${JSON.stringify(assets)}
export default {async fetch(request,env){
 const url=new URL(request.url)
 if(url.pathname==='/api/studio' && request.method==='POST')return POST(request)
 if(url.pathname==='/config.js')return new Response('window.getbotConfig='+JSON.stringify({url:env.NEXT_PUBLIC_SUPABASE_URL,key:env.NEXT_PUBLIC_SUPABASE_ANON_KEY}),{headers:{'content-type':'application/javascript'}})
 const asset=assets[url.pathname];if(!asset)return new Response('Not found',{status:404})
 return new Response(asset[1],{headers:{'content-type':asset[0]+'; charset=utf-8'}})
}}
`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  platform: "browser",
  format: "esm",
  minify: true,
  outfile: "dist/server/index.js",
  define: {
    "process.env.GEMINI_API_KEY": "runtime.GEMINI_API_KEY",
    "process.env.GEMINI_MODEL": "runtime.GEMINI_MODEL",
    "process.env.SUPABASE_SERVICE_ROLE_KEY":
      "runtime.SUPABASE_SERVICE_ROLE_KEY",
    "process.env.NEXT_PUBLIC_SUPABASE_URL": "runtime.NEXT_PUBLIC_SUPABASE_URL",
  },
  banner: { js: "import {env as runtime} from 'cloudflare:workers';" },
});
