import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { Pen, Lightbulb, Film, ArrowRight } from "lucide-react";

export function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0c0c14] flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-emerald-900/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-violet-900/15 rounded-full blur-3xl" />
        <div className="absolute top-1/4 left-10 w-64 h-64 bg-blue-900/15 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col items-center max-w-xl px-8">
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-6"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-[#58CC02] to-[#46a302] rounded-3xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Pen className="w-12 h-12 text-white" />
          </div>
        </motion.div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="text-[#58CC02] tracking-tight mb-3"
          style={{ fontSize: "2rem", fontWeight: 700 }}
        >
          Corn's World Builder
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="text-gray-500 mb-10"
          style={{ fontSize: "0.9rem", fontWeight: 500 }}
        >
          Idea to storyboard, powered by AI
        </motion.p>

        {/* Feature pills */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="flex items-center gap-4 mb-14"
        >
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            className="flex flex-col items-center gap-2"
          >
            <div className="w-16 h-16 bg-amber-500/15 border border-amber-500/20 rounded-2xl flex items-center justify-center">
              <Lightbulb className="w-8 h-8 text-amber-400" />
            </div>
            <span className="text-gray-500" style={{ fontSize: "0.72rem", fontWeight: 600 }}>Brainstorm</span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-gray-600"
          >
            <ArrowRight className="w-5 h-5" />
          </motion.div>
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{
              repeat: Infinity,
              duration: 3,
              ease: "easeInOut",
              delay: 0.5,
            }}
            className="flex flex-col items-center gap-2"
          >
            <div className="w-16 h-16 bg-violet-500/15 border border-violet-500/20 rounded-2xl flex items-center justify-center">
              <Pen className="w-8 h-8 text-violet-400" />
            </div>
            <span className="text-gray-500" style={{ fontSize: "0.72rem", fontWeight: 600 }}>Generate</span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-gray-600"
          >
            <ArrowRight className="w-5 h-5" />
          </motion.div>
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{
              repeat: Infinity,
              duration: 3,
              ease: "easeInOut",
              delay: 1,
            }}
            className="flex flex-col items-center gap-2"
          >
            <div className="w-16 h-16 bg-blue-500/15 border border-blue-500/20 rounded-2xl flex items-center justify-center">
              <Film className="w-8 h-8 text-blue-400" />
            </div>
            <span className="text-gray-500" style={{ fontSize: "0.72rem", fontWeight: 600 }}>Storyboard</span>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="w-full max-w-sm"
        >
          <button
            onClick={() => navigate("/dashboard")}
            className="w-full py-4 rounded-2xl text-white tracking-wide uppercase cursor-pointer transition-all hover:brightness-110 active:translate-y-0.5"
            style={{
              fontSize: "0.9rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              background: "#58CC02",
              boxShadow: "0 4px 0 #46a302",
            }}
          >
            Open Corn's World Builder
          </button>
        </motion.div>
      </div>
    </div>
  );
}
