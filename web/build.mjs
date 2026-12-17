import { build } from "esbuild";
import fs from "node:fs";
fs.mkdirSync("dist", { recursive: true });
await build({ entryPoints: ["src/main.js"], bundle: true, format: "esm", minify: true, outfile: "dist/app.js" });
fs.writeFileSync("dist/index.html", fs.readFileSync("index.html", "utf8").replace("src/style.css", "style.css").replace("src/main.js", "app.js"));
fs.copyFileSync("src/style.css", "dist/style.css");
fs.copyFileSync("public/logo.png", "dist/logo.png");
fs.cpSync("public/fonts", "dist/fonts", { recursive: true });
console.log("built dist/");
