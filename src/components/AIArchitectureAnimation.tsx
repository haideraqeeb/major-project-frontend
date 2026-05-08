import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * AIArchitectureAnimation
 * 3Blue1Brown-style mathematical animation of a multilingual Whisper + LoRA pipeline.
 * Pure SVG + Framer Motion. No external deps beyond framer-motion.
 *
 * Pipeline: audio → language detector → LoRA selection → Whisper transformer → live transcript.
 */

const LANGS = [
  {
    code: "EN",
    name: "English LoRA",
    transcript: "In the matter of the petitioner versus the respondent...",
  },
  {
    code: "HI",
    name: "Hindi LoRA",
    transcript: "माननीय न्यायालय के समक्ष याचिकाकर्ता की ओर से...",
  },
  {
    code: "KN",
    name: "Kannada LoRA",
    transcript: "ಮಾನ್ಯ ನ್ಯಾಯಾಲಯದ ಮುಂದೆ ಅರ್ಜಿದಾರರ ಪರವಾಗಿ...",
  },
];

const LOOP_MS = 9000;

export const AIArchitectureAnimation = () => {
  const reduceMotion = useReducedMotion();
  const [cycle, setCycle] = useState(0);
  const [typed, setTyped] = useState("");

  const langIndex = cycle % LANGS.length;
  const lang = LANGS[langIndex];

  // Loop driver
  useEffect(() => {
    if (reduceMotion) {
      setTyped(LANGS[0].transcript);
      return;
    }
    const id = setInterval(() => setCycle((c) => c + 1), LOOP_MS);
    return () => clearInterval(id);
  }, [reduceMotion]);

  // Typewriter for transcript stage (starts ~6s into the loop)
  useEffect(() => {
    if (reduceMotion) return;
    setTyped("");
    const start = setTimeout(() => {
      let i = 0;
      const id = setInterval(() => {
        i += 1;
        setTyped(lang.transcript.slice(0, i));
        if (i >= lang.transcript.length) clearInterval(id);
      }, 45);
      return () => clearInterval(id);
    }, 6000);
    return () => clearTimeout(start);
  }, [cycle, lang.transcript, reduceMotion]);

  const ease = [0.22, 1, 0.36, 1] as const;

  // Layout coordinates (viewBox 1200 x 520)
  const W = 1200;
  const H = 520;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Animated diagram of a multilingual Whisper transformer with LoRA adapters"
      >
        <defs>
          <linearGradient id="tealFlow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0" />
            <stop offset="50%" stopColor="#2dd4bf" stopOpacity="1" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="emeraldFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.04" />
          </linearGradient>
          <radialGradient id="nodeGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
          </radialGradient>
          <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.025"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        {/* Subtle grid backdrop */}
        <rect width={W} height={H} fill="url(#grid)" />

        {/* ────────── 1. AUDIO INPUT (x: 30 → 200) ────────── */}
        <g transform="translate(30, 240)">
          <text
            x="0"
            y="-90"
            fontFamily="'Space Mono', monospace"
            fontSize="11"
            fill="#94a3b8"
            letterSpacing="2"
          >
            AUDIO IN
          </text>
          {[0, 1, 2].map((i) => {
            const amp = 18 - i * 4;
            const path = Array.from({ length: 40 }, (_, k) => {
              const x = k * 4.5;
              const y = Math.sin(k * 0.55 + i) * amp;
              return `${k === 0 ? "M" : "L"} ${x} ${y}`;
            }).join(" ");
            return (
              <motion.path
                key={i}
                d={path}
                stroke="url(#tealFlow)"
                strokeWidth="1.5"
                fill="none"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={
                  reduceMotion
                    ? { pathLength: 1, opacity: 1 }
                    : { pathLength: [0, 1, 1, 1], opacity: [0, 1, 1, 0.4] }
                }
                transition={{
                  duration: LOOP_MS / 1000,
                  times: [0, 0.18, 0.85, 1],
                  ease,
                  repeat: Infinity,
                  delay: i * 0.08,
                }}
                style={{ transform: `translateY(${(i - 1) * 28}px)` }}
              />
            );
          })}
        </g>

        {/* Connector audio → detector */}
        <motion.line
          x1="210"
          y1="240"
          x2="290"
          y2="240"
          stroke="#2dd4bf"
          strokeWidth="1"
          strokeOpacity="0.35"
          strokeDasharray="3 4"
          initial={{ pathLength: 0 }}
          animate={reduceMotion ? { pathLength: 1 } : { pathLength: [0, 1] }}
          transition={{ duration: 0.6, delay: 1, repeat: Infinity, repeatDelay: LOOP_MS / 1000 - 0.6 }}
        />

        {/* ────────── 2. LANGUAGE DETECTOR (x: 290 → 380) ────────── */}
        <g transform="translate(295, 210)">
          <motion.rect
            width="80"
            height="60"
            rx="6"
            fill="url(#emeraldFill)"
            stroke="#2dd4bf"
            strokeWidth="1.2"
            strokeOpacity="0.7"
            animate={
              reduceMotion
                ? {}
                : { strokeOpacity: [0.4, 1, 0.4], filter: ["none", "url(#softGlow)", "none"] }
            }
            transition={{ duration: 1, delay: 1.3, repeat: Infinity, repeatDelay: LOOP_MS / 1000 - 1 }}
          />
          {/* pulse ring */}
          <motion.circle
            cx="40"
            cy="30"
            r="6"
            fill="none"
            stroke="#2dd4bf"
            strokeWidth="1"
            initial={{ r: 4, opacity: 0 }}
            animate={reduceMotion ? {} : { r: [4, 28], opacity: [0.8, 0] }}
            transition={{ duration: 1.4, delay: 1.4, repeat: Infinity, repeatDelay: LOOP_MS / 1000 - 1.4 }}
          />
          <text
            x="40"
            y="34"
            textAnchor="middle"
            fontFamily="'Space Mono', monospace"
            fontSize="13"
            fontWeight="700"
            fill="#2dd4bf"
          >
            {lang.code}
          </text>
          <text
            x="40"
            y="-8"
            textAnchor="middle"
            fontFamily="'Space Mono', monospace"
            fontSize="10"
            fill="#94a3b8"
            letterSpacing="1.5"
          >
            LANGUAGE DETECTOR
          </text>
        </g>

        {/* ────────── 3. LoRA POOL (x: 410 → 560) ────────── */}
        <g transform="translate(410, 130)">
          <text
            x="60"
            y="-12"
            textAnchor="middle"
            fontFamily="'Space Mono', monospace"
            fontSize="10"
            fill="#94a3b8"
            letterSpacing="1.5"
          >
            LoRA ADAPTERS
          </text>
          {LANGS.map((l, i) => {
            const isSelected = i === langIndex;
            return (
              <motion.g
                key={l.code}
                initial={false}
                animate={
                  reduceMotion
                    ? {}
                    : isSelected
                      ? {
                          x: [0, 0, 220, 220],
                          y: [i * 70, i * 70, 110 - i * 70, 110 - i * 70],
                          rotate: [0, 0, 8, 0],
                          scale: [1, 1.05, 1.05, 0.9],
                          opacity: [0.85, 1, 1, 0],
                        }
                      : { opacity: 0.35, scale: 0.95 }
                }
                transition={{
                  duration: LOOP_MS / 1000,
                  times: [0, 0.25, 0.42, 0.5],
                  ease,
                }}
              >
                <rect
                  width="120"
                  height="42"
                  rx="21"
                  fill={isSelected ? "url(#emeraldFill)" : "transparent"}
                  stroke={isSelected ? "#2dd4bf" : "#475569"}
                  strokeWidth="1"
                  filter={isSelected ? "url(#softGlow)" : undefined}
                />
                <text
                  x="60"
                  y="26"
                  textAnchor="middle"
                  fontFamily="'Space Mono', monospace"
                  fontSize="11"
                  fill={isSelected ? "#2dd4bf" : "#94a3b8"}
                  fontWeight={isSelected ? 600 : 400}
                >
                  {l.name}
                </text>
              </motion.g>
            );
          })}
        </g>

        {/* ────────── 4. WHISPER TRANSFORMER (x: 600 → 940) ────────── */}
        <g transform="translate(600, 90)">
          <text
            x="170"
            y="-18"
            textAnchor="middle"
            fontFamily="'Space Mono', monospace"
            fontSize="10"
            fill="#94a3b8"
            letterSpacing="2"
          >
            WHISPER · TRANSFORMER STACK
          </text>

          {/* Outer enclosure */}
          <rect
            x="0"
            y="0"
            width="340"
            height="340"
            rx="10"
            fill="#0f172a"
            fillOpacity="0.35"
            stroke="#1e293b"
            strokeWidth="1"
          />

          {/* 4 transformer blocks */}
          {[0, 1, 2, 3].map((b) => {
            const y = 20 + b * 78;
            const labels = ["MULTI-HEAD ATTENTION", "FEED FORWARD", "MULTI-HEAD ATTENTION", "FEED FORWARD"];
            return (
              <g key={b} transform={`translate(20, ${y})`}>
                {/* block frame */}
                <motion.rect
                  width="300"
                  height="62"
                  rx="6"
                  fill="url(#emeraldFill)"
                  stroke="#2dd4bf"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                  animate={
                    reduceMotion
                      ? {}
                      : { strokeOpacity: [0.2, 0.85, 0.2] }
                  }
                  transition={{
                    duration: 1.2,
                    delay: 3.8 + b * 0.35,
                    repeat: Infinity,
                    repeatDelay: LOOP_MS / 1000 - 1.2,
                    ease,
                  }}
                />
                <text
                  x="10"
                  y="14"
                  fontFamily="'Space Mono', monospace"
                  fontSize="8"
                  fill="#64748b"
                  letterSpacing="1.2"
                >
                  {labels[b]}
                </text>

                {/* tokens flowing through */}
                {[0, 1, 2, 3, 4, 5, 6].map((t) => (
                  <motion.circle
                    key={t}
                    cy="40"
                    r="3"
                    fill="#2dd4bf"
                    initial={{ cx: 18, opacity: 0 }}
                    animate={
                      reduceMotion
                        ? { cx: 282, opacity: 0.7 }
                        : { cx: [18, 282], opacity: [0, 1, 1, 0] }
                    }
                    transition={{
                      duration: 1.6,
                      times: [0, 0.1, 0.85, 1],
                      delay: 3.9 + b * 0.3 + t * 0.08,
                      repeat: Infinity,
                      repeatDelay: LOOP_MS / 1000 - 1.6,
                      ease,
                    }}
                  />
                ))}

                {/* attention arcs (between two adjacent tokens) */}
                {b % 2 === 0 &&
                  [0, 1, 2].map((a) => (
                    <motion.path
                      key={a}
                      d={`M ${50 + a * 80} 40 Q ${90 + a * 80} 22 ${130 + a * 80} 40`}
                      fill="none"
                      stroke="#2dd4bf"
                      strokeOpacity="0.5"
                      strokeWidth="0.8"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={
                        reduceMotion
                          ? { pathLength: 1, opacity: 0.4 }
                          : { pathLength: [0, 1, 1], opacity: [0, 0.7, 0] }
                      }
                      transition={{
                        duration: 1.4,
                        delay: 4.2 + b * 0.35 + a * 0.15,
                        repeat: Infinity,
                        repeatDelay: LOOP_MS / 1000 - 1.4,
                        ease,
                      }}
                    />
                  ))}

                {/* residual arc */}
                <path
                  d="M 5 40 Q -8 40 -8 20 Q -8 -2 5 -2 L 295 -2 Q 308 -2 308 20 Q 308 40 295 40"
                  fill="none"
                  stroke="#475569"
                  strokeOpacity="0.5"
                  strokeWidth="0.8"
                  strokeDasharray="2 3"
                />
              </g>
            );
          })}

          {/* LoRA injection: thin secondary path entering attention layers */}
          <motion.path
            d="M -10 110 Q 30 110 50 60 L 320 60 M -10 266 Q 30 266 50 216 L 320 216"
            fill="none"
            stroke="#10b981"
            strokeWidth="1"
            strokeOpacity="0.6"
            strokeDasharray="3 3"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={
              reduceMotion
                ? { pathLength: 1, opacity: 0.6 }
                : { pathLength: [0, 1], opacity: [0, 0.7, 0.7, 0.3] }
            }
            transition={{
              duration: 1.2,
              times: [0, 0.4, 0.9, 1],
              delay: 3.6,
              repeat: Infinity,
              repeatDelay: LOOP_MS / 1000 - 1.2,
              ease,
            }}
          />
          <text
            x="-12"
            y="106"
            fontFamily="'Space Mono', monospace"
            fontSize="8"
            fill="#10b981"
            textAnchor="end"
            letterSpacing="1"
          >
            LoRA
          </text>
        </g>

        {/* ────────── 5. OUTPUT TRANSCRIPT (x: 960 → 1180) ────────── */}
        <g transform="translate(960, 200)">
          <text
            x="0"
            y="-14"
            fontFamily="'Space Mono', monospace"
            fontSize="10"
            fill="#94a3b8"
            letterSpacing="2"
          >
            LIVE TRANSCRIPT
          </text>
          <rect
            width="220"
            height="140"
            rx="8"
            fill="#0f172a"
            fillOpacity="0.5"
            stroke="#2dd4bf"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
          <foreignObject x="14" y="14" width="192" height="112">
            <div
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: "11px",
                lineHeight: 1.5,
                color: "#e2e8f0",
                wordBreak: "break-word",
              }}
            >
              {typed}
              <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                style={{
                  display: "inline-block",
                  width: 6,
                  height: 12,
                  background: "#2dd4bf",
                  marginLeft: 2,
                  verticalAlign: "middle",
                }}
              />
            </div>
          </foreignObject>
        </g>
      </svg>
    </div>
  );
};

export default AIArchitectureAnimation;
