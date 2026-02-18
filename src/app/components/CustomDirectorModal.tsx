
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Loader2, Sparkles, UserPlus, Search, Clapperboard } from "lucide-react";
import { toast } from "sonner";
import { createCustomDirector } from "./CustomDirectorService";
import { useCustomDirectors } from "./CustomDirectorStore";
import { DirectorStyle } from "./DirectorStyles";

interface CustomDirectorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (directorId: string) => void;
}

export function CustomDirectorModal({ isOpen, onClose, onSelect }: CustomDirectorModalProps) {
    const [name, setName] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [preview, setPreview] = useState<DirectorStyle | null>(null);
    const { addDirector } = useCustomDirectors();

    const handleGenerate = async () => {
        if (!name.trim()) return;
        setIsGenerating(true);
        setPreview(null);
        try {
            const profile = await createCustomDirector(name);
            setPreview(profile);
        } catch (err) {
            console.error(err);
            toast.error("Failed to generate director profile. Check your API key.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSave = () => {
        if (!preview) return;
        addDirector(preview);
        onSelect(preview.id);
        toast.success(`Added ${preview.name} to your library!`);
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-lg bg-[#111119] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-white/[0.06] flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <UserPlus className="w-5 h-5 text-amber-400" />
                                <h2 className="text-gray-100 font-bold">Add Custom Director</h2>
                            </div>
                            <button onClick={onClose} className="p-1 rounded-lg text-gray-500 hover:bg-white/[0.06] hover:text-gray-300 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6">
                            {!preview ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
                                            Director Name
                                        </label>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                            <input
                                                type="text"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="e.g. Greta Gerwig, Jordan Peele, George Miller..."
                                                className="w-full pl-9 pr-4 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-amber-400/40 focus:bg-white/[0.06] transition-all"
                                                onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
                                                autoFocus
                                            />
                                        </div>
                                    </div>

                                    <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 text-amber-200/60 text-sm leading-relaxed">
                                        <p className="flex gap-2">
                                            <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                                            We'll research their filmography, visual style, and technical signatures to build a custom AI profile for you.
                                        </p>
                                    </div>

                                    <button
                                        onClick={handleGenerate}
                                        disabled={!name.trim() || isGenerating}
                                        className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold flex items-center justify-center gap-2 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                    >
                                        {isGenerating ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Researching {name}...
                                            </>
                                        ) : (
                                            <>
                                                <Clapperboard className="w-4 h-4" />
                                                Analyze & Create Profile
                                            </>
                                        )}
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/10">
                                        <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: preview.accentColor + "20" }}>
                                            <span className="text-2xl">{preview.portraitEmoji}</span>
                                        </div>
                                        <div>
                                            <h3 className="text-white font-bold text-lg">{preview.name}</h3>
                                            <p className="text-gray-400 text-sm">{preview.knownFor}</p>
                                            <div className="flex flex-wrap gap-1.5 mt-2">
                                                {preview.bestGenres.slice(0, 3).map(g => (
                                                    <span key={g} className="px-1.5 py-0.5 rounded-md bg-white/[0.06] text-gray-300 text-xs font-medium">
                                                        {g}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="prose prose-invert prose-sm max-w-none">
                                        <p className="text-gray-400 text-xs italic border-l-2 border-white/10 pl-3">
                                            "{preview.pacingNotes.slice(0, 120)}..."
                                        </p>
                                    </div>

                                    <div className="flex gap-3 pt-2">
                                        <button
                                            onClick={() => setPreview(null)}
                                            className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:bg-white/[0.04] font-semibold transition-all"
                                        >
                                            <span className="text-xs">Retry</span>
                                        </button>
                                        <button
                                            onClick={handleSave}
                                            className="flex-[2] py-2.5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-500 transition-all flex items-center justify-center gap-2"
                                        >
                                            <UserPlus className="w-4 h-4" />
                                            Use this Style
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
