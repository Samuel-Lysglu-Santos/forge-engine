import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface SplashScreenProps {
  onEnter: () => void;
}

const SplashScreen = ({ onEnter }: SplashScreenProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showText, setShowText] = useState(false);
  const [exiting, setExiting] = useState(false);
  const ripples = useRef<{ x: number; y: number; radius: number; opacity: number; speed: number }[]>([]);
  const animFrame = useRef<number>(0);

  const addRipple = useCallback((x: number, y: number, big = false) => {
    ripples.current.push({
      x, y,
      radius: big ? 5 : 2,
      opacity: big ? 0.6 : 0.3,
      speed: big ? 3 : 1.5,
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: MouseEvent) => {
      if (Math.random() > 0.7) addRipple(e.clientX, e.clientY);
    };
    canvas.addEventListener("mousemove", onMove);

    const draw = () => {
      ctx.fillStyle = "hsl(240 10% 4%)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // subtle water gradient
      const grad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, canvas.width * 0.6
      );
      grad.addColorStop(0, "hsla(220, 40%, 8%, 0.8)");
      grad.addColorStop(1, "hsla(240, 10%, 4%, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // draw ripples
      for (let i = ripples.current.length - 1; i >= 0; i--) {
        const r = ripples.current[i];
        r.radius += r.speed;
        r.opacity -= 0.005;

        if (r.opacity <= 0) {
          ripples.current.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `hsla(200, 60%, 50%, ${r.opacity})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // inner glow
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius * 0.6, 0, Math.PI * 2);
        ctx.strokeStyle = `hsla(45, 90%, 60%, ${r.opacity * 0.3})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      animFrame.current = requestAnimationFrame(draw);
    };

    draw();

    const timer = setTimeout(() => setShowText(true), 800);

    return () => {
      cancelAnimationFrame(animFrame.current);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", onMove);
      clearTimeout(timer);
    };
  }, [addRipple]);

  const handleClick = (e: React.MouseEvent) => {
    addRipple(e.clientX, e.clientY, true);
    // add burst of ripples
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        addRipple(
          e.clientX + (Math.random() - 0.5) * 100,
          e.clientY + (Math.random() - 0.5) * 100,
          true
        );
      }, i * 100);
    }
    setExiting(true);
    setTimeout(onEnter, 1200);
  };

  return (
    <AnimatePresence>
      {!exiting ? (
        <motion.div
          className="fixed inset-0 z-50 cursor-pointer"
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          onClick={handleClick}
        >
          <canvas ref={canvasRef} className="absolute inset-0" />
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <AnimatePresence>
              {showText && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.2 }}
                  className="text-center space-y-4"
                >
                  <h1 className="font-display text-4xl sm:text-6xl font-bold text-glow-gold text-gold">
                    Herança do Véu
                  </h1>
                  <p className="text-muted-foreground text-sm font-body">
                    Clique para entrar no mundo
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      ) : (
        <motion.div
          className="fixed inset-0 z-50 bg-background"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 1 }}
        >
          <canvas ref={canvasRef} className="absolute inset-0" />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SplashScreen;
