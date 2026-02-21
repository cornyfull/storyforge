import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Clapperboard, Lightbulb, Film, Zap, Radio } from "lucide-react";
import { RetroLayout, RetroButton } from "./RetroLayout";
import { AmbientVisualizer } from "./AmbientVisualizer";
import { useState, useEffect } from "react";

export function Welcome() {
  const navigate = useNavigate();
  const [bootSequence, setBootSequence] = useState(0);
  const [showContent, setShowContent] = useState(false);
  const [glitchText, setGlitchText] = useState(false);

  const bootLines = [
    "INITIALIZING STORYFORGE SYSTEM v3.0.0...",
    "LOADING NARRATIVE ENGINE.............. OK",
    "CALIBRATING DIRECTOR STYLE MATRIX.... OK",
    "CONNECTING IDEA GENERATOR ARRAY...... OK",
    "INDEXING STORY LIBRARY [8 COLLECTIONS] OK",
    "STORYBOARD RENDERER ONLINE........... OK",
    "ALL SYSTEMS NOMINAL. WELCOME, FILMMAKER.",
  ];

  useEffect(() => {
    if (bootSequence < bootLines.length) {
      const timer = setTimeout(() => setBootSequence(prev => prev + 1), 350);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => setShowContent(true), 250);
      return () => clearTimeout(timer);
    }
  }, [bootSequence]);

  // Periodic glitch effect
  useEffect(() => {
    const t = setInterval(() => {
      setGlitchText(true);
      setTimeout(() => setGlitchText(false), 120);
    }, 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <RetroLayout>
      <div className="min-h-screen flex flex-col items-center justify-center px-6 pb-16 relative">
        {/* Background decorative grid */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div className="absolute top-[12%] left-[6%] opacity-20"
            animate={{ y: [0, -15, 0], opacity: [0.1, 0.3, 0.1] }}
            transition={{ duration: 8, repeat: Infinity }}
          >
            <AmbientVisualizer color="#00ff00" size="lg" />
          </motion.div>
          <motion.div className="absolute top-[20%] right-[3%] opacity-15"
            animate={{ y: [0, 10, 0], opacity: [0.08, 0.25, 0.08] }}
            transition={{ duration: 10, repeat: Infinity, delay: 2 }}
          >
            <AmbientVisualizer color="#00ffff" size="md" />
          </motion.div>
          <motion.div className="absolute bottom-[35%] left-[10%] opacity-10"
            animate={{ y: [0, -8, 0], opacity: [0.05, 0.2, 0.05] }}
            transition={{ duration: 7, repeat: Infinity, delay: 4 }}
          >
            <AmbientVisualizer color="#ff00ff" size="md" />
          </motion.div>
          <motion.div className="absolute bottom-[20%] right-[8%] opacity-10"
            animate={{ y: [0, 12, 0], opacity: [0.05, 0.22, 0.05] }}
            transition={{ duration: 9, repeat: Infinity, delay: 1 }}
          >
            <AmbientVisualizer color="#ffff00" size="sm" />
          </motion.div>
          {/* Extra floating particles */}
          {Array.from({ length: 8 }, (_, i) => (
            <motion.div
              key={`particle-${i}`}
              className="absolute rounded-full"
              style={{
                width: 2 + Math.random() * 3,
                height: 2 + Math.random() * 3,
                left: `${10 + Math.random() * 80}%`,
                top: `${10 + Math.random() * 80}%`,
                background: ["#00ff00", "#ff00ff", "#00ffff", "#ffff00", "#ff8800", "#8800ff"][i % 6],
              }}
              animate={{
                y: [0, -20 - Math.random() * 30, 0],
                opacity: [0, 0.6, 0],
                scale: [0.5, 1, 0.5],
              }}
              transition={{ duration: 3 + Math.random() * 4, repeat: Infinity, delay: i * 0.8 }}
            />
          ))}
        </div>

        {/* Boot Sequence */}
        <div className="w-full max-w-3xl mb-14 relative z-10">
          {bootLines.slice(0, bootSequence).map((line, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.15 }}
              className="mb-2.5"
              style={{
                color: i === bootLines.length - 1 ? "#66ffaa" : "#66ffaa99",
                fontFamily: "'Departure Mono', monospace",
                fontSize: "1.2rem",
                lineHeight: 1.8,
                textShadow: i === bootLines.length - 1 ? "0 0 12px rgba(0,255,100,0.4)" : "none",
              }}
            >
              {`> ${line}`}
            </motion.div>
          ))}
          {bootSequence < bootLines.length && (
            <motion.span
              className="inline-block w-3.5 h-6 bg-green-400"
              style={{ boxShadow: "0 0 8px rgba(0,255,0,0.6)" }}
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 0.6, repeat: Infinity }}
            />
          )}
        </div>

        {/* Main Content */}
        <AnimatePresence>
          {showContent && (
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col items-center relative z-10"
            >
              {/* Logo */}
              <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="mb-12 relative">
                <motion.div
                  className="w-32 h-32 border-2 flex items-center justify-center"
                  style={{
                    borderColor: "#00ff00",
                    boxShadow: "0 0 40px rgba(0,255,0,0.25), inset 0 0 40px rgba(0,255,0,0.05)",
                  }}
                  animate={{ boxShadow: ["0 0 30px rgba(0,255,0,0.2), inset 0 0 30px rgba(0,255,0,0.05)", "0 0 50px rgba(0,255,0,0.35), inset 0 0 50px rgba(0,255,0,0.1)", "0 0 30px rgba(0,255,0,0.2), inset 0 0 30px rgba(0,255,0,0.05)"] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <Clapperboard className="w-16 h-16" style={{ color: "#00ff00" }} />
                </motion.div>
                <motion.div
                  className="absolute inset-0 border-2"
                  style={{ borderColor: "#00ff0044" }}
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <motion.div
                  className="absolute inset-0 border"
                  style={{ borderColor: "#ff00ff22" }}
                  animate={{ scale: [1, 1.35, 1], opacity: [0.3, 0, 0.3] }}
                  transition={{ duration: 2.5, repeat: Infinity, delay: 0.3 }}
                />
              </motion.div>

              {/* Title */}
              <motion.h1
                className="text-center mb-5 tracking-widest"
                style={{
                  color: glitchText ? "#ff00ff" : "#66ffaa",
                  fontFamily: "'Departure Mono', monospace",
                  fontSize: "2.8rem",
                  textShadow: glitchText
                    ? "3px 0 #00ffff, -3px 0 #ff00ff, 0 0 30px rgba(255,0,255,0.5)"
                    : "0 0 30px rgba(0,255,0,0.4), 0 0 60px rgba(0,255,0,0.15)",
                  transition: "color 0.05s, text-shadow 0.05s",
                }}
              >
                [ STORYFORGE ]
              </motion.h1>

              <motion.p
                className="text-center mb-16 tracking-wider"
                style={{ color: "#88ccbb", fontSize: "1.3rem", textShadow: "0 0 15px rgba(0,255,255,0.2)" }}
              >
                AI-POWERED STORYBOARD CREATION SYSTEM
              </motion.p>

              {/* Feature Icons */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-10 sm:gap-16 mb-18"
              >
                {[
                  { icon: Lightbulb, label: "BRAINSTORM", color: "#ffff00" },
                  { icon: Zap, label: "GENERATE", color: "#ff00ff" },
                  { icon: Film, label: "STORYBOARD", color: "#00ffff" },
                ].map((item, i) => (
                  <motion.div
                    key={item.label}
                    className="flex flex-col items-center gap-4"
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.4 }}
                  >
                    <motion.div
                      className="w-24 h-24 border flex items-center justify-center"
                      style={{
                        borderColor: `${item.color}55`,
                        boxShadow: `0 0 20px ${item.color}18`,
                      }}
                      whileHover={{ boxShadow: `0 0 30px ${item.color}33`, borderColor: `${item.color}88` }}
                    >
                      <item.icon className="w-11 h-11" style={{ color: item.color }} />
                    </motion.div>
                    <span className="tracking-wider" style={{ color: `${item.color}cc`, fontSize: "1.1rem", textShadow: `0 0 8px ${item.color}33` }}>
                      {item.label}
                    </span>
                  </motion.div>
                ))}
              </motion.div>

              {/* CTA */}
              <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="mt-4">
                <RetroButton
                  onClick={() => navigate("/dashboard")}
                  color="#00ff00"
                  variant="filled"
                  className="!px-16 !py-5 tracking-widest !text-[1.2rem]"
                >
                  ENTER STORYFORGE
                </RetroButton>
              </motion.div>

              {/* Status line */}
              <motion.div
                className="mt-14 tracking-wider text-center flex items-center gap-3"
                style={{ color: "#66ffaa55", fontSize: "1.05rem" }}
                animate={{ opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Radio className="w-4 h-4" style={{ color: "#66ffaa44" }} />
                SYS.STATUS: READY &bull; NARRATIVE.ENGINE: ONLINE &bull; 80+ CONCEPTS LOADED
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </RetroLayout>
  );
}