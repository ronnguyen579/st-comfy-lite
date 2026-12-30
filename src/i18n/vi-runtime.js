/**
 * Lớp Việt hóa runtime & kết nối hiển thị tiến trình WebSocket ComfyUI.
 * - Dịch tự động các thông báo toastr và văn bản giao diện động (modal/popup/nút) còn sót tiếng Trung.
 * - Bỏ qua textarea/input người dùng nhập và khu vực dữ liệu tag Danbooru.
 * - Cập nhật tiến trình từng bước (step) & preview trực tiếp từ sự kiện WebSocket của ComfyUI.
 */
const CJK_RE = /[\u4e00-\u9fff]/;

const PHRASE_MAP = [
    ["未找到所选的固定提示词预设。请前往插件设置中配置。", "Không tìm thấy preset prompt cố định đã chọn. Vui lòng kiểm tra lại trong cài đặt."],
    ["当前预设尚未储存本渠道的设置参数", "Preset hiện tại chưa lưu thông số sinh ảnh"],
    ["已自动清理旧版配置", "Đã tự động dọn cấu hình cũ"],
    ["发现新版本", "Có phiên bản mới"],
    ["已是最新版本", "Đã là phiên bản mới nhất"],
    ["检查更新失败，请稍后重试", "Kiểm tra cập nhật thất bại, vui lòng thử lại sau"],
    ["无法连接到更新服务器", "Không thể kết nối máy chủ cập nhật"],
    ["请填写ComfyUI模型。", "Vui lòng chọn hoặc nhập tên Model ComfyUI."],
    ["固定提示词预设未配置", "Chưa cấu hình preset prompt cố định"],
    ["ComfyUI 工作流 JSON 无效", "JSON Workflow ComfyUI không hợp lệ"],
    ["ComfyUI 请求失败", "Yêu cầu ComfyUI thất bại"],
    ["获取图片失败", "Không thể tải ảnh từ ComfyUI"],
    ["未能从API响应中找到文件名。", "Không tìm thấy tên file ảnh trong phản hồi API."],
    ["未能生成图片 URL。", "Không tạo được đường dẫn ảnh."],
    ["开始批量安装所有未安装的词库...", "Đang cài đặt hàng loạt các gói từ điển chưa có..."],
    ["无法加载词库文件列表", "Không thể tải danh sách gói từ điển"],
    ["图片缓存已清除", "Đã xóa bộ nhớ đệm ảnh"],
    ["清除缓存失败", "Xóa bộ nhớ đệm thất bại"],
    ["保存成功", "Lưu thành công"],
    ["保存失败", "Lưu thất bại"],
    ["导入成功", "Nhập thành công"],
    ["导入失败", "Nhập thất bại"],
    ["导出成功", "Xuất thành công"],
    ["导出失败", "Xuất thất bại"],
    ["删除成功", "Xóa thành công"],
    ["删除失败", "Xóa thất bại"],
    ["重命名成功", "Đổi tên thành công"],
    ["连接成功", "Kết nối thành công"],
    ["连接失败", "Kết nối thất bại"],
    ["刷新成功", "Làm mới thành công"],
    ["刷新失败", "Làm mới thất bại"],
    ["复制成功", "Đã sao chép"],
    ["任务已取消", "Đã hủy tác vụ"],
    ["任务管理", "Quản lý tác vụ"],
    ["暂无任务", "Chưa có tác vụ nào"],
    ["全部取消", "Hủy tất cả"],
    ["清空已完成", "Xóa mục đã xong"],
    ["图片预览", "Xem trước ảnh"],
    ["修改提示词", "Sửa Prompt"],
    ["重新生成", "Tạo lại"],
    ["下载图片", "Tải ảnh xuống"],
    ["删除图片", "Xóa ảnh"],
    ["取消任务", "Hủy tác vụ"],
    ["正在生成", "Đang tạo ảnh"],
    ["正在安装", "Đang cài đặt"],
    ["正在加载", "Đang tải"],
    ["正在统计", "Đang thống kê"],
    ["生成完成", "Tạo ảnh hoàn tất"],
    ["生成失败", "Tạo ảnh thất bại"],
    ["已取消", "Đã hủy"],
    ["已完成", "Hoàn tất"],
    ["运行中", "Đang chạy"],
    ["等待中", "Đang chờ"],
    ["已保存", "Đã lưu"],
    ["未保存", "Chưa lưu"],
    ["已启用", "Đã bật"],
    ["已禁用", "Đã tắt"],
    ["已关闭", "Đã tắt"],
    ["未安装", "Chưa cài"],
    ["已安装", "Đã cài"],
    ["默认", "Mặc định"],
    ["确定", "Xác nhận"],
    ["确认", "Xác nhận"],
    ["取消", "Hủy"],
    ["关闭", "Đóng"],
    ["保存", "Lưu"],
    ["删除", "Xóa"],
    ["重命名", "Đổi tên"],
    ["新建", "Tạo mới"],
    ["导入", "Nhập"],
    ["导出", "Xuất"],
    ["刷新", "Làm mới"],
    ["安装", "Cài đặt"],
    ["卸载", "Gỡ bỏ"],
    ["搜索", "Tìm kiếm"],
    ["清空", "Xóa hết"],
    ["复制", "Sao chép"],
    ["添加", "Thêm"],
    ["编辑", "Chỉnh sửa"],
    ["预览", "Xem trước"],
    ["返回", "Quay lại"],
    ["下一步", "Tiếp theo"],
    ["上一步", "Quay trước"],
    ["全部", "Tất cả"],
    ["提示", "Thông báo"],
    ["警告", "Cảnh báo"],
    ["错误", "Lỗi"],
    ["成功", "Thành công"],
    ["失败", "Thất bại"],
    ["耗时", "thời gian"],
    ["秒", "giây"],
    ["分钟", "phút"],
    ["条", "mục"],
    ["张", "ảnh"],
    ["无", "Không"],
    ["是", "Có"],
    ["否", "Không"],
].sort((a, b) => b[0].length - a[0].length);

const REGEX_MAP = [
    [/✅\s*(.+?)完成，耗时\s*([\d.]+)\s*秒/g, "✅ $1 hoàn tất trong $2 giây"],
    [/发现新版本\s*(v?[\d.]+)/g, "Có phiên bản mới $1"],
    [/当前版本\s*(v?[\d.]+)/g, "Phiên bản hiện tại $1"],
    [/当前占用:\s*(\d+)\s*\|\s*总占用:\s*(\d+)/g, "Đang dùng: $1 | Tổng: $2"],
    [/默认\s*\((\d+\/\d+)条\)/g, "Mặc định ($1)"],
    [/(\d+)\s*个?\s*文件/g, "$1 file"],
    [/共\s*(\d+)\s*条/g, "Tổng $1 mục"],
];

export function translateZhToVi(input) {
    if (typeof input !== "string" || !input || !CJK_RE.test(input)) {
        return input;
    }
    let out = input;
    for (const [re, rep] of REGEX_MAP) {
        out = out.replace(re, rep);
    }
    if (!CJK_RE.test(out)) return out;
    for (const [zh, vi] of PHRASE_MAP) {
        if (out.includes(zh)) {
            out = out.replaceAll(zh, vi);
            if (!CJK_RE.test(out)) break;
        }
    }
    return out;
}

function wrapToastr() {
    if (typeof window === "undefined") return;
    const apply = () => {
        const t = window.toastr;
        if (!t || t.__stComfyLiteViWrapped) return Boolean(t?.__stComfyLiteViWrapped);
        for (const method of ["success", "info", "warning", "error"]) {
            if (typeof t[method] !== "function") continue;
            const orig = t[method].bind(t);
            t[method] = (message, title, options) =>
                orig(translateZhToVi(message), title ? translateZhToVi(title) : title, options);
        }
        t.__stComfyLiteViWrapped = true;
        return true;
    };
    if (!apply()) {
        const timer = setInterval(() => {
            if (apply()) clearInterval(timer);
        }, 500);
        setTimeout(() => clearInterval(timer), 15000);
    }
}

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "CODE", "PRE"]);
const SKIP_SELECTOR = "#vocabulary-tree-container, #vocabulary-search-results, #vocabulary-manual-tags-list, .ch-tag-trans, .ch-autocomplete-results";

function shouldSkipNode(node) {
    const el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    if (!el) return true;
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.closest?.(SKIP_SELECTOR)) return true;
    return false;
}

function translateSubtree(root) {
    if (!root || shouldSkipNode(root)) return;
    if (root.nodeType === Node.TEXT_NODE) {
        const v = root.nodeValue;
        if (v && CJK_RE.test(v)) {
            const next = translateZhToVi(v);
            if (next !== v) root.nodeValue = next;
        }
        return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE) return;

    for (const attr of ["title", "placeholder"]) {
        const val = root.getAttribute?.(attr);
        if (val && CJK_RE.test(val)) {
            const next = translateZhToVi(val);
            if (next !== val) root.setAttribute(attr, next);
        }
    }

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let current = walker.nextNode();
    while (current) {
        if (!shouldSkipNode(current)) {
            if (current.nodeType === Node.TEXT_NODE) {
                const v = current.nodeValue;
                if (v && CJK_RE.test(v)) {
                    const next = translateZhToVi(v);
                    if (next !== v) current.nodeValue = next;
                }
            } else if (current.nodeType === Node.ELEMENT_NODE) {
                for (const attr of ["title", "placeholder"]) {
                    const val = current.getAttribute?.(attr);
                    if (val && CJK_RE.test(val)) {
                        const next = translateZhToVi(val);
                        if (next !== val) current.setAttribute(attr, next);
                    }
                }
            }
        }
        current = walker.nextNode();
    }
}

function installDomObserver() {
    if (typeof MutationObserver === "undefined" || typeof document === "undefined") return;
    const isExtensionElement = (el) => {
        if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
        const id = el.id || "";
        const cls = typeof el.className === "string" ? el.className : "";
        return (
            id.startsWith("st-chatu8") ||
            id.startsWith("ch-") ||
            cls.includes("st-chatu8") ||
            cls.includes("st-comfy") ||
            cls.includes("ch-modal") ||
            Boolean(el.closest?.("#st-chatu8-settings, .st-chatu8-modal-backdrop, .st-chatu8-popup"))
        );
    };

    const observer = new MutationObserver((mutations) => {
        for (const m of mutations) {
            if (m.type === "childList") {
                for (const node of m.addedNodes) {
                    if (node.nodeType === Node.ELEMENT_NODE && isExtensionElement(node)) {
                        translateSubtree(node);
                    } else if (node.nodeType === Node.TEXT_NODE && isExtensionElement(node.parentElement)) {
                        translateSubtree(node);
                    }
                }
            } else if (m.type === "characterData" && isExtensionElement(m.target.parentElement)) {
                translateSubtree(m.target);
            }
        }
    });

    const start = () => {
        if (!document.body) return;
        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start, { once: true });
    } else {
        start();
    }
}

function installWebSocketProgressUI() {
    if (typeof window === "undefined") return;
    window.addEventListener("st-comfy-ws-progress", (e) => {
        const { value, max, percent } = e.detail || {};
        if (!max) return;
        const text = `Đang tạo ảnh · Bước ${value}/${max} (${percent}%)`;
        const els = document.querySelectorAll(".st-chatu8-loading-text, .st-chatu8-placeholder-status");
        els.forEach((el) => {
            el.textContent = text;
        });
    });

    window.addEventListener("st-comfy-ws-preview", (e) => {
        const { previewUrl } = e.detail || {};
        if (!previewUrl) return;
        const containers = document.querySelectorAll(".st-chatu8-image-placeholder, .st-chatu8-loading-container");
        const target = containers[containers.length - 1];
        if (!target) return;
        let img = target.querySelector("img.st-comfy-ws-preview-img");
        if (!img) {
            img = document.createElement("img");
            img.className = "st-comfy-ws-preview-img";
            img.style.cssText = "max-width: 100%; max-height: 220px; border-radius: 6px; margin-top: 6px; opacity: 0.9; display: block;";
            target.appendChild(img);
        }
        img.src = previewUrl;
    });
}

export function installViRuntime() {
    wrapToastr();
    installDomObserver();
    installWebSocketProgressUI();
}
