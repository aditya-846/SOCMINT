import { useState, useEffect, useRef } from "react";

const SUSPECT = {
  id: "SBJ-2847-DELTA",
  alias: "Ghost_Protocol_77",
  realName: "REDACTED",
  threat: "HIGH",
  riskScore: 84,
  jurisdiction: "INTERPOL / EUCOM",
  lastActivity: "14 min ago",
  platforms: ["Telegram", "Discord", "TikTok", "Tor Forums"],
};

const INTERACTIONS = [
  {
    id: 1,
    timestamp: "2026-05-08 03:42:11 UTC",
    type: "ENCRYPTED COMM",
    severity: "CRITICAL",
    from: "Ghost_Protocol_77",
    to: "Unknown_Node_#14",
    platform: "Telegram",
    flag: "AES-256 message burst, 14 packets",
    tags: ["ENCRYPTION", "BURST-COMM"],
  },
  {
    id: 2,
    timestamp: "2026-05-08 01:17:05 UTC",
    type: "FINANCIAL LINK",
    severity: "HIGH",
    from: "Wallet: 0xA4d8...",
    to: "Wallet: 0xF91c...",
    platform: "Blockchain",
    flag: "0.74 BTC transfer via mixer",
    tags: ["CRYPTO", "MIXING"],
  },
  {
    id: 3,
    timestamp: "2026-05-07 22:53:30 UTC",
    type: "LOCATION PING",
    severity: "MEDIUM",
    from: "Ghost_Protocol_77",
    to: "Geo: 48.8566°N 2.3522°E",
    platform: "TikTok",
    flag: "Metadata strip failed — raw GPS embedded",
    tags: ["GEOLOC", "METADATA"],
  },
  {
    id: 4,
    timestamp: "2026-05-07 19:28:44 UTC",
    type: "NETWORK ASSEMBLY",
    severity: "HIGH",
    from: "Ghost_Protocol_77",
    to: "Group: ShadowNet-Alpha",
    platform: "Discord",
    flag: "Recruited 3 new nodes in 48h window",
    tags: ["RECRUITMENT", "NETWORK-GROWTH"],
  },
  {
    id: 5,
    timestamp: "2026-05-07 14:11:20 UTC",
    type: "DARK WEB ACCESS",
    severity: "CRITICAL",
    from: "Exit Node: TOR-EXIT-EU-7",
    to: "Forum: BlackMarket-IX",
    platform: "Tor",
    flag: "Listed 2 items matching Category-III watchlist",
    tags: ["DARKWEB", "WATCHLIST-HIT"],
  },
];

const NETWORK_STATS = [
  { label: "Known Associates", value: 23, delta: "+3", up: true },
  { label: "Active Aliases", value: 7, delta: "+1", up: true },
  { label: "Flagged Posts", value: 142, delta: "+18", up: true },
  { label: "Platforms Monitored", value: 4, delta: "0", up: null },
  { label: "Encrypted Channels", value: 9, delta: "+2", up: true },
  { label: "Dark Web Mentions", value: 31, delta: "-4", up: false },
];

const PLATFORM_ACTIVITY = [
  { name: "Telegram", pct: 78, color: "#22d3ee" },
  { name: "Discord", pct: 55, color: "#a78bfa" },
  { name: "Tor Forums", pct: 91, color: "#f87171" },
  { name: "TikTok", pct: 33, color: "#34d399" },
];

const SEVERITY_CONFIG = {
  CRITICAL: { bg: "bg-red-900/60", text: "text-red-300", border: "border-red-500/50", dot: "#f87171" },
  HIGH: { bg: "bg-orange-900/60", text: "text-orange-300", border: "border-orange-500/50", dot: "#fb923c" },
  MEDIUM: { bg: "bg-yellow-900/60", text: "text-yellow-300", border: "border-yellow-500/50", dot: "#fbbf24" },
  LOW: { bg: "bg-cyan-900/60", text: "text-cyan-300", border: "border-cyan-500/50", dot: "#22d3ee" },
};

function RiskGauge({ score }) {
  const [displayed, setDisplayed] = useState(0);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 300);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!animated) return;
    let cur = 0;
    const step = () => {
      cur = Math.min(cur + 2, score);
      setDisplayed(cur);
      if (cur < score) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [animated, score]);

  const R = 72;
  const cx = 100;
  const cy = 100;
  const circumference = Math.PI * R;
  const arc = (displayed / 100) * circumference;

  const riskColor =
    displayed >= 75 ? "#f87171" : displayed >= 50 ? "#fb923c" : "#fbbf24";

  const label =
    displayed >= 75 ? "CRITICAL THREAT" : displayed >= 50 ? "HIGH THREAT" : "MODERATE";

  return (
    <div className="flex flex-col items-center">
      <svg width="200" height="130" viewBox="0 0 200 130">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* Track */}
        <path
          d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`}
          fill="none"
          stroke="#1e293b"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Tick marks */}
        {[0, 25, 50, 75, 100].map((tick) => {
          const angle = Math.PI * (1 - tick / 100);
          const x1 = cx + (R - 6) * Math.cos(angle);
          const y1 = cy - (R - 6) * Math.sin(angle);
          const x2 = cx + (R + 6) * Math.cos(angle);
          const y2 = cy - (R + 6) * Math.sin(angle);
          return (
            <line key={tick} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="#334155" strokeWidth="1.5" />
          );
        })}
        {/* Arc fill */}
        <path
          d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`}
          fill="none"
          stroke={riskColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${arc} ${circumference}`}
          style={{ filter: "url(#glow)", transition: "stroke 0.4s ease" }}
        />
        {/* Needle */}
        {(() => {
          const a = Math.PI * (1 - displayed / 100);
          const nx = cx + (R - 14) * Math.cos(a);
          const ny = cy - (R - 14) * Math.sin(a);
          return (
            <g>
              <circle cx={cx} cy={cy} r="5" fill={riskColor} style={{ filter: "url(#glow)" }} />
              <line x1={cx} y1={cy} x2={nx} y2={ny}
                stroke={riskColor} strokeWidth="2.5" strokeLinecap="round"
                style={{ filter: "url(#glow)" }} />
            </g>
          );
        })()}
        {/* Score */}
        <text x={cx} y={cy - 10} textAnchor="middle"
          fill={riskColor} fontSize="26" fontFamily="'JetBrains Mono', monospace" fontWeight="700"
          style={{ filter: "url(#glow)" }}>
          {displayed}
        </text>
        <text x={cx} y={cy + 6} textAnchor="middle"
          fill="#64748b" fontSize="9" fontFamily="'JetBrains Mono', monospace" letterSpacing="2">
          RISK INDEX
        </text>
        {/* Labels */}
        <text x={cx - R - 2} y={cy + 16} textAnchor="middle"
          fill="#475569" fontSize="8" fontFamily="'JetBrains Mono', monospace">0</text>
        <text x={cx + R + 2} y={cy + 16} textAnchor="middle"
          fill="#475569" fontSize="8" fontFamily="'JetBrains Mono', monospace">100</text>
      </svg>
      <div className="mt-1 px-3 py-1 rounded text-xs font-bold tracking-widest"
        style={{ background: riskColor + "22", color: riskColor, border: `1px solid ${riskColor}55`, fontFamily: "'JetBrains Mono', monospace" }}>
        {label}
      </div>
    </div>
  );
}

function Blink() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const i = setInterval(() => setOn(v => !v), 600);
    return () => clearInterval(i);
  }, []);
  return <span style={{ opacity: on ? 1 : 0, color: "#f87171" }}>●</span>;
}

function Ticker({ text }) {
  const ref = useRef(null);
  const [x, setX] = useState(0);
  useEffect(() => {
    let anim;
    const step = () => {
      setX(v => {
        const w = ref.current?.scrollWidth || 600;
        return v <= -w / 2 ? 0 : v - 0.4;
      });
      anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
    return () => cancelAnimationFrame(anim);
  }, []);
  const doubled = text + "    ·    " + text;
  return (
    <div style={{ overflow: "hidden", whiteSpace: "nowrap", width: "100%" }}>
      <span ref={ref} style={{
        display: "inline-block", transform: `translateX(${x}px)`,
        fontFamily: "'JetBrains Mono', monospace", fontSize: "10px",
        color: "#22d3ee", letterSpacing: "1.5px"
      }}>
        {doubled}
      </span>
    </div>
  );
}

export default function SOCMINTDashboard() {
  const [activeTab, setActiveTab] = useState("interactions");
  const [selectedRow, setSelectedRow] = useState(null);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const i = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  const utc = time.toUTCString().replace("GMT", "UTC");

  return (
    <div style={{
      fontFamily: "'JetBrains Mono', monospace",
      background: "#020811",
      minHeight: "100vh",
      color: "#94a3b8",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* Google Font */}
      <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&family=Rajdhani:wght@400;500;600;700&display=swap" rel="stylesheet" />

      {/* Grid overlay */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: `linear-gradient(rgba(34,211,238,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.03) 1px, transparent 1px)`,
        backgroundSize: "40px 40px"
      }} />

      {/* Scanline overlay */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 4px)"
      }} />

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* ── TOP BAR ── */}
        <header style={{
          borderBottom: "1px solid #0f2d3f",
          background: "rgba(2,8,17,0.95)",
          backdropFilter: "blur(8px)"
        }}>
          {/* Ticker */}
          <div style={{ background: "#0a1628", borderBottom: "1px solid #0f2d3f", padding: "4px 16px" }}>
            <Ticker text="⚠ ACTIVE SURVEILLANCE  ·  CASE #SBJ-2847-DELTA  ·  CLEARANCE LEVEL: TS/SCI  ·  AUTHORIZED PERSONNEL ONLY  ·  EUCOM / INTERPOL JOINT OPS  ·  DO NOT DISTRIBUTE  ·  OPERATION GHOST NET — PHASE III" />
          </div>

          <div className="flex items-center justify-between px-4 py-2">
            <div className="flex items-center gap-3">
              <div style={{
                width: 32, height: 32, borderRadius: 4,
                background: "linear-gradient(135deg,#0f2d3f,#0c1a2e)",
                border: "1px solid #22d3ee55",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="#22d3ee" strokeWidth="1.5" />
                  <circle cx="12" cy="12" r="4" stroke="#22d3ee" strokeWidth="1.5" />
                  <line x1="12" y1="2" x2="12" y2="8" stroke="#22d3ee" strokeWidth="1.5" />
                  <line x1="12" y1="16" x2="12" y2="22" stroke="#22d3ee" strokeWidth="1.5" />
                  <line x1="2" y1="12" x2="8" y2="12" stroke="#22d3ee" strokeWidth="1.5" />
                  <line x1="16" y1="12" x2="22" y2="12" stroke="#22d3ee" strokeWidth="1.5" />
                </svg>
              </div>
              <div>
                <div style={{ fontSize: 11, color: "#22d3ee", letterSpacing: 4, fontWeight: 600 }}>SOCMINT PLATFORM</div>
                <div style={{ fontSize: 9, color: "#334155", letterSpacing: 2 }}>SUSPECT INTELLIGENCE v4.2.1</div>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-center">
                <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2 }}>SYSTEM STATUS</div>
                <div style={{ fontSize: 10, color: "#22d3ee", display: "flex", alignItems: "center", gap: 4 }}>
                  <Blink /> LIVE MONITORING
                </div>
              </div>
              <div className="text-center">
                <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2 }}>TIMESTAMP</div>
                <div style={{ fontSize: 10, color: "#94a3b8" }}>{utc}</div>
              </div>
              <div style={{
                padding: "4px 10px", borderRadius: 3,
                background: "#3f0000", border: "1px solid #f8717155",
                fontSize: 10, color: "#f87171", letterSpacing: 2, fontWeight: 700
              }}>
                TS/SCI CLASSIFIED
              </div>
            </div>
          </div>
        </header>

        {/* ── SUBJECT BANNER ── */}
        <div style={{
          background: "rgba(15,30,50,0.6)", borderBottom: "1px solid #0f2d3f",
          padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between"
        }}>
          <div className="flex items-center gap-4">
            <div style={{
              width: 44, height: 44, borderRadius: "50%",
              background: "#0f2d3f", border: "2px solid #f87171aa",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, color: "#f87171", fontWeight: 700, fontFamily: "Rajdhani, sans-serif"
            }}>?</div>
            <div>
              <div style={{ fontSize: 9, color: "#475569", letterSpacing: 3, marginBottom: 2 }}>PRIMARY SUBJECT</div>
              <div style={{ fontSize: 15, color: "#e2e8f0", fontWeight: 700, fontFamily: "Rajdhani, sans-serif", letterSpacing: 2 }}>
                {SUSPECT.alias}
              </div>
              <div style={{ fontSize: 10, color: "#475569" }}>
                REAL IDENTITY: <span style={{ color: "#64748b" }}>{SUSPECT.realName}</span>
                &nbsp;·&nbsp; CASE: <span style={{ color: "#22d3ee" }}>{SUSPECT.id}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-6">
            {[
              { label: "THREAT LEVEL", value: SUSPECT.threat, color: "#f87171" },
              { label: "JURISDICTION", value: SUSPECT.jurisdiction, color: "#94a3b8" },
              { label: "LAST ACTIVITY", value: SUSPECT.lastActivity, color: "#22d3ee" },
            ].map(s => (
              <div key={s.label} className="text-center">
                <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2, marginBottom: 3 }}>{s.label}</div>
                <div style={{ fontSize: 11, color: s.color, fontWeight: 600 }}>{s.value}</div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            {SUSPECT.platforms.map(p => (
              <span key={p} style={{
                padding: "3px 8px", borderRadius: 3, fontSize: 9, letterSpacing: 1,
                background: "#0f2d3f", border: "1px solid #22d3ee33", color: "#22d3ee"
              }}>{p}</span>
            ))}
          </div>
        </div>

        {/* ── MAIN LAYOUT ── */}
        <div style={{ display: "flex", gap: 0, minHeight: "calc(100vh - 140px)" }}>

          {/* ── LEFT + CENTER ── */}
          <div style={{ flex: 1, padding: "16px", display: "flex", flexDirection: "column", gap: 12 }}>

            {/* Risk Score + Quick Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 12 }}>

              {/* Gauge Card */}
              <div style={{
                background: "rgba(10,22,40,0.8)", border: "1px solid #0f2d3f",
                borderRadius: 6, padding: "16px 12px",
                display: "flex", flexDirection: "column", alignItems: "center"
              }}>
                <div style={{ fontSize: 9, color: "#475569", letterSpacing: 3, marginBottom: 8, alignSelf: "flex-start" }}>RISK ASSESSMENT</div>
                <RiskGauge score={SUSPECT.riskScore} />
                <div style={{ width: "100%", marginTop: 12, borderTop: "1px solid #0f2d3f", paddingTop: 12 }}>
                  {[
                    { label: "Behavioral Score", val: 88 },
                    { label: "Network Score", val: 72 },
                    { label: "Comm. Score", val: 91 },
                  ].map(s => (
                    <div key={s.label} style={{ marginBottom: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                        <span style={{ fontSize: 9, color: "#475569", letterSpacing: 1 }}>{s.label}</span>
                        <span style={{ fontSize: 9, color: "#94a3b8" }}>{s.val}</span>
                      </div>
                      <div style={{ height: 3, background: "#0f2d3f", borderRadius: 2 }}>
                        <div style={{
                          height: "100%", borderRadius: 2,
                          width: `${s.val}%`,
                          background: s.val > 80 ? "#f87171" : s.val > 60 ? "#fb923c" : "#fbbf24",
                          boxShadow: `0 0 6px ${s.val > 80 ? "#f87171" : "#fb923c"}`
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Stats Grid */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "1fr 1fr", gap: 8 }}>
                {[
                  { label: "FLAGGED EVENTS", val: "47", sub: "Last 72h", color: "#f87171", icon: "⚑" },
                  { label: "COMMS INTERCEPTED", val: "312", sub: "Encrypted", color: "#fb923c", icon: "◈" },
                  { label: "WATCHLIST HITS", val: "9", sub: "Active alerts", color: "#f87171", icon: "◉" },
                  { label: "GEOLOC FIXES", val: "23", sub: "This week", color: "#22d3ee", icon: "◎" },
                  { label: "ASSOCIATES FLAGGED", val: "14", sub: "High risk", color: "#fb923c", icon: "◈" },
                  { label: "CONFIDENCE LEVEL", val: "94%", sub: "AI model v3", color: "#a78bfa", icon: "◇" },
                ].map(c => (
                  <div key={c.label} style={{
                    background: "rgba(10,22,40,0.8)", border: "1px solid #0f2d3f",
                    borderRadius: 6, padding: "12px 14px",
                    borderLeft: `3px solid ${c.color}55`
                  }}>
                    <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2, marginBottom: 4 }}>{c.label}</div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: c.color, lineHeight: 1, fontFamily: "Rajdhani, sans-serif", letterSpacing: 1 }}>{c.val}</div>
                    <div style={{ fontSize: 9, color: "#334155", marginTop: 3 }}>{c.sub}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactions Panel */}
            <div style={{
              flex: 1,
              background: "rgba(10,22,40,0.8)", border: "1px solid #0f2d3f", borderRadius: 6,
            }}>
              {/* Tab bar */}
              <div style={{ borderBottom: "1px solid #0f2d3f", padding: "0 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div className="flex">
                  {[
                    { id: "interactions", label: "SUSPICIOUS INTERACTIONS" },
                    { id: "timeline", label: "EVENT TIMELINE" },
                  ].map(t => (
                    <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
                      background: "none", border: "none", cursor: "pointer",
                      padding: "10px 14px", fontSize: 9, letterSpacing: 2, fontFamily: "inherit",
                      color: activeTab === t.id ? "#22d3ee" : "#475569",
                      borderBottom: activeTab === t.id ? "2px solid #22d3ee" : "2px solid transparent",
                      transition: "all 0.2s"
                    }}>{t.label}</button>
                  ))}
                </div>
                <div style={{ fontSize: 9, color: "#334155", letterSpacing: 1 }}>
                  {INTERACTIONS.length} EVENTS LOGGED
                </div>
              </div>

              {activeTab === "interactions" && (
                <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                  {INTERACTIONS.map(ev => {
                    const cfg = SEVERITY_CONFIG[ev.severity];
                    const isSelected = selectedRow === ev.id;
                    return (
                      <div key={ev.id}
                        onClick={() => setSelectedRow(isSelected ? null : ev.id)}
                        style={{
                          background: isSelected ? "rgba(34,211,238,0.05)" : "rgba(15,45,63,0.3)",
                          border: `1px solid ${isSelected ? "#22d3ee55" : "#0f2d3f"}`,
                          borderLeft: `3px solid ${cfg.dot}`,
                          borderRadius: 5, padding: "10px 12px",
                          cursor: "pointer", transition: "all 0.15s",
                        }}>
                        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
                              <span style={{
                                fontSize: 8, padding: "2px 6px", borderRadius: 2, fontWeight: 700, letterSpacing: 1.5,
                                background: cfg.dot + "22", color: cfg.dot, border: `1px solid ${cfg.dot}44`
                              }}>{ev.severity}</span>
                              <span style={{ fontSize: 10, color: "#64748b", letterSpacing: 1 }}>{ev.type}</span>
                              <span style={{ fontSize: 9, color: "#334155" }}>·</span>
                              <span style={{ fontSize: 9, color: "#334155" }}>{ev.platform}</span>
                            </div>
                            <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>
                              <span style={{ color: "#e2e8f0" }}>{ev.from}</span>
                              <span style={{ color: "#334155", margin: "0 6px" }}>──▶</span>
                              <span style={{ color: "#e2e8f0" }}>{ev.to}</span>
                            </div>
                            <div style={{ fontSize: 10, color: "#475569", fontStyle: "italic" }}>⚠ {ev.flag}</div>
                          </div>
                          <div style={{ textAlign: "right", flexShrink: 0 }}>
                            <div style={{ fontSize: 9, color: "#334155", marginBottom: 4 }}>{ev.timestamp}</div>
                            <div style={{ display: "flex", gap: 4, justifyContent: "flex-end", flexWrap: "wrap" }}>
                              {ev.tags.map(tag => (
                                <span key={tag} style={{
                                  fontSize: 8, padding: "1px 5px", borderRadius: 2,
                                  background: "#0f2d3f", border: "1px solid #1e3a4f",
                                  color: "#64748b", letterSpacing: 1
                                }}>{tag}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                        {isSelected && (
                          <div style={{
                            marginTop: 10, padding: 10, background: "#050d1a",
                            borderRadius: 4, border: "1px solid #0f2d3f", fontSize: 10, color: "#475569"
                          }}>
                            <div style={{ color: "#22d3ee", marginBottom: 6, letterSpacing: 2, fontSize: 9 }}>DETAILED RECORD</div>
                            <div>Event ID: <span style={{ color: "#94a3b8" }}>EVT-{String(ev.id).padStart(6, "0")}</span></div>
                            <div>Type: <span style={{ color: "#94a3b8" }}>{ev.type}</span></div>
                            <div>Platform: <span style={{ color: "#94a3b8" }}>{ev.platform}</span></div>
                            <div>Flag Reason: <span style={{ color: "#fbbf24" }}>{ev.flag}</span></div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === "timeline" && (
                <div style={{ padding: "12px 16px" }}>
                  <div style={{ position: "relative", paddingLeft: 20 }}>
                    <div style={{ position: "absolute", left: 6, top: 0, bottom: 0, width: 1, background: "#0f2d3f" }} />
                    {INTERACTIONS.map((ev, i) => {
                      const cfg = SEVERITY_CONFIG[ev.severity];
                      return (
                        <div key={ev.id} style={{ position: "relative", marginBottom: 20 }}>
                          <div style={{
                            position: "absolute", left: -18, top: 2, width: 8, height: 8,
                            borderRadius: "50%", background: cfg.dot,
                            boxShadow: `0 0 6px ${cfg.dot}`
                          }} />
                          <div style={{ fontSize: 9, color: "#334155", marginBottom: 3 }}>{ev.timestamp}</div>
                          <div style={{ fontSize: 11, color: "#94a3b8" }}>
                            <span style={{ color: cfg.dot, fontWeight: 600 }}>[{ev.severity}]</span>{" "}
                            {ev.type} — {ev.flag}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── SIDEBAR ── */}
          <div style={{
            width: 260, borderLeft: "1px solid #0f2d3f",
            background: "rgba(5,13,26,0.9)",
            display: "flex", flexDirection: "column", padding: 12, gap: 12
          }}>
            <div style={{ fontSize: 9, color: "#334155", letterSpacing: 3, paddingBottom: 6, borderBottom: "1px solid #0f2d3f" }}>
              NETWORK ANALYSIS
            </div>

            {/* Network Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {NETWORK_STATS.map(s => (
                <div key={s.label} style={{
                  background: "rgba(15,45,63,0.3)", border: "1px solid #0f2d3f",
                  borderRadius: 5, padding: "10px 8px"
                }}>
                  <div style={{ fontSize: 8, color: "#334155", letterSpacing: 1, marginBottom: 4 }}>{s.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "Rajdhani, sans-serif", color: "#e2e8f0", lineHeight: 1 }}>{s.value}</div>
                  {s.up !== null && (
                    <div style={{ fontSize: 9, marginTop: 3, color: s.up ? "#f87171" : "#22d3ee" }}>
                      {s.up ? "▲" : "▼"} {s.delta}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Platform Activity */}
            <div style={{ background: "rgba(15,45,63,0.3)", border: "1px solid #0f2d3f", borderRadius: 5, padding: 12 }}>
              <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2, marginBottom: 10 }}>PLATFORM ACTIVITY INDEX</div>
              {PLATFORM_ACTIVITY.map(p => (
                <div key={p.name} style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 10, color: "#94a3b8" }}>{p.name}</span>
                    <span style={{ fontSize: 10, color: p.color }}>{p.pct}%</span>
                  </div>
                  <div style={{ height: 4, background: "#050d1a", borderRadius: 2 }}>
                    <div style={{
                      height: "100%", borderRadius: 2,
                      width: `${p.pct}%`,
                      background: p.color,
                      boxShadow: `0 0 8px ${p.color}88`
                    }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Geo Intelligence */}
            <div style={{ background: "rgba(15,45,63,0.3)", border: "1px solid #0f2d3f", borderRadius: 5, padding: 12 }}>
              <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2, marginBottom: 10 }}>GEO INTELLIGENCE</div>
              {[
                { region: "Western Europe", count: 14, pct: 60 },
                { region: "Eastern Europe", count: 7, pct: 30 },
                { region: "North Africa", count: 2, pct: 9 },
              ].map(g => (
                <div key={g.region} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22d3ee", flexShrink: 0, boxShadow: "0 0 4px #22d3ee" }} />
                  <span style={{ fontSize: 9, color: "#64748b", flex: 1 }}>{g.region}</span>
                  <span style={{ fontSize: 9, color: "#22d3ee" }}>{g.count}</span>
                </div>
              ))}
            </div>

            {/* Alert Feed */}
            <div style={{ background: "rgba(63,0,0,0.3)", border: "1px solid #f8717122", borderRadius: 5, padding: 12, flex: 1 }}>
              <div style={{ fontSize: 9, color: "#f87171", letterSpacing: 2, marginBottom: 10, display: "flex", alignItems: "center", gap: 5 }}>
                <Blink /> ACTIVE ALERTS
              </div>
              {[
                "New Tor exit node detected",
                "Crypto wallet linked to OFAC list",
                "New alias registered: gh0st_99",
                "Encrypted burst: 03:42 UTC",
              ].map((a, i) => (
                <div key={i} style={{
                  fontSize: 9, color: "#f8717199", paddingBottom: 7, marginBottom: 7,
                  borderBottom: i < 3 ? "1px solid #3f000033" : "none"
                }}>
                  ◉ {a}
                </div>
              ))}
            </div>

            {/* Footer badge */}
            <div style={{
              textAlign: "center", padding: "6px", borderRadius: 4,
              background: "#050d1a", border: "1px solid #0f2d3f",
              fontSize: 8, color: "#1e3a4f", letterSpacing: 2
            }}>
              SYSTEM: SOCMINT-PLATFORM v4.2.1 · CLEARED
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
