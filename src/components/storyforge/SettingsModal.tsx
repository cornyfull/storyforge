import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X, Key, Loader2, CheckCircle, AlertTriangle, Trash2, Eye, EyeOff,
  ExternalLink, Zap, Image, FileText, ChevronDown
} from "lucide-react";
import {
  getAPIKeyStatus, saveAPIKey, deleteAPIKey, type APIKeyStatus,
  loadAISettings, saveAISettings, testOpenAIConnection, isOpenAIConfigured
} from "./AIService";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

const MODELS = [
  { value: "gpt-4.1-mini", label: "GPT-4.1 MINI (fast, recommended)" },
  { value: "gpt-4.1-nano", label: "GPT-4.1 NANO (budget, fastest)" },
  { value: "gpt-4.1", label: "GPT-4.1 (powerful)" },
  { value: "gpt-4o-mini", label: "GPT-4O MINI (prev gen, fast)" },
  { value: "gpt-4o", label: "GPT-4O (prev gen, powerful)" },
];

type TestStatus = "untested" | "testing" | "configured" | "chat_ok" | "error";

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  // Server-side key state
  const [serverStatus, setServerStatus] = useState<APIKeyStatus | null>(null);
  const [serverKeyValue, setServerKeyValue] = useState("");
  const [showServerKey, setShowServerKey] = useState(false);
  const [serverLoading, setServerLoading] = useState(false);
  const [serverSaving, setServerSaving] = useState(false);
  const [serverDeleting, setServerDeleting] = useState(false);
  const [serverMessage, setServerMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Local key state
  const [localKey, setLocalKey] = useState("");
  const [showLocalKey, setShowLocalKey] = useState(false);
  const [selectedModel, setSelectedModel] = useState("gpt-4.1-mini");
  const [enableImageGen, setEnableImageGen] = useState(true);
  const [enableDeepScript, setEnableDeepScript] = useState(true);
  const [testStatus, setTestStatus] = useState<TestStatus>("untested");
  const [localSaving, setLocalSaving] = useState(false);
  const [localMessage, setLocalMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (open) {
      setServerLoading(true);
      setServerMessage(null);
      setServerKeyValue("");
      setShowServerKey(false);
      setLocalMessage(null);
      setTestStatus("untested");

      // Load local settings
      const s = loadAISettings();
      setLocalKey(s.openaiApiKey || "");
      setSelectedModel(s.openaiModel || "gpt-4.1-mini");
      setEnableImageGen(s.enableImageGen !== false);
      setEnableDeepScript(s.enableDeepScriptMode !== false);

      // Check server status
      getAPIKeyStatus().then((st) => {
        setServerStatus(st);
        setServerLoading(false);
      });
    }
  }, [open]);

  // ── Server key handlers ──────────────────────────────────────────────
  const handleServerSave = async () => {
    if (serverStatus?.writable === false) {
      setServerMessage({ type: "error", text: "SERVER KEY WRITES DISABLED (MISSING ADMIN TOKEN)" });
      return;
    }
    if (!serverKeyValue.trim()) return;
    setServerSaving(true);
    setServerMessage(null);
    const result = await saveAPIKey(serverKeyValue.trim());
    if (result.success) {
      setServerMessage({ type: "success", text: "API KEY SAVED TO SERVER" });
      setServerKeyValue("");
      const s = await getAPIKeyStatus();
      setServerStatus(s);
    } else {
      setServerMessage({ type: "error", text: result.error || "FAILED TO SAVE KEY" });
    }
    setServerSaving(false);
  };

  const handleServerDelete = async () => {
    if (serverStatus?.writable === false) {
      setServerMessage({ type: "error", text: "SERVER KEY WRITES DISABLED (MISSING ADMIN TOKEN)" });
      return;
    }
    setServerDeleting(true);
    setServerMessage(null);
    const result = await deleteAPIKey();
    if (result.success) {
      setServerMessage({ type: "success", text: "SERVER KEY REMOVED" });
      const s = await getAPIKeyStatus();
      setServerStatus(s);
    } else {
      setServerMessage({ type: "error", text: result.error || "FAILED TO REMOVE KEY" });
    }
    setServerDeleting(false);
  };

  // ── Local key handlers ───────────────────────────────────────────────
  const handleLocalSave = () => {
    setLocalSaving(true);
    setLocalMessage(null);
    const current = loadAISettings();
    saveAISettings({
      ...current,
      openaiApiKey: localKey.trim(),
      openaiModel: selectedModel,
      enableImageGen,
      enableDeepScriptMode: enableDeepScript,
    });
    setLocalMessage({ type: "success", text: "LOCAL SETTINGS SAVED" });
    setTestStatus("untested");
    setLocalSaving(false);
    // Update server status display
    getAPIKeyStatus().then(setServerStatus);
  };

  const handleLocalClear = () => {
    setLocalKey("");
    const current = loadAISettings();
    saveAISettings({ ...current, openaiApiKey: "" });
    setLocalMessage({ type: "success", text: "LOCAL KEY CLEARED" });
    setTestStatus("untested");
    getAPIKeyStatus().then(setServerStatus);
  };

  const handleTest = async () => {
    if (!localKey.trim()) return;
    // Save first so testOpenAIConnection picks it up
    const current = loadAISettings();
    saveAISettings({ ...current, openaiApiKey: localKey.trim(), openaiModel: selectedModel });
    setTestStatus("testing");
    const result = await testOpenAIConnection();
    setTestStatus(result);
  };

  const toggleStyle = (on: boolean): React.CSSProperties => ({
    background: on ? "#00ffff" : "rgba(0,255,255,0.08)",
    borderColor: on ? "#00ffff" : "#00ffff22",
  });

  if (!open) return null;

  const isLocalConfigured = !!localKey.trim() || isOpenAIConfigured();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-6"
          style={{ overflowY: "auto" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0"
            style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)" }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="relative w-full max-w-lg border my-auto"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            style={{
              background: "linear-gradient(180deg, rgba(10,18,8,0.98) 0%, rgba(5,10,5,0.99) 100%)",
              borderColor: "#00ffff44",
              boxShadow: "0 0 40px rgba(0,255,255,0.1), 0 0 80px rgba(0,255,255,0.05)",
              fontFamily: "'Departure Mono', monospace",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b sticky top-0 z-10"
              style={{ borderColor: "#00ffff33", background: "rgba(10,18,8,0.98)" }}>
              <div className="flex items-center gap-3">
                <motion.div className="w-3 h-3 rounded-full"
                  style={{ background: "#00ffff", boxShadow: "0 0 8px rgba(0,255,255,0.5)" }}
                  animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.1, 0.9] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <span className="tracking-widest"
                  style={{ color: "#00ffff", fontSize: "1.15rem", textShadow: "0 0 10px rgba(0,255,255,0.3)" }}>
                  SYSTEM SETTINGS
                </span>
              </div>
              <motion.button onClick={onClose} className="p-2 cursor-pointer" style={{ color: "#888" }}
                whileHover={{ color: "#fff", scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            <div className="px-6 py-6 space-y-8">

              {/* ── LOCAL KEY SECTION ──────────────────────────────── */}
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Zap className="w-4 h-4" style={{ color: "#66ffaa" }} />
                  <span className="tracking-wider" style={{ color: "#66ffaa", fontSize: "0.95rem" }}>
                    LOCAL API KEY
                  </span>
                  <span className="ml-auto text-xs tracking-wider" style={{ color: "#66ffaa44" }}>
                    STORED IN BROWSER
                  </span>
                </div>

                {/* Status badge */}
                {isLocalConfigured && (
                  <div className="flex items-center gap-3 px-4 py-2 border mb-3"
                    style={{ borderColor: "#00ff0033", background: "rgba(0,255,0,0.04)" }}>
                    <CheckCircle className="w-4 h-4" style={{ color: "#00ff00" }} />
                    <span style={{ color: "#66ffaa", fontSize: "0.9rem" }}>
                      {testStatus === "chat_ok" ? "CONNECTION VERIFIED ✓" :
                        testStatus === "error" ? "KEY ERROR — CHECK KEY" :
                          "LOCAL KEY SET"}
                    </span>
                  </div>
                )}

                {/* Key input */}
                <div className="flex gap-2 mb-3">
                  <div className="relative flex-1">
                    <input
                      type={showLocalKey ? "text" : "password"}
                      value={localKey}
                      onChange={(e) => { setLocalKey(e.target.value); setTestStatus("untested"); }}
                      placeholder="sk-..."
                      className="w-full px-4 py-3 border outline-none pr-10"
                      style={{
                        background: "rgba(0,255,255,0.03)", borderColor: "#00ffff22",
                        color: "#66ffaa", fontFamily: "'Departure Mono', monospace", fontSize: "1rem",
                      }}
                      onFocus={(e) => { e.target.style.borderColor = "#00ffff55"; }}
                      onBlur={(e) => { e.target.style.borderColor = "#00ffff22"; }}
                      onKeyDown={(e) => { if (e.key === "Enter") handleLocalSave(); }}
                    />
                    <button onClick={() => setShowLocalKey(!showLocalKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer" style={{ color: "#66ffaa55" }}>
                      {showLocalKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <motion.button onClick={handleLocalSave}
                    disabled={!localKey.trim() && !isLocalConfigured}
                    className="px-4 py-3 border tracking-wider cursor-pointer disabled:opacity-30"
                    style={{ borderColor: "#00ffff", color: "#000", backgroundColor: "#00ffff", fontSize: "0.9rem" }}
                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    {localSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : "SAVE"}
                  </motion.button>
                </div>

                {/* Test + Clear row */}
                <div className="flex gap-2 mb-3">
                  <motion.button onClick={handleTest}
                    disabled={(!localKey.trim() && !isLocalConfigured) || testStatus === "testing"}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border tracking-wider cursor-pointer disabled:opacity-30 text-sm"
                    style={{ borderColor: "#66ffaa44", color: "#66ffaa" }}
                    whileHover={{ borderColor: "#66ffaa" }} whileTap={{ scale: 0.97 }}>
                    {testStatus === "testing" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                    {testStatus === "testing" ? "TESTING..." : testStatus === "chat_ok" ? "VERIFIED ✓" : testStatus === "error" ? "FAILED ✗" : "TEST CONNECTION"}
                  </motion.button>
                  {isLocalConfigured && (
                    <motion.button onClick={handleLocalClear}
                      className="flex items-center gap-1 px-3 py-2 border cursor-pointer text-sm"
                      style={{ borderColor: "#ff444433", color: "#ff6666" }}
                      whileHover={{ borderColor: "#ff4444" }} whileTap={{ scale: 0.97 }}>
                      <Trash2 className="w-3.5 h-3.5" /> CLEAR
                    </motion.button>
                  )}
                </div>

                {/* Model selector */}
                <div className="mb-3">
                  <label className="tracking-wider mb-2 block text-sm" style={{ color: "#66ffaa88" }}>
                    MODEL
                  </label>
                  <div className="relative">
                    <select
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      className="w-full px-4 py-3 border outline-none appearance-none cursor-pointer"
                      style={{
                        background: "rgba(0,255,255,0.03)", borderColor: "#00ffff22",
                        color: "#66ffaa", fontFamily: "'Departure Mono', monospace", fontSize: "0.9rem",
                      }}
                    >
                      {MODELS.map((m) => (
                        <option key={m.value} value={m.value} style={{ background: "#0a1208" }}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: "#66ffaa55" }} />
                  </div>
                </div>

                {/* Toggles */}
                <div className="space-y-3">
                  {/* Image gen toggle */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Image className="w-4 h-4" style={{ color: "#66ffaa66" }} />
                      <span className="tracking-wider text-sm" style={{ color: "#66ffaa88" }}>IMAGE GENERATION</span>
                      <span className="text-xs" style={{ color: "#66ffaa33" }}>(POLLINATIONS, FREE)</span>
                    </div>
                    <button
                      onClick={() => setEnableImageGen(!enableImageGen)}
                      className="relative w-12 h-6 border cursor-pointer transition-all"
                      style={toggleStyle(enableImageGen)}>
                      <div className="absolute top-0.5 w-5 h-5 transition-all"
                        style={{
                          background: enableImageGen ? "#000" : "#66ffaa55",
                          left: enableImageGen ? "calc(100% - 22px)" : "2px",
                        }} />
                    </button>
                  </div>

                  {/* Deep script toggle */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4" style={{ color: "#66ffaa66" }} />
                      <span className="tracking-wider text-sm" style={{ color: "#66ffaa88" }}>DEEP SCRIPT MODE</span>
                      <span className="text-xs" style={{ color: "#66ffaa33" }}>(SLOWER, RICHER)</span>
                    </div>
                    <button
                      onClick={() => setEnableDeepScript(!enableDeepScript)}
                      className="relative w-12 h-6 border cursor-pointer transition-all"
                      style={toggleStyle(enableDeepScript)}>
                      <div className="absolute top-0.5 w-5 h-5 transition-all"
                        style={{
                          background: enableDeepScript ? "#000" : "#66ffaa55",
                          left: enableDeepScript ? "calc(100% - 22px)" : "2px",
                        }} />
                    </button>
                  </div>
                </div>

                {/* Local message */}
                <AnimatePresence>
                  {localMessage && (
                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="flex items-center gap-2 px-4 py-3 border mt-3"
                      style={{
                        borderColor: localMessage.type === "success" ? "#00ff0033" : "#ff444433",
                        background: localMessage.type === "success" ? "rgba(0,255,0,0.04)" : "rgba(255,68,68,0.04)",
                        color: localMessage.type === "success" ? "#66ffaa" : "#ff6666", fontSize: "0.9rem",
                      }}>
                      {localMessage.type === "success" ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <AlertTriangle className="w-4 h-4 flex-shrink-0" />}
                      {localMessage.text}
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>

              {/* ── DIVIDER ────────────────────────────────────────── */}
              <div className="border-t" style={{ borderColor: "#00ffff15" }} />

              {/* ── SERVER KEY SECTION ─────────────────────────────── */}
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Key className="w-4 h-4" style={{ color: "#66ffaa" }} />
                  <span className="tracking-wider" style={{ color: "#66ffaa", fontSize: "0.95rem" }}>
                    SERVER API KEY
                  </span>
                  <span className="ml-auto text-xs tracking-wider" style={{ color: "#66ffaa44" }}>
                    NEVER EXPOSED TO BROWSER
                  </span>
                </div>

                {serverLoading ? (
                  <div className="flex items-center gap-3 py-3" style={{ color: "#66ffaa88" }}>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span style={{ fontSize: "0.9rem" }}>CHECKING SERVER...</span>
                  </div>
                ) : serverStatus?.source === "environment" || serverStatus?.source === "user" ? (
                  <div className="flex items-center gap-3 px-4 py-3 border mb-3"
                    style={{ borderColor: "#00ff0033", background: "rgba(0,255,0,0.04)" }}>
                    <CheckCircle className="w-5 h-5 flex-shrink-0" style={{ color: "#00ff00" }} />
                    <div className="flex-1">
                      <span style={{ color: "#66ffaa", fontSize: "0.9rem" }}>SERVER KEY ACTIVE</span>
                      <span className="ml-3" style={{ color: "#66ffaa55", fontSize: "0.85rem" }}>
                        [{serverStatus.source === "environment" ? "ENV VAR" : "USER SET"}]
                      </span>
                    </div>
                    {serverStatus.source === "user" && (
                      <motion.button onClick={handleServerDelete} disabled={serverDeleting || serverStatus.writable === false}
                        className="p-2 cursor-pointer disabled:opacity-40" style={{ color: "#ff4444" }}
                        whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                        {serverDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </motion.button>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-3 px-4 py-3 border mb-3"
                    style={{ borderColor: "#ff880033", background: "rgba(255,136,0,0.04)" }}>
                    <AlertTriangle className="w-5 h-5 flex-shrink-0" style={{ color: "#ff8800" }} />
                    <span style={{ color: "#ff8800", fontSize: "0.9rem" }}>NO SERVER KEY — USING LOCAL KEY</span>
                  </div>
                )}

                {serverStatus?.writable === false && (
                  <div className="flex items-center gap-3 px-4 py-3 border mb-3"
                    style={{ borderColor: "#ff444433", background: "rgba(255,68,68,0.04)" }}>
                    <AlertTriangle className="w-5 h-5 flex-shrink-0" style={{ color: "#ff6666" }} />
                    <span style={{ color: "#ff6666", fontSize: "0.9rem" }}>
                      SERVER KEY WRITES LOCKED. SET <code style={{ color: "#ff9999" }}>STORYFORGE_ADMIN_TOKEN</code> ON THE SERVER AND
                      <code style={{ color: "#ff9999", marginLeft: 4 }}>VITE_STORYFORGE_ADMIN_TOKEN</code> IN THIS APP.
                    </span>
                  </div>
                )}

                {/* Server key input */}
                <div className="flex gap-2 mb-3">
                  <div className="relative flex-1">
                    <input
                      type={showServerKey ? "text" : "password"}
                      value={serverKeyValue}
                      onChange={(e) => setServerKeyValue(e.target.value)}
                      placeholder="sk-... (save to server)"
                      className="w-full px-4 py-3 border outline-none pr-10"
                      style={{
                        background: "rgba(0,255,255,0.03)", borderColor: "#00ffff22",
                        color: "#66ffaa", fontFamily: "'Departure Mono', monospace", fontSize: "0.9rem",
                      }}
                      onFocus={(e) => { e.target.style.borderColor = "#00ffff55"; }}
                      onBlur={(e) => { e.target.style.borderColor = "#00ffff22"; }}
                      onKeyDown={(e) => { if (e.key === "Enter" && serverStatus?.writable !== false) handleServerSave(); }}
                      disabled={serverStatus?.writable === false}
                    />
                    <button onClick={() => setShowServerKey(!showServerKey)}
                      disabled={serverStatus?.writable === false}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer" style={{ color: "#66ffaa55" }}>
                      {showServerKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <motion.button onClick={handleServerSave} disabled={!serverKeyValue.trim() || serverSaving || serverStatus?.writable === false}
                    className="px-4 py-3 border tracking-wider cursor-pointer disabled:opacity-30"
                    style={{ borderColor: "#00ffff", color: "#000", backgroundColor: "#00ffff", fontSize: "0.9rem" }}
                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    {serverSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : "SAVE"}
                  </motion.button>
                </div>

                <AnimatePresence>
                  {serverMessage && (
                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="flex items-center gap-2 px-4 py-3 border"
                      style={{
                        borderColor: serverMessage.type === "success" ? "#00ff0033" : "#ff444433",
                        background: serverMessage.type === "success" ? "rgba(0,255,0,0.04)" : "rgba(255,68,68,0.04)",
                        color: serverMessage.type === "success" ? "#66ffaa" : "#ff6666", fontSize: "0.9rem",
                      }}>
                      {serverMessage.type === "success" ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                      {serverMessage.text}
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>

              {/* ── FOOTER ─────────────────────────────────────────── */}
              <div className="border-t pt-5" style={{ borderColor: "#00ffff15" }}>
                <p style={{ color: "#66ffaa44", fontSize: "0.85rem", lineHeight: 1.8 }}>
                  LOCAL KEY: STORED IN YOUR BROWSER ONLY. SERVER KEY: STORED SERVER-SIDE,
                  NEVER EXPOSED. EITHER KEY ENABLES AI FEATURES. LOCAL KEY TAKES PRIORITY.
                </p>
                <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-3 tracking-wider transition-colors"
                  style={{ color: "#00ffff66", fontSize: "0.85rem" }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = "#00ffff"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "#00ffff66"; }}>
                  <ExternalLink className="w-3.5 h-3.5" />
                  GET YOUR API KEY AT PLATFORM.OPENAI.COM
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
