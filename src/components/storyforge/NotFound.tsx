import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { AlertTriangle, Radio } from "lucide-react";
import { RetroLayout, RetroButton } from "./RetroLayout";
import { useState, useEffect } from "react";

export function NotFound() {
  const navigate = useNavigate();
  const [glitch, setGlitch] = useState(false);

  useEffect(() => {
    const t = setInterval(() => {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 150);
    }, 3000);
    return () => clearInterval(t);
  }, []);

  return (
    <RetroLayout>
      <div className="min-h-screen flex flex-col items-center justify-center px-6 pb-32">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center"
        >
          <motion.div
            className="w-32 h-32 border-2 flex items-center justify-center mb-12"
            style={{ borderColor: "#ff444466" }}
            animate={{ borderColor: ["#ff444466", "#ff4444", "#ff444466"], boxShadow: ["0 0 20px rgba(255,0,0,0.1)", "0 0 40px rgba(255,0,0,0.25)", "0 0 20px rgba(255,0,0,0.1)"] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <AlertTriangle className="w-16 h-16" style={{ color: "#ff4444" }} />
          </motion.div>

          <motion.div
            className="text-center mb-5 tracking-widest"
            style={{
              color: glitch ? "#00ffff" : "#ff4444",
              fontFamily: "'Departure Mono', monospace",
              fontSize: "3.5rem",
              textShadow: glitch
                ? "4px 0 #ff00ff, -4px 0 #00ff00, 0 0 30px rgba(0,255,255,0.5)"
                : "0 0 30px rgba(255,0,0,0.4), 0 0 60px rgba(255,0,0,0.15)",
              transition: "color 0.05s, text-shadow 0.05s",
            }}
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            404
          </motion.div>

          <p
            className="text-center mb-5 tracking-widest"
            style={{ color: "#ff8888aa", fontSize: "1.3rem", textShadow: "0 0 10px rgba(255,0,0,0.2)" }}
          >
            SIGNAL LOST — ROUTE NOT FOUND
          </p>

          <p
            className="text-center mb-14"
            style={{ color: "#ff444466", fontSize: "1.2rem" }}
          >
            THE REQUESTED RESOURCE DOES NOT EXIST IN THIS DIMENSION.
          </p>

          <div className="flex gap-5">
            <RetroButton onClick={() => navigate("/")} color="#00ff00">
              RETURN HOME
            </RetroButton>
            <RetroButton onClick={() => navigate("/dashboard")} color="#00ffff">
              OPEN DASHBOARD
            </RetroButton>
          </div>

          {/* Decorative error readout */}
          <div className="mt-16 max-w-lg">
            {[
              "ERR_ROUTE_UNDEFINED: PATH NOT MAPPED",
              "NAVIGATION.ENGINE: RECALCULATING...",
              "FALLBACK.PROTOCOL: ENGAGED",
              "SUGGESTION: RETURN TO KNOWN COORDINATES",
            ].map((line, i) => (
              <motion.p
                key={i}
                className="mb-2"
                style={{ color: "#ff444444", fontSize: "1.05rem" }}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.2 }}
              >
                {`> ${line}`}
              </motion.p>
            ))}
            {/* Animated static noise line */}
            <motion.div
              className="h-[1px] mt-6"
              style={{ background: "linear-gradient(90deg, transparent, #ff4444, transparent)" }}
              animate={{ opacity: [0, 0.5, 0], scaleX: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>

          {/* Floating interference particles */}
          {Array.from({ length: 5 }, (_, i) => (
            <motion.div
              key={`glitch-${i}`}
              className="absolute"
              style={{
                width: 40 + Math.random() * 60,
                height: 1,
                background: `rgba(255, ${Math.random() > 0.5 ? "0,0" : "68,68"}, ${0.1 + Math.random() * 0.15})`,
                left: `${Math.random() * 100}%`,
                top: `${20 + Math.random() * 60}%`,
              }}
              animate={{
                opacity: [0, 0.5, 0],
                x: [-20, 20, -20],
              }}
              transition={{ duration: 0.3 + Math.random() * 0.5, repeat: Infinity, delay: i * 1.5, repeatDelay: 3 + Math.random() * 4 }}
            />
          ))}
        </motion.div>
      </div>
    </RetroLayout>
  );
}
