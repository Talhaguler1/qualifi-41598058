import { build } from "esbuild";
import type { Plugin } from "vite";

// Only the server graph imports this module. No public chunk contains the case.
export function privateCasePlugin(): Plugin {
  return {
    name: "private-case-content",
    resolveId(id) {
      if (id === "virtual:private-case") return "\0virtual:private-case";
      return undefined;
    },
    async load(id) {
      if (id !== "\0virtual:private-case") return;
      const result = await build({
        entryPoints: ["src/components/projeler/ozsanal/private-entry.tsx"],
        bundle: true,
        write: false,
        format: "iife",
        platform: "browser",
        jsx: "automatic",
        minify: true,
        define: { "process.env.NODE_ENV": '"production"' },
      });
      const output = result.outputFiles?.[0];
      if (!output) throw new Error("Private case compilation failed");
      for (const input of ["CasePage.tsx", "Comments.tsx", "data.ts", "private-entry.tsx"]) {
        this.addWatchFile(`src/components/projeler/ozsanal/${input}`);
      }
      return `export default ${JSON.stringify(output.text)};`;
    },
  };
}