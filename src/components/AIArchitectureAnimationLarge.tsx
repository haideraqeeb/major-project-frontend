import { useEffect, useRef, useState } from "react";

// Note: in your VerbaLegal project this also imports `motion` from framer-motion
// for richer transitions. Stripped here for the sandbox build — the SVG-driven
// animation works identically without it.
const useReducedMotion = () => {
  const [r, setR] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setR(mq.matches);
    const h = () => setR(mq.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  return r;
};

/**
 * AIArchitectureAnimationLarge
 * ----------------------------
 * Full-bleed deep-dive visualization of the same Whisper + multilingual LoRA
 * pipeline shown in the hero, but at ~2x scale and ~2x slower so viewers can
 * actually read what's happening. Designed in the spirit of 3Blue1Brown:
 * generous whitespace, thin strokes, mathematical labels.
 *
 * Pipeline (left -> right):
 *   1. Audio input (waveform)
 *   2. Language detector  (EN / HI / KN)
 *   3. LoRA pool          (selected adapter docks into encoder)
 *   4. Whisper encoder    (4 expanded blocks: MHA -> Add&Norm -> FFN -> Add&Norm)
 *      with low-rank A * B adapter injecting into attention
 *   5. Live transcript    (typed)
 *
 * Drop-in: no new deps. Uses framer-motion (already installed).
 */

const LANGS = [
  { code: "EN", label: "English",  transcript: "In the matter of Smith v. Jones, 2024 SCC 14..." },
  { code: "HI", label: "Hindi",    transcript: "माननीय न्यायालय के समक्ष प्रस्तुत है कि..." },
  { code: "KN", label: "Kannada",  transcript: "ಮಾನ್ಯ ನ್ಯಾಯಾಲಯದ ಮುಂದೆ ಸಲ್ಲಿಸಲಾಗಿದೆ..." },
] as const;

const STAGES = [
  { id: 0, t: [0.00, 0.12], caption: "1. Raw audio input — variable-length waveform x ∈ ℝᵀ" },
  { id: 1, t: [0.12, 0.25], caption: "2. Language detector — argmax p(ℓ | x) over {EN, HI, KN}" },
  { id: 2, t: [0.25, 0.42], caption: "3. LoRA selection — load adapter Wₗ for detected language ℓ" },
  { id: 3, t: [0.42, 0.78], caption: "4. Whisper encoder — h = TransformerBlocks(x) with W + BA adaptation" },
  { id: 4, t: [0.78, 1.00], caption: "5. Decoded transcript — autoregressive y₁…y_n" },
] as const;

const TEAL = "#2dd4bf";
const EMERALD = "#10b981";
const DIM = "rgba(148, 163, 184, 0.35)";
const TEXT = "rgba(226, 232, 240, 0.92)";
const TEXT_DIM = "rgba(148, 163, 184, 0.65)";

const LOOP_MS = 18000;

export default function AIArchitectureAnimationLarge() {
  const reduce = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1 within loop
  const [loop, setLoop] = useState(0);

  // Reveal on scroll (one-shot)
  useEffect(() => {
    if (!containerRef.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setVisible(true);
            obs.disconnect();
            break;
          }
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  // Animation loop
  useEffect(() => {
    if (!visible || reduce) {
      if (reduce) setProgress(0.95);
      return;
    }
    let raf = 0;
    let start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const p = (elapsed % LOOP_MS) / LOOP_MS;
      setProgress(p);
      const newLoop = Math.floor(elapsed / LOOP_MS);
      setLoop(newLoop);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, reduce]);

  const lang = LANGS[loop % LANGS.length];
  const activeStage =
    [...STAGES].reverse().find((s) => progress >= s.t[0]) ?? STAGES[0];

  // Stage helpers
  const inStage = (id: number) => activeStage.id >= id;
  const stageLocal = (id: number) => {
    const s = STAGES[id];
    return Math.max(0, Math.min(1, (progress - s.t[0]) / (s.t[1] - s.t[0])));
  };

  // Transcript typing
  const typed = (() => {
    if (activeStage.id < 4) return "";
    const local = stageLocal(4);
    const n = Math.floor(local * lang.transcript.length);
    return lang.transcript.slice(0, n);
  })();

  return (
    <div
      ref={containerRef}
      className={`w-full transition-all duration-1000 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
      }`}
    >
      <svg
        viewBox="0 0 1600 800"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto"
        style={{ fontFamily: "'Space Mono', ui-monospace, monospace" }}
      >
        <defs>
          <linearGradient id="lg-wave" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={TEAL} stopOpacity="0" />
            <stop offset="50%" stopColor={TEAL} stopOpacity="1" />
            <stop offset="100%" stopColor={EMERALD} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="lg-flow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={TEAL} stopOpacity="0.1" />
            <stop offset="100%" stopColor={EMERALD} stopOpacity="0.9" />
          </linearGradient>
          <radialGradient id="lg-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={TEAL} stopOpacity="0.55" />
            <stop offset="100%" stopColor={TEAL} stopOpacity="0" />
          </radialGradient>
          <filter id="lg-soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <pattern id="lg-grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(148,163,184,0.06)" strokeWidth="1" />
          </pattern>
        </defs>

        {/* Backdrop grid */}
        <rect x="0" y="0" width="1600" height="800" fill="url(#lg-grid)" />

        {/* ---------- 1. AUDIO INPUT ---------- */}
        <g transform="translate(40, 340)">
          <text x="0" y="-30" fill={TEXT_DIM} fontSize="14" letterSpacing="2">
            AUDIO INPUT
          </text>
          {(() => {
            const phase = progress * Math.PI * 6;
            const path = Array.from({ length: 80 }, (_, k) => {
              const x = k * 3.2;
              const env = Math.sin((k / 80) * Math.PI); // envelope so it tapers at edges
              const y =
                Math.sin(k * 0.45 + phase) * 14 * env +
                Math.sin(k * 1.1 + phase * 1.4) * 4 * env;
              return `${k === 0 ? "M" : "L"} ${x} ${y}`;
            }).join(" ");
            return (
              <path
                d={path}
                stroke="url(#lg-wave)"
                strokeWidth={1.8}
                fill="none"
                strokeLinecap="round"
              />
            );
          })()}
          {/* x-axis label */}
          <text x="0" y="90" fill={TEXT_DIM} fontSize="12" fontStyle="italic">
            x ∈ ℝᵀ
          </text>
        </g>

        {/* Flow arrow 1 */}
        <FlowLine
          from={[300, 340]}
          to={[420, 340]}
          active={inStage(1)}
          progress={inStage(1) ? stageLocal(1) : 0}
        />

        {/* ---------- 2. LANGUAGE DETECTOR ---------- */}
        <g transform="translate(420, 280)">
          <text x="60" y="-18" fill={TEXT_DIM} fontSize="14" letterSpacing="2" textAnchor="middle">
            LANGUAGE DETECTOR
          </text>
          {inStage(1) && (
            <circle cx="60" cy="60" r="70" fill="url(#lg-glow)" opacity={0.6 * (1 - stageLocal(1) * 0.5)} />
          )}
          <rect
            x="0" y="0" width="120" height="120" rx="12"
            fill="rgba(15, 23, 42, 0.8)"
            stroke={inStage(1) ? TEAL : DIM}
            strokeWidth={1.5}
          />
          <text x="60" y="55" fill={TEXT} fontSize="32" textAnchor="middle" fontWeight="500">
            {inStage(1) ? lang.code : "?"}
          </text>
          <text x="60" y="80" fill={TEXT_DIM} fontSize="12" textAnchor="middle">
            {inStage(1) ? lang.label : "detect"}
          </text>
          <text x="60" y="100" fill={TEXT_DIM} fontSize="10" textAnchor="middle" fontStyle="italic">
            argmax p(ℓ|x)
          </text>
        </g>

        {/* Flow arrow 2 */}
        <FlowLine
          from={[540, 340]}
          to={[660, 340]}
          active={inStage(2)}
          progress={inStage(2) ? stageLocal(2) : 0}
        />

        {/* ---------- 3. LORA POOL ---------- */}
        <g transform="translate(660, 200)">
          <text x="80" y="-18" fill={TEXT_DIM} fontSize="14" letterSpacing="2" textAnchor="middle">
            LoRA ADAPTER POOL
          </text>
          {LANGS.map((l, i) => {
            const isSelected = inStage(2) && l.code === lang.code;
            const dockProgress = isSelected ? stageLocal(2) : 0;
            const baseY = i * 95;
            const tx = dockProgress * 320;
            const ty = isSelected ? -baseY + 200 + dockProgress * 0 : 0;
            const opacity = inStage(2) && !isSelected ? 0.15 : 1;
            return (
              <g key={l.code} transform={`translate(${tx}, ${baseY + ty})`} opacity={opacity}>
                <rect
                  x="0" y="0" width="160" height="70" rx="10"
                  fill="rgba(15, 23, 42, 0.85)"
                  stroke={isSelected ? EMERALD : DIM}
                  strokeWidth={1.5}
                />
                {isSelected && dockProgress > 0.05 && (
                  <rect x="0" y="0" width="160" height="70" rx="10" fill="url(#lg-glow)" opacity={0.4} />
                )}
                <text x="14" y="28" fill={TEXT} fontSize="14" fontWeight="500">
                  {l.code} LoRA
                </text>
                <text x="14" y="48" fill={TEXT_DIM} fontSize="11" fontStyle="italic">
                  W + B·A,  rank r=8
                </text>
                <text x="14" y="62" fill={TEXT_DIM} fontSize="10">
                  {l.label.toLowerCase()}.adapter
                </text>
              </g>
            );
          })}
        </g>

        {/* ---------- 4. WHISPER (Encoder → Decoder) ---------- */}
        <g transform="translate(1000, 110)">
          <text x="240" y="-30" fill={TEXT_DIM} fontSize="14" letterSpacing="2" textAnchor="middle">
            WHISPER  ·  ENCODER → DECODER
          </text>

          {/* Outer container */}
          <rect
            x="0" y="0" width="480" height="540" rx="18"
            fill="rgba(15, 23, 42, 0.85)"
            stroke={inStage(3) ? TEAL : DIM}
            strokeWidth={1.5}
          />

          {/* === ENCODER === */}
          {/* depth-stack ghosts */}
          {[3, 2, 1].map((i) => (
            <rect
              key={`enc-${i}`}
              x={40 + i * 6} y={60 + i * 6}
              width={170} height={300} rx={14}
              fill="rgba(15,23,42,0.6)"
              stroke={DIM} strokeWidth={1}
              opacity={0.3 - i * 0.07}
            />
          ))}
          <rect
            x="40" y="60" width="170" height="300" rx="14"
            fill="rgba(15,23,42,0.95)"
            stroke={inStage(3) ? TEAL : DIM}
            strokeWidth={1.5}
          />
          <text x="125" y="90" fill={TEAL} fontSize="12" textAnchor="middle" letterSpacing="2">
            ENCODER
          </text>
          <text x="125" y="106" fill={TEXT_DIM} fontSize="9" textAnchor="middle" fontStyle="italic">
            audio → hidden states
          </text>
          <text x="200" y="80" fill={TEAL} fontSize="10" textAnchor="end" opacity={0.7}>
            × N
          </text>
          {/* mel-spectrogram visual */}
          <g transform="translate(60, 130)">
            {Array.from({ length: 14 }).map((_, c) =>
              Array.from({ length: 8 }).map((_, r) => {
                const v =
                  inStage(3)
                    ? (Math.sin(progress * 4 + c * 0.6 + r * 0.9) + 1) / 2
                    : 0.2;
                return (
                  <rect
                    key={`${r}-${c}`}
                    x={c * 9} y={r * 11}
                    width={7} height={9}
                    fill={TEAL}
                    opacity={0.1 + v * 0.65}
                  />
                );
              })
            )}
          </g>
          <text x="125" y="345" fill={TEXT_DIM} fontSize="9" textAnchor="middle">
            mel-spectrogram features
          </text>

          {/* Cross-attention bridge */}
          <g>
            <line
              x1="210" y1="210" x2="270" y2="210"
              stroke={inStage(3) ? TEAL : DIM} strokeWidth={1.2}
              opacity={0.7}
            />
            <text x="240" y="200" fill={TEXT_DIM} fontSize="9" textAnchor="middle" fontStyle="italic">
              cross-attn
            </text>
            {/* moving particle */}
            {inStage(3) && (
              <circle
                cx={210 + ((progress * 1.5) % 1) * 60}
                cy={210}
                r={3}
                fill={TEAL}
              />
            )}
          </g>

          {/* === DECODER === */}
          {[3, 2, 1].map((i) => (
            <rect
              key={`dec-${i}`}
              x={270 + i * 6} y={60 + i * 6}
              width={170} height={300} rx={14}
              fill="rgba(15,23,42,0.6)"
              stroke={DIM} strokeWidth={1}
              opacity={0.3 - i * 0.07}
            />
          ))}
          <rect
            x="270" y="60" width="170" height="300" rx="14"
            fill="rgba(15,23,42,0.95)"
            stroke={inStage(3) && stageLocal(3) > 0.4 ? EMERALD : DIM}
            strokeWidth={1.5}
          />
          <text x="355" y="90" fill={EMERALD} fontSize="12" textAnchor="middle" letterSpacing="2">
            DECODER
          </text>
          <text x="355" y="106" fill={TEXT_DIM} fontSize="9" textAnchor="middle" fontStyle="italic">
            hidden → tokens
          </text>
          <text x="430" y="80" fill={EMERALD} fontSize="10" textAnchor="end" opacity={0.7}>
            × N
          </text>
          {/* token stream */}
          <g transform="translate(290, 140)">
            {Array.from({ length: 6 }).map((_, r) => (
              <g key={r}>
                {Array.from({ length: 6 }).map((_, c) => {
                  const reveal =
                    inStage(3) && stageLocal(3) > 0.4
                      ? Math.min(1, (progress * 8 - r * 0.3 - c * 0.1) % 2)
                      : 0;
                  return (
                    <rect
                      key={c}
                      x={c * 22} y={r * 26}
                      width={18} height={18} rx={3}
                      fill="rgba(16,185,129,0.18)"
                      stroke={EMERALD}
                      strokeWidth={0.7}
                      opacity={0.25 + reveal * 0.7}
                    />
                  );
                })}
              </g>
            ))}
          </g>

          {/* === LoRA adapter — docked underneath, clearly the swap point === */}
          {inStage(3) && (
            <g opacity={Math.min(1, stageLocal(3) * 3)}>
              <rect
                x="40" y="400" width="400" height="110" rx="12"
                fill="rgba(16,185,129,0.06)"
                stroke={EMERALD}
                strokeWidth={1}
                strokeDasharray="3 3"
              />
              <text x="60" y="424" fill={EMERALD} fontSize="11" letterSpacing="2">
                LoRA ADAPTER  ·  {lang.code}
              </text>
              <text x="60" y="440" fill={TEXT_DIM} fontSize="9" fontStyle="italic">
                ΔW = B · A,   r ≪ d  (swapped per language)
              </text>

              {/* matrices */}
              <g transform="translate(60, 460)">
                {/* A: r × d */}
                <rect width="130" height="16" fill="rgba(45,212,191,0.22)" stroke={TEAL} strokeWidth="1" />
                <text x="65" y="-4" fill={TEXT} fontSize="10" textAnchor="middle">A</text>
                <text x="65" y="30" fill={TEXT_DIM} fontSize="8" textAnchor="middle">r × d</text>
              </g>
              <text x="200" y="473" fill={TEXT_DIM} fontSize="14" textAnchor="middle">·</text>
              <g transform="translate(212, 454)">
                {/* B: d × r */}
                <rect width="26" height="28" fill="rgba(16,185,129,0.22)" stroke={EMERALD} strokeWidth="1" />
                <text x="13" y="-4" fill={TEXT} fontSize="10" textAnchor="middle">B</text>
                <text x="13" y="42" fill={TEXT_DIM} fontSize="8" textAnchor="middle">d × r</text>
              </g>
              <text x="265" y="473" fill={TEXT_DIM} fontSize="11">→  inject ΔW</text>

              {/* injection lines into both encoder and decoder */}
              <path
                d="M 125 400 C 125 380, 125 370, 125 360"
                stroke={EMERALD} strokeWidth={1} fill="none"
                strokeDasharray="3 3" opacity="0.6"
              />
              <path
                d="M 355 400 C 355 380, 355 370, 355 360"
                stroke={EMERALD} strokeWidth={1} fill="none"
                strokeDasharray="3 3" opacity="0.6"
              />
            </g>
          )}
        </g>


        {/* Flow arrow 3 */}
        <FlowLine
          from={[1480, 400]}
          to={[1540, 400]}
          active={inStage(4)}
          progress={inStage(4) ? stageLocal(4) : 0}
        />

        {/* ---------- 5. LIVE TRANSCRIPT (full width band below) ---------- */}
        <g transform="translate(80, 700)">
          <text x="0" y="-12" fill={TEXT_DIM} fontSize="14" letterSpacing="2">
            DECODED TRANSCRIPT
          </text>
          <rect
            x="0" y="0" width="1440" height="60" rx="10"
            fill="rgba(15, 23, 42, 0.8)"
            stroke={inStage(4) ? EMERALD : DIM}
            strokeWidth={1.5}
          />
          <text x="20" y="38" fill={TEXT} fontSize="20">
            {typed}
            <tspan fill={EMERALD} opacity={Math.floor(progress * 20) % 2 ? 1 : 0}>▍</tspan>
          </text>
        </g>

        {/* ---------- STAGE CAPTION ---------- */}
        <g transform="translate(800, 60)">
          {STAGES.map((s) => {
            const active = activeStage.id === s.id;
            return (
              <text
                key={s.id}
                x="0" y="0"
                fill={active ? TEAL : "transparent"}
                fontSize="16"
                textAnchor="middle"
                style={{ transition: "fill 400ms ease" }}
              >
                {active ? s.caption : ""}
              </text>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

/* ---------------- helpers ---------------- */

function SubBlock({
  x, label, active, accent,
}: { x: number; label: string; active: boolean; accent: string }) {
  return (
    <g transform={`translate(${x}, 20)`}>
      <rect
        width={100} height={60} rx={6}
        fill="rgba(15, 23, 42, 0.7)"
        stroke={active ? accent : DIM}
        strokeWidth={1}
      />
      <text x={50} y={36} fill={TEXT} fontSize={9} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

function SubLayer({
  y, label, sublabel, active, accent,
}: { y: number; label: string; sublabel: string; active: boolean; accent: string }) {
  return (
    <g transform={`translate(40, ${y})`}>
      <rect
        x={0} y={0} width={460} height={92} rx={8}
        fill="rgba(15, 23, 42, 0.7)"
        stroke={active ? accent : DIM}
        strokeWidth={1}
      />
      <text x={14} y={18} fill={active ? accent : TEXT_DIM} fontSize={11} letterSpacing="1">
        {label}
      </text>
      <text x={14} y={32} fill={TEXT_DIM} fontSize={9} fontStyle="italic">
        {sublabel}
      </text>
    </g>
  );
}

function ThinBar({
  y, label, active,
}: { y: number; label: string; active: boolean }) {
  return (
    <g transform={`translate(40, ${y})`}>
      <rect
        x={0} y={0} width={460} height={26} rx={5}
        fill="rgba(15, 23, 42, 0.6)"
        stroke={active ? TEAL : DIM}
        strokeWidth={1}
        opacity={0.85}
      />
      <text x={230} y={17} fill={TEXT_DIM} fontSize={10} textAnchor="middle" letterSpacing="1">
        {label}
      </text>
    </g>
  );
}

function FlowLine({
  from, to, active, progress,
}: { from: [number, number]; to: [number, number]; active: boolean; progress: number }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={DIM} strokeWidth={1} strokeDasharray="4 4" />
      {active && (
        <circle
          cx={x1 + (x2 - x1) * progress}
          cy={y1 + (y2 - y1) * progress}
          r={4}
          fill={TEAL}
        />
      )}
    </g>
  );
}

function CleanLayer({
  y, label, sublabel, active, accent, children,
}: {
  y: number; label: string; sublabel: string; active: boolean; accent: string; children?: React.ReactNode;
}) {
  return (
    <g transform={`translate(40, ${y})`}>
      <rect
        x={0} y={0} width={400} height={80} rx={10}
        fill="rgba(15, 23, 42, 0.7)"
        stroke={active ? accent : DIM}
        strokeWidth={1}
      />
      <text x={16} y={22} fill={active ? accent : TEXT_DIM} fontSize={11} letterSpacing="1">
        {label}
      </text>
      <text x={16} y={38} fill={TEXT_DIM} fontSize={9} fontStyle="italic">
        {sublabel}
      </text>
      {children}
    </g>
  );
}

function Connector({ y, active }: { y: number; active: boolean }) {
  return (
    <line
      x1={240} y1={y}
      x2={240} y2={y + 14}
      stroke={active ? TEAL : DIM}
      strokeWidth={1}
      opacity={0.55}
    />
  );
}
