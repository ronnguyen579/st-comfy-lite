import fs from "node:fs";
import path from "node:path";
import * as acorn from "acorn";

const ROOT = process.cwd();
let failures = 0;

function pass(msg) {
    console.log(`[PASS] ${msg}`);
}
function fail(msg) {
    failures++;
    console.error(`[FAIL] ${msg}`);
}

// 1. Kiểm tra cú pháp AST bằng Acorn
const jsFiles = [
    "index.js",
    "src/index.js",
    "src/core-bundle.js",
    "src/comfyui-ws.js",
    "src/stubs.js",
    "src/i18n/vi-runtime.js",
];
const parsedAsts = {};
for (const rel of jsFiles) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) {
        fail(`Thiếu file JS: ${rel}`);
        continue;
    }
    const code = fs.readFileSync(full, "utf8");
    try {
        parsedAsts[rel] = acorn.parse(code, { ecmaVersion: "latest", sourceType: "module" });
        pass(`Cú pháp OK: ${rel} (${(Buffer.byteLength(code) / 1024).toFixed(1)} KB)`);
    } catch (err) {
        fail(`Lỗi cú pháp trong ${rel}: ${err.message}`);
    }
}

// 2. Kiểm tra mọi lệnh gọi init_*() trong src/core-bundle.js đều có khai báo hoặc import
if (parsedAsts["src/core-bundle.js"]) {
    const code = fs.readFileSync(path.join(ROOT, "src/core-bundle.js"), "utf8");
    const declared = new Set();
    const ast = parsedAsts["src/core-bundle.js"];
    for (const node of ast.body) {
        if (node.type === "ImportDeclaration") {
            for (const s of node.specifiers) declared.add(s.local.name);
        } else if (node.type === "VariableDeclaration") {
            for (const d of node.declarations) {
                if (d.id?.type === "Identifier") declared.add(d.id.name);
            }
        } else if (node.type === "FunctionDeclaration" && node.id) {
            declared.add(node.id.name);
        } else if (node.type === "ClassDeclaration" && node.id) {
            declared.add(node.id.name);
        }
    }
    const calledInits = new Set([...code.matchAll(/\b(init_[A-Za-z0-9_]+)\s*\(/g)].map((m) => m[1]));
    const missingInits = [...calledInits].filter((name) => !declared.has(name));
    if (missingInits.length === 0) {
        pass(`Tất cả ${calledInits.size} lời gọi init_*() đều được khai báo hoặc stub đầy đủ.`);
    } else {
        fail(`Các hàm init_*() chưa khai báo: ${missingInits.join(", ")}`);
    }
}

// 3. Kiểm tra toàn vẹn CSS imports trong style.css
const styleCss = fs.readFileSync(path.join(ROOT, "style.css"), "utf8");
const imports = [...styleCss.matchAll(/@import\s+url\(['"]?([^'")]+)['"]?\)/g)].map((m) => m[1]);
const missingCss = imports.filter((p) => !fs.existsSync(path.join(ROOT, p)));
if (missingCss.length === 0) {
    pass(`Tất cả ${imports.length} CSS @import trong style.css đều tồn tại.`);
} else {
    fail(`Thiếu file CSS được import trong style.css: ${missingCss.join(", ")}`);
}

// 4. Kiểm tra đồng bộ tab giữa settings.html, html/settings/*.html và tabIds trong src/core-bundle.js
const settingsHtml = fs.readFileSync(path.join(ROOT, "settings.html"), "utf8");
const navTabs = [...settingsHtml.matchAll(/data-tab="([^"]+)"/g)].map((m) => m[1]);
const coreCode = fs.readFileSync(path.join(ROOT, "src/core-bundle.js"), "utf8");
const tabIdsMatch = coreCode.match(/var tabIds = \[([^\]]+)\];/);
const tabIds = tabIdsMatch ? [...tabIdsMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) : [];
const diskTabs = fs
    .readdirSync(path.join(ROOT, "html/settings"))
    .filter((f) => f.endsWith(".html"))
    .map((f) => f.replace(/\.html$/, ""));

const tabSetMatch =
    navTabs.length === tabIds.length &&
    navTabs.every((t) => tabIds.includes(t)) &&
    tabIds.every((t) => diskTabs.includes(t)) &&
    diskTabs.every((t) => tabIds.includes(t));
if (tabSetMatch) {
    pass(`Đồng bộ 100% ${tabIds.length} tab giữa settings.html, tabIds và html/settings/*.html.`);
} else {
    fail(`Lệch danh sách tab! navTabs=${JSON.stringify(navTabs)} | tabIds=${JSON.stringify(tabIds)} | disk=${JSON.stringify(diskTabs)}`);
}

// 5. Kiểm tra không còn chữ Trung Quốc hiển thị trong 13 file HTML
// Cho phép duy nhất tên tác giả gốc trong about.html và macro hệ thống trong <code>...</code>
const htmlFiles = ["settings.html", ...diskTabs.map((t) => `html/settings/${t}.html`)];
const cjkLeaks = [];
for (const rel of htmlFiles) {
    let html = fs.readFileSync(path.join(ROOT, rel), "utf8");
    html = html.replace(/<!--[\s\S]*?-->/g, "");
    html = html.replace(/<code>[\s\S]*?<\/code>/gi, "");
    html = html.replace(/\bvalue="[^"]*"/g, "");
    if (rel === "html/settings/about.html") {
        html = html.replaceAll("从前跟你一样", "");
    }
    const matches = html.match(/[\u4e00-\u9fff]+/g);
    if (matches && matches.length > 0) {
        cjkLeaks.push(`${rel}: ${[...new Set(matches)].slice(0, 8).join(", ")}`);
    }
}
if (cjkLeaks.length === 0) {
    pass(`Không còn chữ Trung Quốc hiển thị nào trong cả ${htmlFiles.length} file HTML.`);
} else {
    fail(`Còn sót chữ Trung Quốc trong HTML:\n  - ${cjkLeaks.join("\n  - ")}`);
}

// 6. Báo cáo kích thước sau tối ưu
function dirStats(dir) {
    let bytes = 0;
    let count = 0;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === ".git" || entry.name === "node_modules") continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            const sub = dirStats(full);
            bytes += sub.bytes;
            count += sub.count;
        } else {
            bytes += fs.statSync(full).size;
            count++;
        }
    }
    return { bytes, count };
}
const total = dirStats(ROOT);
const tagStats = dirStats(path.join(ROOT, "tagData"));
const indexBytes = fs.statSync(path.join(ROOT, "index.js")).size;
const coreBytes = fs.statSync(path.join(ROOT, "src/core-bundle.js")).size;
const builtIndexCode = fs.readFileSync(path.join(ROOT, "index.js"), "utf8");
if (indexBytes < 200 * 1024 || builtIndexCode.includes("./src/")) {
    fail(`index.js chưa được bundle đầy đủ (${(indexBytes / 1024).toFixed(1)} KB) hoặc còn import tương đối từ ./src/!`);
} else {
    pass(`index.js đã được bundle hoàn chỉnh (${(indexBytes / 1024).toFixed(1)} KB, không còn import ./src/).`);
}

// 7. Kiểm tra không còn tham chiếu file tĩnh đã xóa (chatu8/transformers/msgpack)
const badRefs = [];
for (const pat of [/\.chatu8/, /transformers\.min\.js/, /msgpack\.min\.js/, /智绘姬头像/]) {
    if (pat.test(settingsHtml) || pat.test(styleCss)) {
        badRefs.push(pat.source);
    }
}
if (badRefs.length === 0) {
    pass("settings.html và style.css không còn tham chiếu asset đã xóa.");
} else {
    fail(`Còn tham chiếu asset đã xóa: ${badRefs.join(", ")}`);
}

// 8. Kiểm tra nút nổi (FAB) #st-chatu8-fab có mặt trong settings.html
if (/id="st-chatu8-fab"/.test(settingsHtml)) {
    pass("settings.html có chứa phần tử nút nổi #st-chatu8-fab.");
} else {
    fail("Thiếu phần tử #st-chatu8-fab trong settings.html!");
}

// 9. Kiểm tra mọi alias số của SillyTavern (vd: getContext21, extension_settings95) đều đã khai báo hoặc destructure
if (parsedAsts["src/core-bundle.js"]) {
    const code = fs.readFileSync(path.join(ROOT, "src/core-bundle.js"), "utf8");
    const ast = parsedAsts["src/core-bundle.js"];
    const topDeclared = new Set();
    for (const node of ast.body) {
        if (node.type === "ImportDeclaration") {
            for (const s of node.specifiers) topDeclared.add(s.local.name);
        } else if (node.type === "VariableDeclaration") {
            for (const d of node.declarations) if (d.id?.type === "Identifier") topDeclared.add(d.id.name);
        }
    }
    const localDeclared = new Set(
        [...code.matchAll(/:\s*((?:extension_settings|saveSettingsDebounced|eventSource|event_types|getContext|saveChatConditional|messageFormatting|substituteParams)\d+)\s*\}/g)].map((m) => m[1])
    );
    const usedAliases = new Set(
        [...code.matchAll(/\b((?:extension_settings|saveSettingsDebounced|eventSource|event_types|getContext|saveChatConditional|messageFormatting|substituteParams)\d+)\b/g)].map((m) => m[1])
    );
    const missingAliases = [...usedAliases].filter((a) => !topDeclared.has(a) && !localDeclared.has(a));
    if (missingAliases.length === 0) {
        pass(`Tất cả ${usedAliases.size} alias SillyTavern đều hợp lệ (không thiếu import nào).`);
    } else {
        fail(`Phát hiện alias SillyTavern chưa import (sẽ gây ReferenceError): ${missingAliases.join(", ")}`);
    }
}

console.log("\n=== BÁO CÁO KÍCH THƯỚC ===");
console.log(`index.js (production minified): ${(indexBytes / 1024).toFixed(2)} KB (${(indexBytes / 1048576).toFixed(2)} MB)`);
console.log(`src/core-bundle.js (source):    ${(coreBytes / 1024).toFixed(2)} KB`);
console.log(`tagData/ (giữ lại Danbooru):    ${(tagStats.bytes / 1048576).toFixed(2)} MB (${tagStats.count} file)`);
console.log(`Tổng working tree (không tính .git/node_modules): ${(total.bytes / 1048576).toFixed(2)} MB (${total.count} file)`);
console.log(`Phần ngoài tagData/:            ${((total.bytes - tagStats.bytes) / 1048576).toFixed(2)} MB`);

if (failures > 0) {
    console.error(`\nTổng số lỗi kiểm tra: ${failures}`);
    process.exit(1);
}
console.log("\nTất cả 6 bài kiểm tra đều ĐẠT!");
