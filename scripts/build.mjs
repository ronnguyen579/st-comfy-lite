import esbuild from "esbuild";

const externalizeParentImports = {
    name: "externalize-parent-imports",
    setup(build) {
        build.onResolve({ filter: /^\.\.\// }, (args) => ({
            path: args.path,
            external: true,
        }));
    },
};

const dev = process.argv.includes("--dev");

const result = await esbuild.build({
    entryPoints: ["src/index.js"],
    bundle: true,
    format: "esm",
    platform: "browser",
    target: ["es2022"],
    minify: !dev,
    sourcemap: dev,
    outfile: "index.js",
    plugins: [externalizeParentImports],
    logLevel: "info",
});

if (result.errors.length > 0) {
    process.exit(1);
}
