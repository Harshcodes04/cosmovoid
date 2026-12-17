import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function StarCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Stars
    const stars = Array.from({ length: 280 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.4 + 0.2,
      alpha: Math.random(),
      speed: Math.random() * 0.4 + 0.05,
      twinkleOffset: Math.random() * Math.PI * 2,
    }));

    // Shooting stars
    const shoots = [];
    const spawnShoot = () => {
      shoots.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.5,
        len: Math.random() * 120 + 60,
        speed: Math.random() * 8 + 6,
        alpha: 1,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.4,
      });
    };

    let frame = 0;
    let raf;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Stars
      stars.forEach((s) => {
        const twinkle =
          0.3 + 0.7 * Math.abs(Math.sin(frame * 0.012 + s.twinkleOffset));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${twinkle * 0.9})`;
        ctx.fill();
      });

      // Shooting stars
      if (frame % 90 === 0) spawnShoot();
      for (let i = shoots.length - 1; i >= 0; i--) {
        const sh = shoots[i];
        const tail = {
          x: sh.x - Math.cos(sh.angle) * sh.len,
          y: sh.y - Math.sin(sh.angle) * sh.len,
        };
        const grad = ctx.createLinearGradient(tail.x, tail.y, sh.x, sh.y);
        grad.addColorStop(0, `rgba(255,255,255,0)`);
        grad.addColorStop(1, `rgba(200,230,255,${sh.alpha})`);
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        ctx.lineTo(sh.x, sh.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        sh.x += Math.cos(sh.angle) * sh.speed;
        sh.y += Math.sin(sh.angle) * sh.speed;
        sh.alpha -= 0.015;
        if (sh.alpha <= 0) shoots.splice(i, 1);
      }

      frame++;
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    />
  );
}

function LostCraft() {
  return (
    <div
      style={{
        animation: "craftDrift 6s ease-in-out infinite",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <svg
        width="120"
        height="120"
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Engine glow */}
        <ellipse
          cx="60"
          cy="98"
          rx="14"
          ry="5"
          fill="rgba(255,255,255,0.18)"
          style={{ animation: "enginePulse 1.4s ease-in-out infinite" }}
        />
        {/* Thruster flame */}
        <ellipse
          cx="60"
          cy="95"
          rx="5"
          ry="9"
          fill="url(#flameGrad)"
          style={{ animation: "flamePulse 0.7s ease-in-out infinite alternate" }}
        />
        {/* Body */}
        <ellipse cx="60" cy="64" rx="18" ry="32" fill="url(#bodyGrad)" />
        {/* Window */}
        <circle cx="60" cy="52" r="9" fill="url(#windowGrad)" />
        <circle cx="60" cy="52" r="6" fill="rgba(147,210,255,0.55)" />
        <circle cx="57" cy="49" r="2" fill="rgba(255,255,255,0.7)" />
        {/* Wings */}
        <path
          d="M42 72 L30 88 L44 80 Z"
          fill="url(#wingGrad)"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="0.8"
        />
        <path
          d="M78 72 L90 88 L76 80 Z"
          fill="url(#wingGrad)"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="0.8"
        />
        {/* Nose */}
        <path d="M60 28 L74 46 L46 46 Z" fill="url(#noseGrad)" />
        {/* Detail lines */}
        <line x1="48" y1="60" x2="48" y2="82" stroke="rgba(255,255,255,0.25)" strokeWidth="0.8" />
        <line x1="72" y1="60" x2="72" y2="82" stroke="rgba(255,255,255,0.25)" strokeWidth="0.8" />

        <defs>
          <linearGradient id="bodyGrad" x1="42" y1="32" x2="78" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#c8e6ff" />
            <stop offset="50%" stopColor="#6db8e8" />
            <stop offset="100%" stopColor="#1e3560" />
          </linearGradient>
          <radialGradient id="windowGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e0f4ff" />
            <stop offset="100%" stopColor="#2a6ea6" />
          </radialGradient>
          <linearGradient id="wingGrad" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
            <stop offset="0%" stopColor="#3a7bd5" />
            <stop offset="100%" stopColor="#1a2a50" />
          </linearGradient>
          <linearGradient id="noseGrad" x1="60" y1="28" x2="60" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e8f4ff" />
            <stop offset="100%" stopColor="#6db8e8" />
          </linearGradient>
          <linearGradient id="flameGrad" x1="60" y1="86" x2="60" y2="104" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="60%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

const NotFound = () => {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(15);
  const [autoRedirect, setAutoRedirect] = useState(true);

  useEffect(() => {
    if (!autoRedirect) return;
    if (countdown === 0) {
      navigate("/");
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, autoRedirect, navigate]);

  return (
    <>
      {/* Keyframe styles injected via style tag */}
      <style>{`
        @keyframes craftDrift {
          0%, 100% { transform: translateY(0px) rotate(-2deg); }
          50%       { transform: translateY(-22px) rotate(2deg); }
        }
        @keyframes enginePulse {
          0%, 100% { rx: 14; opacity: 0.18; }
          50%       { rx: 18; opacity: 0.38; }
        }
        @keyframes flamePulse {
          0%   { ry: 9; opacity: 0.9; }
          100% { ry: 14; opacity: 0.5; }
        }
      `}</style>
      <main className="relative text-center px-6 pb-20">
        <StarCanvas />
        <div className="relative mx-auto max-w-lg">
          <LostCraft />
          <p className="kicker">Error 404</p>
          <h1 className="page-title">Page not found</h1>
          <p className="text-zinc-300">The link may have changed. Try the section index or go back to the previous page.</p>
          <div className="flex justify-center gap-6 py-9 text-sm flex-wrap">
            <Link className="text-[var(--accent)]" to="/">Home</Link>
            <Link className="text-[var(--accent)]" to="/explore">All sections</Link>
            <button onClick={() => navigate(-1)}>Go back</button>
          </div>
          {autoRedirect && (
            <p className="text-sm text-zinc-400">
              Returning home in {countdown}s.{" "}
              <button className="underline" onClick={() => setAutoRedirect(false)}>Cancel</button>
            </p>
          )}
        </div>
      </main>
    </>
  );
};

export default NotFound;
