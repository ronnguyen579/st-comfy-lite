# ST ComfyUI Lite (VN)

Phiên bản **rút gọn, tối ưu hiệu năng và Việt hóa 100% giao diện** dành riêng cho người dùng **ComfyUI tạo ảnh tĩnh** trên [SillyTavern](https://github.com/SillyTavern/SillyTavern).

> **Nguồn gốc:** Fork từ [damoshen123/st-chatu8](https://github.com/damoshen123/st-chatu8) (**v3.2.8**, tác giả gốc: **从前跟你一样**) theo giấy phép **Aladdin Free Public License (AFPL) v9**. Xem chi tiết ở mục [Giấy phép & Ghi công](#giấy-phép--ghi-công).

---

## So sánh trước & sau tối ưu

| Chỉ số | Bản gốc `st-chatu8` v3.2.8 | **ST ComfyUI Lite (VN)** | Mức giảm |
| --- | ---: | ---: | ---: |
| `index.js` (trình duyệt tải mỗi lần mở ST) | **5,605.24 KB** (5.47 MB) | **1,563.47 KB** (1.53 MB) | **−72.1%** |
| Số dòng source code chính | 124,020 dòng | ~67,900 dòng | **−107 module / −56,055 dòng** |
| Code + UI + Asset (không tính `tagData/`) | 19.76 MB | **4.94 MB** | **−75.0%** |
| Tổng working tree (gồm `tagData/` Danbooru) | 32.80 MB | **17.98 MB** | **−45.2%** |
| Số tab cài đặt | 22 tab + Trợ lý AI | **12 tab cốt lõi (100% tiếng Việt)** | **Gọn & dễ dùng hơn** |
| Thời gian build production (`esbuild`) | — | **~0.6 giây** | — |

*(Từ điển tag Danbooru `tagData/` **13.04 MB / 27 file** được giữ nguyên theo nhu cầu dùng model Illustrious / NoobAI / Pony.)*

---

## Tính năng chính & Nâng cấp (P0)

### 1. Chỉ giữ lại những gì phục vụ ComfyUI ảnh tĩnh
- **Đã giữ lại:** ComfyUI Ảnh + Inpaint, **Từ điển Tag Danbooru**, **LLM phụ tạo prompt gọn** (OpenAI-compatible), **Nhân vật / Trang phục & Worldbook**, **Prompt Trigger & Quy tắc thay thế**, **Regex**, **Bộ nhớ đệm ảnh**, **Nút nổi (FAB) cơ bản**, **Giao diện**, **Nhật ký & Quản lý tác vụ**.
- **Đã loại bỏ triệt để:** SD WebUI (A1111/Forge), NovelAI, RunningHub (Ảnh & Video), Banana / Gemini / OpenAI / Grok / Vertex, ComfyUI Video & Video Studio, Trợ lý AI / linh vật WebGL (`.chatu8` 11.84 MB), Knowledge Base RAG (`transformers.min.js`), TTS/ASR, `msgpack.min.js`, Auto-click, Gesture Drawing.

### 2. Nâng cấp hiệu năng & trải nghiệm ComfyUI
- **ComfyUI Native WebSocket (`/ws`):** Theo dõi tiến trình render từng bước thực tế (`Bước X/Y`), hiển thị ảnh preview trực tiếp và bắt lỗi `execution_error` kèm tên node ngay lập tức (tự rơi về polling `/history` nếu reverse-proxy không hỗ trợ WebSocket).
- **Tắt probe Multi-GPU mặc định:** Không còn gửi `/mgpu/status` (timeout 1.5s) khi dùng ComfyUI cục bộ; có công tắc bật lại trong *Cài đặt chính* nếu dùng proxy đa GPU.
- **Nén ảnh WebP:** Tùy chọn lưu ảnh đệm dạng **WebP (q=0.88)** — giảm ~70% dung lượng mà sắc nét hơn hẳn JPEG.
- **KeepAlive thông minh:** Chỉ ping giữ kết nối ComfyUI khi tab SillyTavern đang hiển thị (`document.visibilityState === "visible"`).
- **Đường dẫn động (`import.meta.url`):** Hoạt động đúng với **mọi tên thư mục / tên repo GitHub**.
- **Tự di chuyển cấu hình cũ:** Nếu trên SillyTavern đã có cài đặt từ `st-chatu8`, lần chạy đầu sẽ tự sao chép phần cấu hình ComfyUI sang `st-comfy-lite`.
- **100% tiếng Việt:** Toàn bộ 12 tab HTML, thanh menu SillyTavern, và lớp dịch runtime (`src/i18n/vi-runtime.js`) cho thông báo/modal động.

---

## Bảng Placeholder cho Workflow JSON của ComfyUI

Hỗ trợ cả **tên tiếng Anh chuẩn mới** (khuyên dùng) lẫn tên cũ từ `st-chatu8`:

| Tham số | Alias mới (tiếng Anh) | Alias cũ (tương thích ngược) |
| --- | --- | --- |
| Prompt dương | `"%prompt%"` | `"%prompt%"` |
| Prompt âm | `"%negative_prompt%"` | `"%negative_prompt%"` |
| Model / Checkpoint | `"%model%"` | `"%MODEL_NAME%"` |
| Sampler | `"%sampler%"` | `"%sampler_name%"` |
| Scheduler | `"%scheduler%"` | `"%scheduler%"` |
| VAE / CLIP | `"%vae%"`, `"%clip%"` | `"%vae%"`, `"%clip%"` |
| Kích thước | `"%width%"`, `"%height%"` | `"%width%"`, `"%height%"` |
| Steps / CFG / Seed | `"%steps%"`, `"%cfg%"`, `"%seed%"` | `"%steps%"`, `"%cfg_scale%"`, `"%seed%"` |
| Ảnh tham chiếu (IP-Adapter) | `"%ref_image%"` | `"%comfyuicankaotupian%"` |
| Trọng số IP-Adapter | `"%ipa_weight%"`, `"%faceid_weight%"`, `"%ipa_detail%"`, `"%ipa_atmosphere%"` | `"%c_quanzhong%"`, `"%c_idquanzhong%"`, `"%c_xijie%"`, `"%c_fenwei%"` |
| Inpaint | `"%inpaint_image%"`, `"%inpaint_mask%"`, `"%inpaint_denoise%"`, `"%inpaint_positive%"`, `"%inpaint_negative%"` | *(giữ nguyên)* |

---

## Cài đặt vào SillyTavern

1. Mở SillyTavern → **Extensions** → **Install extension**.
2. Dán URL repo GitHub của bạn (ví dụ `https://github.com/TEN_CUA_BAN/ten-repo-moi`).
3. Khởi động lại SillyTavern, mở menu **Mở cài đặt ComfyUI Lite** → tab **ComfyUI** → nhập API URL (`http://127.0.0.1:8188`) → bấm **Kết nối & làm mới dữ liệu**.

---

## Đăng lên GitHub cá nhân

Repo này đã đổi remote gốc từ `origin` sang `upstream` để tránh đẩy nhầm lên repo tác giả gốc. Để đăng lên repo GitHub mới của bạn:

1. Tạo một repository trống trên GitHub (ví dụ `https://github.com/TEN_CUA_BAN/st-comfy-lite.git`).
2. *(Tùy chọn)* Cập nhật trường `"homePage"` trong [manifest.json](manifest.json) thành URL repo của bạn để bật kiểm tra cập nhật tự động.
3. Chạy:
   ```bash
   git remote add origin https://github.com/TEN_CUA_BAN/st-comfy-lite.git
   git push -u origin main
   ```

---

## Phát triển & Kiểm tra (Build / Verify)

```bash
npm install      # Cài esbuild và acorn (chỉ dùng khi dev)
npm run build    # Build production -> index.js (minified)
npm run build:dev # Build kèm sourcemap để debug
npm run check    # Chạy 7 kiểm tra cú pháp AST, stub, CSS, tab, tiếng Việt, kích thước
```

Cấu trúc mã nguồn chính:
- `src/index.js`: điểm vào chính
- `src/core-bundle.js`: lõi đã lược bỏ và vá lỗi/tối ưu P0
- `src/comfyui-ws.js`: client WebSocket `/ws` cho ComfyUI
- `src/i18n/vi-runtime.js`: lớp dịch runtime tiếng Việt & cập nhật UI tiến trình/preview WebSocket
- `src/stubs.js`: các hàm giữ chỗ an toàn cho module đã gỡ bỏ
- `scripts/build.mjs`, `scripts/verify.mjs`: script build và kiểm tra tự động

---

## Giấy phép & Ghi công

- Dự án này tuân thủ giấy phép **Aladdin Free Public License (AFPL) v9** (toàn văn xem tại [LICENSE](LICENSE)).
- Tác giả & repo gốc: **从前跟你一样** — [damoshen123/st-chatu8](https://github.com/damoshen123/st-chatu8) (v3.2.8).
- Được phép sao chép, chỉnh sửa và phân phối lại **miễn phí** kèm mã nguồn đầy đủ và ghi rõ nguồn gốc; **nghiêm cấm** phân phối thương mại dưới mọi hình thức.
- Không có bất kỳ bảo hành nào. Người dùng chịu hoàn toàn trách nhiệm đối với nội dung được tạo ra.
