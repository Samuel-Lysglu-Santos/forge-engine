import { motion } from "framer-motion";

const BackgroundEffects = () => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
    {/* Large ambient blobs */}
    <motion.div
      animate={{ x: [0, 80, -40, 0], y: [0, -60, 40, 0] }}
      transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
      className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full opacity-[0.07]"
      style={{ background: "radial-gradient(circle, hsl(15 85% 55%), transparent 70%)" }}
    />
    <motion.div
      animate={{ x: [0, -60, 30, 0], y: [0, 50, -30, 0] }}
      transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full opacity-[0.05]"
      style={{ background: "radial-gradient(circle, hsl(270 50% 35%), transparent 70%)" }}
    />
    <motion.div
      animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0] }}
      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      className="absolute top-1/3 left-1/3 w-[400px] h-[400px] rounded-full opacity-[0.04]"
      style={{ background: "radial-gradient(circle, hsl(80 60% 50%), transparent 70%)" }}
    />

    {/* Noise overlay */}
    <div className="absolute inset-0 bg-noise" />
  </div>
);

export default BackgroundEffects;
