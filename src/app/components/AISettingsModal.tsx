import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Settings,
  Sparkles,
  Check,
  ExternalLink,
  Shield,
  Globe,
  Wifi,
  WifiOff,
  Loader2,
  CheckCircle2,
  XCircle,
  RefreshCw,
  BookText,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  loadAISettings,
  saveAISettings,
  type AISettings,
  testOpenAIConnection,
  isOpenAIConfigured,
  type OpenAIStatus,
} from "./AIService";

interface AISettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const OPENAI_MODELS = [
  { id: "gpt-4.1-mini", label: "GPT-4.1 mini", desc: "Fast and strong quality (recommended)" },
  { id: "gpt-4o-mini", label: "GPT-4o mini", desc: "Low latency, efficient for iteration" },
  { id: "gpt-4o", label: "GPT-4o", desc: "Higher quality multi-purpose model" },
  { id: "gpt-4.1", label: "GPT-4.1", desc: "Highest quality option in this app" },
];

export function AISettingsModal({ isOpen, onClose }: AISettingsModalProps) {
  const [settings, setSettings] = useState<AISettings>(loadAISettings);
  const [saved, setSaved] = useState(false);
  const [openaiStatus, setOpenaiStatus] = useState<OpenAIStatus>({ state: "untested" });
  const [showApiKey, setShowApiKey] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const loaded = loadAISettings();
      setSettings(loaded);
      setSaved(false);
      setOpenaiStatus(
        isOpenAIConfigured(loaded)
          ? { state: "configured", detail: "API key found and ready to test" }
          : { state: "untested" }
      );
      setShowApiKey(false);
    }
  }, [isOpen]);

  const handleTestOpenAI = useCallback(async () => {
    setOpenaiStatus({ state: "testing" });
    try {
      const result = await testOpenAIConnection(settings);
      setOpenaiStatus(result);
    } catch (err) {
      setOpenaiStatus({
        state: "error",
        detail: err instanceof Error ? err.message : String(err),
        reason: "unknown",
      });
    }
  }, [settings]);

  const handleSave = () => {
    saveAISettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-[#1a1a28] rounded-3xl p-8 w-full max-w-lg shadow-2xl border border-white/[0.08] max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center">
                  <Settings className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-gray-100" style={{ fontWeight: 700, fontSize: "1.2rem" }}>
                    AI Settings
                  </h2>
                  <p className="text-gray-400" style={{ fontSize: "0.78rem" }}>
                    OpenAI text + Pollinations image generation
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-white/[0.06] text-gray-500 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Provider info */}
            <div className="mb-6 p-4 rounded-2xl bg-violet-500/[0.06] border border-violet-500/15">
              <div className="flex items-center gap-2 mb-2">
                <Globe className="w-5 h-5 text-violet-400" />
                <span style={{ fontWeight: 700, fontSize: "0.9rem" }} className="text-gray-100">OpenAI</span>
              </div>
              <p className="text-gray-400" style={{ fontSize: "0.78rem", lineHeight: 1.5 }}>
                Text generation uses your OpenAI API key and selected model. Images are generated via Pollinations AI (free, no key).
              </p>
              <a
                href="https://platform.openai.com/docs"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-2 text-violet-400 hover:text-violet-300 transition-colors"
                style={{ fontSize: "0.75rem", fontWeight: 600 }}
              >
                OpenAI docs
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* API key */}
            <div className="mb-6">
              <label
                className="block text-gray-300 mb-2"
                style={{ fontSize: "0.9rem", fontWeight: 600 }}
              >
                OpenAI API Key
              </label>
              <div className="relative">
                <input
                  type={showApiKey ? "text" : "password"}
                  value={settings.openaiApiKey}
                  onChange={(e) => setSettings((s) => ({ ...s, openaiApiKey: e.target.value }))}
                  placeholder="sk-proj-..."
                  className="w-full pr-11 px-4 py-3 rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 placeholder:text-gray-500 focus:outline-none focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/15 transition-all"
                  autoComplete="off"
                  spellCheck={false}
                />
                <button
                  onClick={() => setShowApiKey((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-white/[0.06] cursor-pointer transition-all"
                  title={showApiKey ? "Hide key" : "Show key"}
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-gray-500 mt-1.5" style={{ fontSize: "0.72rem", lineHeight: 1.4 }}>
                Stored in this browser only. You can also set <code>VITE_OPENAI_API_KEY</code> in local env.
              </p>
            </div>

            {/* Model selection */}
            <div className="mb-6">
              <label
                className="block text-gray-300 mb-2"
                style={{ fontSize: "0.9rem", fontWeight: 600 }}
              >
                Preferred Model
              </label>
              <p className="text-gray-500 mb-3" style={{ fontSize: "0.75rem" }}>
                If this model is unavailable, Corn's World Builder will automatically try the next one in the chain.
              </p>
              <div className="space-y-2">
                {OPENAI_MODELS.map((model) => (
                  <button
                    key={model.id}
                    onClick={() => setSettings((s) => ({ ...s, openaiModel: model.id }))}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                      settings.openaiModel === model.id
                        ? "border-violet-400/50 bg-violet-500/10"
                        : "border-white/10 hover:border-white/20 hover:bg-white/[0.03]"
                    }`}
                  >
                    <div className="text-left">
                      <span
                        className={`block ${settings.openaiModel === model.id ? "text-violet-400" : "text-gray-200"}`}
                        style={{ fontWeight: 600, fontSize: "0.85rem" }}
                      >
                        {model.label}
                      </span>
                      <span className="text-gray-500 block" style={{ fontSize: "0.72rem" }}>
                        {model.desc}
                      </span>
                    </div>
                    {settings.openaiModel === model.id && (
                      <Check className="w-4 h-4 text-violet-400" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Image generation toggle */}
            <div className="mb-6">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <div>
                    <span className="text-gray-200 block" style={{ fontWeight: 600, fontSize: "0.9rem" }}>
                      AI Image Generation
                    </span>
                    <span className="text-gray-500 block" style={{ fontSize: "0.75rem" }}>
                      Generate reference images from panel descriptions
                    </span>
                  </div>
                </div>
                <button
                  onClick={() =>
                    setSettings((s) => ({ ...s, enableImageGen: !s.enableImageGen }))
                  }
                  className={`w-12 h-7 rounded-full cursor-pointer transition-all relative ${
                    settings.enableImageGen ? "bg-[#58CC02]" : "bg-white/15"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white absolute top-1 transition-all shadow-sm ${
                      settings.enableImageGen ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Deep screenplay research toggle */}
            <div className="mb-6">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <BookText className="w-5 h-5 text-cyan-400" />
                  <div>
                    <span className="text-gray-200 block" style={{ fontWeight: 600, fontSize: "0.9rem" }}>
                      Deep Script Mode
                    </span>
                    <span className="text-gray-500 block" style={{ fontSize: "0.75rem" }}>
                      Pull screenplay and quote patterns from legal web sources for richer dialogue and scene structure
                    </span>
                  </div>
                </div>
                <button
                  onClick={() =>
                    setSettings((s) => ({ ...s, enableDeepScriptMode: !s.enableDeepScriptMode }))
                  }
                  className={`w-12 h-7 rounded-full cursor-pointer transition-all relative ${
                    settings.enableDeepScriptMode ? "bg-[#58CC02]" : "bg-white/15"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white absolute top-1 transition-all shadow-sm ${
                      settings.enableDeepScriptMode ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* OpenAI connection diagnostics */}
            <div className="mb-6 p-4 rounded-2xl bg-[#12121e] border border-white/[0.06]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-gray-300" style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                  Connection Status
                </span>
                <button
                  onClick={handleTestOpenAI}
                  disabled={openaiStatus.state === "testing"}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500/15 text-violet-400 hover:bg-violet-500/25 disabled:opacity-50 cursor-pointer transition-all"
                  style={{ fontSize: "0.72rem", fontWeight: 600 }}
                >
                  {openaiStatus.state === "testing" ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3 h-3" />
                  )}
                  {openaiStatus.state === "testing" ? "Testing..." : "Test Connection"}
                </button>
              </div>

              <div className="flex items-start gap-2">
                {openaiStatus.state === "untested" && (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-gray-500 mt-0.5 shrink-0" />
                    <span className="text-gray-500" style={{ fontSize: "0.72rem" }}>
                      Not tested yet — add a key and click "Test Connection"
                    </span>
                  </>
                )}
                {openaiStatus.state === "testing" && (
                  <>
                    <Loader2 className="w-3.5 h-3.5 text-violet-400 mt-0.5 shrink-0 animate-spin" />
                    <span className="text-violet-300" style={{ fontSize: "0.72rem" }}>
                      Testing OpenAI chat completion...
                    </span>
                  </>
                )}
                {openaiStatus.state === "configured" && (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-amber-300 block" style={{ fontSize: "0.72rem", fontWeight: 600 }}>
                        API key configured
                      </span>
                      <span className="text-gray-500 block" style={{ fontSize: "0.68rem" }}>
                        {openaiStatus.detail}
                      </span>
                    </div>
                  </>
                )}
                {openaiStatus.state === "chat_ok" && (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-emerald-300 block" style={{ fontSize: "0.72rem", fontWeight: 600 }}>
                        OpenAI is working
                      </span>
                      <span className="text-gray-500 block" style={{ fontSize: "0.68rem" }}>
                        {openaiStatus.detail} — tested via {openaiStatus.model}
                      </span>
                    </div>
                  </>
                )}
                {openaiStatus.state === "error" && (
                  <>
                    <XCircle className="w-3.5 h-3.5 text-red-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-red-300 block" style={{ fontSize: "0.72rem", fontWeight: 600 }}>
                        {openaiStatus.reason === "config" ? "Missing API key" :
                         openaiStatus.reason === "auth" ? "Invalid API key or authorization issue" :
                         openaiStatus.reason === "timeout" ? "Connection timed out" :
                         openaiStatus.reason === "network" ? "Network error reaching OpenAI" :
                         openaiStatus.reason === "chat" ? "Chat request failed" :
                         "Connection failed"}
                      </span>
                      <span className="text-gray-500 block mt-0.5" style={{ fontSize: "0.66rem", lineHeight: 1.4, wordBreak: "break-word" }}>
                        {openaiStatus.detail}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Privacy note */}
            <div className="flex items-start gap-2 mb-6 p-3 bg-amber-500/10 rounded-xl border border-amber-500/15">
              <Shield className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-amber-300/70" style={{ fontSize: "0.75rem", lineHeight: 1.5 }}>
                Your OpenAI API key is stored locally in this browser. Story prompts are sent to OpenAI for text generation. Images use Pollinations AI.
              </p>
            </div>

            {/* Save */}
            <button
              onClick={handleSave}
              className="w-full py-3.5 rounded-2xl text-white cursor-pointer transition-all hover:brightness-110 active:translate-y-0.5 flex items-center justify-center gap-2"
              style={{
                fontWeight: 700,
                fontSize: "0.9rem",
                background: saved ? "#58CC02" : "linear-gradient(135deg, #7C3AED, #5B21B6)",
                boxShadow: saved ? "0 4px 0 #46a302" : "0 4px 0 #3B0764",
              }}
            >
              {saved ? (
                <>
                  <Check className="w-5 h-5" />
                  Saved!
                </>
              ) : (
                "Save Settings"
              )}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
