/**
 * Các hàm giữ chỗ (stub) an toàn cho những module đã được lược bỏ
 * trong bản ST ComfyUI Lite (chỉ giữ lại ComfyUI tạo ảnh tĩnh + lõi phụ trợ).
 */
const noop = () => {};
const asyncNoop = async () => {};
const unsupportedVertex = () => {
    throw new Error("GCP Vertex không được hỗ trợ trong bản ST ComfyUI Lite.");
};

// AI Assistant & Mascot (đã loại bỏ)
export const init_aiAssistant = noop;
export const initAiAssistant = noop;
export const init_tts = noop;
export const initializeTTS = noop;
export const init_asr = noop;
export const initializeASR = noop;

// ConfigHelper / HelpTips (đã loại bỏ)
export const init_configUIRefresh = noop;
export const refreshAffectedUI = noop;
export const configUIRefresh_exports = { refreshAffectedUI };
export const injectHelpTips = noop;
export const removeHelpTips = noop;
export const initHelpTipInteractions = noop;

// Auto-click / Gesture / ClickTrigger (đã loại bỏ)
export const initAutoLLMClick = noop;
export const initClickTriggerMonitor = noop;
export const stopClickTriggerMonitor = noop;
export const initGestureMonitor = noop;
export const stopGestureMonitor = noop;
export const recordGesture = noop;
export const playOpeningVideo = noop;

// Video & GorkVideo (đã loại bỏ)
export const init_gorkVideo = noop;
export const setGorkTriggerGeneration = noop;
export const showGorkVideoDialog = noop;
export const init_comfyuiVideo = noop;
export const comfyuiVideo_exports = {};
export const generateComfyUIRefVideo = asyncNoop;
export const initComfyUIVideoUI = noop;
export const init_runninghubVideo = noop;
export const runninghubVideo_exports = {};
export const generateRunningHubRefVideo = asyncNoop;
export const initVideoAssets = noop;
export const renderAssetsList = noop;
export const refreshVideoAssetGenUI = noop;
export const initVideoAssetGenUI = noop;
export const init_videoAssetPicker = noop;
export const openVideoAssetPicker = noop;
export const init_videoAssetsService = noop;
export const formatVideoAssetsForLLM = () => "";
export const init_videoInserter = noop;
export const parseVideosFromPrompt = () => [];

// NovelAI (đã loại bỏ)
export const init_novelai = noop;
export const replaceWithnovelai = noop;
export const init_novelaiInpaint = noop;
export const showNovelAIInpaintDialog = () => {
    if (typeof toastr !== "undefined") toastr.warning("NovelAI Inpaint đã bị loại bỏ. Vui lòng dùng ComfyUI Inpaint.");
};
export const init_positionEditor = noop;
export const openPositionEditorDialog = noop;
export const init_novelaiTokenCalculator = noop;
export const calculateNovelAITokens = () => 0;
export const getNovelAIQualityPresetsText = () => "";
export const getNovelAIMaxTokens = () => 512;
export const init_novelai_ui = noop;
export const saveModelConfigFromUI = noop;
export const loadModelConfigIntoUI = noop;
export const updateNovelaiModelUIState = noop;
export const refreshNovelaiUIFromSettings = noop;
export const updateNovelaiOtherSiteVisibility = noop;
export const initNovelaiUI = noop;
export const NOVELAI_MODEL_PARAM_KEYS = [];
export const init_vibeGroupEditor = noop;
export const initVibeGroupEditor = noop;
export const init_vibeStorageMigration = noop;
export const migrateVibeStorageToServer = async () => ({ migrated: 0, skipped: 0, failed: 0 });
export const formatVibeStorageMigrationResult = () => "Tính năng Vibe Transfer đã được loại bỏ trong bản Lite.";
export const initVibeGenerator = noop;
export const init_charRefGroupEditor = noop;
export const initCharRefGroupEditor = noop;
export const init_preciseCharRefGroupEditor = noop;
export const initPreciseCharRefGroupEditor = noop;

// Banana / RunningHub / SD / Vertex (đã loại bỏ)
export const init_banana = noop;
export const bananaGenerate = () => {
    if (typeof toastr !== "undefined") toastr.warning("Chế độ Banana/Video/Sửa ảnh cloud đã bị loại bỏ. Vui lòng dùng ComfyUI.");
};
export const replaceWithBanana = noop;
export const initBananaUI = noop;
export const init_bananaCharacter = noop;
export const setupBananaCharacterControls = noop;
export const loadBananaCharacterPresetList = noop;
export const loadBananaCharacterPreset = noop;
export const init_runninghub = noop;
export const replaceWithRunningHub = noop;
export const initRunningHubUI = noop;
export const replaceWithSd = noop;
export const init_vertexService = noop;
export const getVertexAccessToken = unsupportedVertex;
export const buildVertexEndpoint = unsupportedVertex;
export const convertOpenAIToVertexGemini = unsupportedVertex;
export const convertVertexToOpenAIResponse = unsupportedVertex;
export const convertVertexSSEToOpenAIChunk = unsupportedVertex;

// Knowledge Base / RAG (đã loại bỏ)
export const init_knowledgeBaseService = noop;
export const isKnowledgeBaseEnabled = () => false;
export const initKnowledgeBaseSettings = noop;
export const refreshKnowledgeBaseSettings = noop;

// FAB WebGL Video & PiP (đã loại bỏ)
export const init_fabPipManager = noop;
export const isFabPipActive = () => false;
export const openFabPip = noop;
export const closeFabPip = noop;
export const notifyToast = noop;
export const init_fabVideoController = noop;
export const initVideoController = noop;
export const init_fabVideoPlayerWebGL = noop;
export const createVideoPlayer = () => null;
export const checkWebGLSupport = () => false;

// Dữ liệu ảnh terminal cũ (đã loại bỏ)
export const init_linuxTerminalImageData = noop;
export const LINUX_TERMINAL_IMAGE_BASE64 = "";
