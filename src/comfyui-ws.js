/**
 * Theo dõi tiến trình sinh ảnh ComfyUI theo thời gian thực qua WebSocket chuẩn (/ws).
 * Tự động rơi về (fallback) chế độ polling HTTP /history nếu kết nối WS không khả dụng.
 */
export function createComfyWebSocketMonitor(baseUrl, clientId, promptId, callbacks = {}) {
    const {
        onProgress = null,
        onExecuting = null,
        onPreview = null,
        onExecuted = null,
        onError = null,
        signal = null,
    } = callbacks;

    if (typeof WebSocket === "undefined" || !baseUrl || !promptId) {
        return { close: () => {}, isConnected: () => false };
    }

    let closed = false;
    let connected = false;
    let ws = null;
    let lastPreviewUrl = null;

    const toWsUrl = (rawUrl) => {
        const clean = String(rawUrl || "").replace(/\/+$/, "");
        const wsBase = clean.replace(/^http:\/\//i, "ws://").replace(/^https:\/\//i, "wss://");
        const cid = encodeURIComponent(clientId || `st-comfy-lite-${Date.now()}`);
        return `${wsBase}/ws?clientId=${cid}`;
    };

    const revokeLastPreview = () => {
        if (lastPreviewUrl) {
            try {
                URL.revokeObjectURL(lastPreviewUrl);
            } catch {}
            lastPreviewUrl = null;
        }
    };

    const close = () => {
        if (closed) return;
        closed = true;
        connected = false;
        if (signal && abortHandler) {
            try {
                signal.removeEventListener("abort", abortHandler);
            } catch {}
        }
        if (ws) {
            try {
                ws.onopen = null;
                ws.onmessage = null;
                ws.onerror = null;
                ws.onclose = null;
                if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
                    ws.close();
                }
            } catch {}
            ws = null;
        }
        // Không revoke ngay preview cuối cùng nếu caller vẫn đang hiển thị, chỉ dọn sau 5s
        if (lastPreviewUrl) {
            const urlToRevoke = lastPreviewUrl;
            lastPreviewUrl = null;
            setTimeout(() => {
                try {
                    URL.revokeObjectURL(urlToRevoke);
                } catch {}
            }, 5000);
        }
    };

    const abortHandler = () => close();

    try {
        if (signal?.aborted) {
            return { close: () => {}, isConnected: () => false };
        }
        ws = new WebSocket(toWsUrl(baseUrl));
        ws.binaryType = "arraybuffer";

        if (signal) {
            signal.addEventListener("abort", abortHandler, { once: true });
        }

        ws.onopen = () => {
            if (closed) return;
            connected = true;
        };

        ws.onmessage = (event) => {
            if (closed) return;
            // Khung nhị phân b_preview của ComfyUI: 8 byte header (uint32 eventType + uint32 imageType) + image bytes
            if (event.data instanceof ArrayBuffer) {
                if (!onPreview || event.data.byteLength <= 8) return;
                try {
                    const view = new DataView(event.data);
                    const eventType = view.getUint32(0, false);
                    if (eventType !== 1) return; // 1 = PREVIEW_IMAGE
                    const imageType = view.getUint32(4, false);
                    const mime = imageType === 2 ? "image/png" : "image/jpeg";
                    const blob = new Blob([event.data.slice(8)], { type: mime });
                    const url = URL.createObjectURL(blob);
                    revokeLastPreview();
                    lastPreviewUrl = url;
                    onPreview(url);
                } catch {}
                return;
            }

            if (typeof event.data !== "string") return;
            let msg;
            try {
                msg = JSON.parse(event.data);
            } catch {
                return;
            }
            const type = msg?.type;
            const data = msg?.data;
            if (!data) return;

            // Lọc đúng tác vụ hiện tại nếu ComfyUI gửi kèm prompt_id
            if (data.prompt_id && data.prompt_id !== promptId) return;

            if (type === "progress" && onProgress) {
                const value = Number(data.value || 0);
                const max = Number(data.max || 0);
                if (max > 0) {
                    onProgress(value, max, data.node || "");
                }
            } else if (type === "executing" && onExecuting) {
                onExecuting(data.node ?? null);
                if (data.node === null) {
                    if (onExecuted) onExecuted(data);
                    close();
                }
            } else if (type === "executed" && onExecuted) {
                onExecuted(data);
            } else if (type === "execution_error") {
                const nodeLabel = data.node_type || data.node_id || "không rõ";
                const reason = data.exception_message || "Lỗi thực thi trên ComfyUI";
                if (onError) {
                    onError(new Error(`Lỗi node ComfyUI (${nodeLabel}): ${reason}`));
                }
                close();
            }
        };

        ws.onerror = () => {
            // Im lặng để không làm phiền console nếu reverse-proxy không bật WS; polling HTTP vẫn tiếp tục chạy.
            connected = false;
        };

        ws.onclose = () => {
            connected = false;
            ws = null;
        };
    } catch {
        connected = false;
        ws = null;
    }

    return {
        close,
        isConnected: () => connected,
    };
}
