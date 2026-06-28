import { useState, useEffect, useCallback } from "react";

const API = "http://localhost:8000/api";
const USERS = {
  "admin": { password: "admin123", role: "Admin", dept: "All" },
  "compliance": { password: "comp123", role: "Department Head", dept: "Compliance" },
  "itsecurity": { password: "it123", role: "Department Head", dept: "IT Security" },
};
// ─── Design tokens ──────────────────────────────────────────────────────────
const C = {
  bg: "#0a0e1a",
  surface: "#0f1628",
  card: "#141c2e",
  border: "#1e2d4a",
  accent: "#00d4ff",
  accentDim: "#0099bb",
  green: "#00e676",
  red: "#ff4f4f",
  yellow: "#ffb300",
  purple: "#b388ff",
  text: "#e8f0fe",
  muted: "#7b8db0",
  high: "#ff4f4f",
  medium: "#ffb300",
  low: "#00e676",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${C.bg}; color: ${C.text}; font-family: 'Space Grotesk', sans-serif; }
  ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: ${C.surface}; }
  ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 2px; }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
  @keyframes slideIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  @keyframes spin { to{transform:rotate(360deg)} }
  .fade-in { animation: slideIn 0.3s ease; }
`;

// ─── Utilities ──────────────────────────────────────────────────────────────
const statusColor = (s) => ({ Pending: C.yellow, "In Progress": C.accent, Completed: C.green, Overdue: C.red }[s] || C.muted);
const severityColor = (s) => ({ High: C.red, Medium: C.yellow, Low: C.green }[s] || C.muted);
const sourceColor = (s) => ({ RBI: "#4fc3f7", SEBI: "#ce93d8", IRDAI: "#80cbc4", MeitY: "#ffb74d" }[s] || C.muted);

const Badge = ({ label, color }) => (
  <span style={{ background: color + "22", color, border: `1px solid ${color}44`, borderRadius: 4, padding: "2px 8px", fontSize: 11, fontWeight: 600, fontFamily: "JetBrains Mono", whiteSpace: "nowrap" }}>
    {label}
  </span>
);

const Card = ({ children, style = {} }) => (
  <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: 20, ...style }}>
    {children}
  </div>
);

const Spinner = () => (
  <div style={{ width: 18, height: 18, border: `2px solid ${C.border}`, borderTop: `2px solid ${C.accent}`, borderRadius: "50%", animation: "spin 0.7s linear infinite", display: "inline-block" }} />
);

// ─── Score Ring ──────────────────────────────────────────────────────────────
const ScoreRing = ({ score, size = 80 }) => {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 70 ? C.green : score >= 40 ? C.yellow : C.red;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.border} strokeWidth={6} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={6}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.8s ease" }} />
      <text x={size / 2} y={size / 2 + 5} textAnchor="middle" fill={color}
        fontSize={size * 0.22} fontWeight={700} fontFamily="JetBrains Mono"
        style={{ transform: "rotate(90deg)", transformOrigin: `${size / 2}px ${size / 2}px` }}>
        {Math.round(score)}%
      </text>
    </svg>
  );
};

// ─── Sidebar ─────────────────────────────────────────────────────────────────
const NAV = [
  { id: "dashboard", icon: "⬡", label: "Dashboard" },
  { id: "ingest", icon: "⊕", label: "Ingest Circular" },
  { id: "maps", icon: "◈", label: "MAPs" },
  { id: "conflicts", icon: "⚡", label: "Conflicts" },
  { id: "departments", icon: "◉", label: "Departments" },
  { id: "qa", icon: "◎", label: "Q&A" },
  { id: "audit", icon: "◫", label: "Audit Log" },
];

const Sidebar = ({ active, onChange, conflictCount }) => (
  <div style={{ width: 220, background: C.surface, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", height: "100vh", position: "fixed", top: 0, left: 0, zIndex: 10 }}>
    <div style={{ padding: "24px 20px 16px" }}>
      <div style={{ fontSize: 20, fontWeight: 700, color: C.accent, letterSpacing: -0.5 }}>RegPilot</div>
      <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>Compliance Intelligence</div>
    </div>
    <div style={{ flex: 1, padding: "8px 12px" }}>
      {NAV.map(n => (
        <div key={n.id} onClick={() => onChange(n.id)}
          style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, cursor: "pointer", marginBottom: 2, background: active === n.id ? C.accent + "18" : "transparent", color: active === n.id ? C.accent : C.muted, transition: "all 0.15s", fontSize: 14, fontWeight: active === n.id ? 600 : 400, position: "relative" }}>
          <span style={{ fontSize: 16 }}>{n.icon}</span>
          {n.label}
          {n.id === "conflicts" && conflictCount > 0 && (
            <span style={{ marginLeft: "auto", background: C.red, color: "#fff", borderRadius: 10, padding: "1px 7px", fontSize: 10, fontWeight: 700 }}>{conflictCount}</span>
          )}
        </div>
      ))}
    </div>
    <div style={{ padding: "16px 20px", borderTop: `1px solid ${C.border}`, fontSize: 11, color: C.muted }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ width: 7, height: 7, borderRadius: "50%", background: C.green, animation: "pulse 2s infinite" }} />
        System Online
      </div>
    </div>
  </div>
);

// ─── Dashboard ───────────────────────────────────────────────────────────────
const Dashboard = ({ stats }) => {
  if (!stats) return <div style={{ color: C.muted }}>Loading...</div>;
  const { total_regulations, total_maps, pending_maps, completed_maps, overdue_maps, active_conflicts, overall_compliance_score, department_scores } = stats;

  const statCards = [
    { label: "Regulations", value: total_regulations, icon: "📋", color: C.accent },
    { label: "Total MAPs", value: total_maps, icon: "◈", color: C.purple },
    { label: "Pending", value: pending_maps, icon: "⏳", color: C.yellow },
    { label: "Completed", value: completed_maps, icon: "✓", color: C.green },
    { label: "Overdue", value: overdue_maps, icon: "⚠", color: C.red },
    { label: "Conflicts", value: active_conflicts, icon: "⚡", color: C.red },
  ];

  return (
    <div className="fade-in">
      {/* Overall score hero */}
      <Card style={{ marginBottom: 20, display: "flex", alignItems: "center", gap: 24, background: `linear-gradient(135deg, ${C.card} 60%, ${C.accent}0a)` }}>
        <ScoreRing score={overall_compliance_score} size={90} />
        <div>
          <div style={{ fontSize: 13, color: C.muted, marginBottom: 4 }}>Overall Compliance Health</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: overall_compliance_score >= 70 ? C.green : overall_compliance_score >= 40 ? C.yellow : C.red }}>
            {overall_compliance_score}%
          </div>
          <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>
            {overall_compliance_score >= 70 ? "Healthy — keep it up" : overall_compliance_score >= 40 ? "Needs attention" : "Critical — immediate action required"}
          </div>
        </div>
      </Card>

      {/* Stat grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
        {statCards.map(s => (
          <Card key={s.label} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 22 }}>{s.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: s.color, fontFamily: "JetBrains Mono", marginTop: 4 }}>{s.value}</div>
            <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{s.label}</div>
          </Card>
        ))}
      </div>
        {/* Deadline Heatmap */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Deadline Heatmap</div>
        {stats.department_scores?.filter(d => d.total > 0).length === 0 ?
          <div style={{ color: C.muted, fontSize: 13 }}>No MAPs yet.</div> :
          <div style={{ display: "grid", gap: 8 }}>
            {stats.department_scores?.filter(d => d.total > 0).map(d => {
              const pct = d.total > 0 ? (d.completed / d.total) * 100 : 0;
              const heat = pct >= 80 ? C.green : pct >= 40 ? C.yellow : C.red;
              return (
                <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 120, fontSize: 12, color: C.muted }}>{d.name}</div>
                  <div style={{ flex: 1, height: 24, background: C.border, borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${Math.max(pct, 3)}%`, background: heat, borderRadius: 4, transition: "width 0.8s ease", display: "flex", alignItems: "center", paddingLeft: 8 }}>
                      <span style={{ fontSize: 11, color: "#000", fontWeight: 600 }}>{Math.round(pct)}%</span>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: C.muted, width: 60, textAlign: "right" }}>{d.completed}/{d.total} done</div>
                </div>
              );
            })}
          </div>
        }
      </Card>
      {/* Department health */}
      <Card>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: C.text }}>Department Health Scores</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
          {department_scores?.filter(d => d.total > 0).map(d => (
            <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: C.surface, borderRadius: 8, border: `1px solid ${C.border}` }}>
              <ScoreRing score={d.score} size={48} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{d.name}</div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{d.completed}/{d.total} MAPs done</div>
              </div>
            </div>
          ))}
          {department_scores?.filter(d => d.total > 0).length === 0 && (
            <div style={{ color: C.muted, fontSize: 13, gridColumn: "span 2" }}>No MAPs assigned yet. Ingest a circular to begin.</div>
          )}
        </div>
      </Card>
    </div>
  );
};

// ─── Ingest ───────────────────────────────────────────────────────────────────
const DEMO_CIRCULARS = [
  { title: "RBI/2024-25/47 - Guidelines on Digital Lending", source: "RBI", circular_number: "RBI/2024-25/47", content: "The Reserve Bank of India has issued updated guidelines on digital lending. Banks and NBFCs must ensure customer data is stored only in India. All loan servicing must be executed through bank accounts. Borrower's consent must be obtained before accessing device data. Banks must implement robust grievance redressal mechanisms within 30 days. KYC verification must be completed digitally with appropriate audit trails." },
  { title: "SEBI/HO/CFD/2024/089 - Enhanced KYC Requirements", source: "SEBI", circular_number: "SEBI/HO/CFD/2024/089", content: "SEBI has enhanced KYC requirements for all registered capital market participants. All intermediaries must complete re-KYC for existing clients within 60 days. New clients must undergo video-based KYC verification. PAN-Aadhaar linking is mandatory for all trading accounts. Risk profiling must be updated annually. Anti-money laundering checks must be performed for transactions above Rs 50,000." },
  { title: "RBI/2024-25/52 - Cyber Security Framework for Banks", source: "RBI", circular_number: "RBI/2024-25/52", content: "RBI mandates enhanced cybersecurity framework for all scheduled commercial banks. Banks must implement zero-trust architecture by March 2025. Multi-factor authentication is mandatory for all internet banking transactions. Banks must conduct quarterly vulnerability assessments. A CISO must be appointed at board level. Banks must report cyber incidents to RBI within 6 hours of detection." },
  { title: "MeitY/2024/DPDP/015 - Digital Personal Data Protection", source: "MeitY", circular_number: "MeitY/2024/DPDP/015", content: "MeitY issues implementation guidelines under Digital Personal Data Protection Act 2023. All data fiduciaries must appoint a Data Protection Officer within 90 days. Consent management systems must be implemented for collecting personal data. Data localization requirements mandate storage of sensitive personal data within India. Data breach notification to Data Protection Board within 72 hours is mandatory." },
];

const Ingest = ({ onIngested }) => {
  const [form, setForm] = useState({ title: "", content: "", source: "RBI", circular_number: "" });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!form.title || !form.content) { setError("Title and content are required."); return; }
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await fetch(`${API}/regulations/ingest`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form)
      });
      const data = await res.json();
      setResult(data);
      onIngested();
    } catch (e) { setError("Backend not running. Start with: uvicorn main:app --reload"); }
    setLoading(false);
  };

  const loadDemo = (demo) => setForm({ title: demo.title, content: demo.content, source: demo.source, circular_number: demo.circular_number });

  const inp = { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, padding: "10px 14px", width: "100%", fontFamily: "Space Grotesk", fontSize: 14, outline: "none" };

  return (
    <div className="fade-in">
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Ingest Regulatory Circular</div>
      <div style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>Paste a circular → RegPilot parses MAPs, detects conflicts, simulates impact</div>

      {/* Demo buttons */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Quick load demo circular:</div>
        <button onClick={async () => {
          const res = await fetch(`${API}/regulations/fetch-live`);
          const data = await res.json();
          if (data.length > 0) setForm({ title: data[0].title, content: data[0].content, source: data[0].source, circular_number: data[0].circular_number });
        }} style={{ background: C.green + "22", border: `1px solid ${C.green}44`, color: C.green, borderRadius: 6, padding: "6px 14px", fontSize: 12, cursor: "pointer", marginBottom: 8, display: "block" }}>
          ⬡ Fetch Live RBI/SEBI Circular
        </button>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {DEMO_CIRCULARS.map((d, i) => (
            <button key={i} onClick={() => loadDemo(d)}
              style={{ background: C.surface, border: `1px solid ${C.border}`, color: C.muted, borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer" }}>
              {d.source}: {d.title.slice(0, 30)}...
            </button>
          ))}
        </div>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: "grid", gap: 14 }}>
          <div>
            <label style={{ fontSize: 12, color: C.muted, display: "block", marginBottom: 6 }}>CIRCULAR TITLE *</label>
            <input style={inp} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. RBI/2024-25/47 - Digital Lending Guidelines" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, color: C.muted, display: "block", marginBottom: 6 }}>SOURCE *</label>
              <select style={{ ...inp }} value={form.source} onChange={e => setForm({ ...form, source: e.target.value })}>
                {["RBI", "SEBI", "IRDAI", "MeitY"].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, color: C.muted, display: "block", marginBottom: 6 }}>CIRCULAR NUMBER</label>
              <input style={inp} value={form.circular_number} onChange={e => setForm({ ...form, circular_number: e.target.value })} placeholder="e.g. RBI/2024-25/47" />
            </div>
          </div>
          <div>
            <label style={{ fontSize: 12, color: C.muted, display: "block", marginBottom: 6 }}>CIRCULAR CONTENT *</label>
            <textarea style={{ ...inp, minHeight: 160, resize: "vertical" }} value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="Paste the full text of the regulatory circular here..." />
          </div>
        </div>
      </Card>

      {error && <div style={{ color: C.red, fontSize: 13, marginBottom: 12, padding: "10px 14px", background: C.red + "11", borderRadius: 8, border: `1px solid ${C.red}33` }}>{error}</div>}

      <button onClick={submit} disabled={loading}
        style={{ background: loading ? C.border : C.accent, color: loading ? C.muted : "#000", border: "none", borderRadius: 8, padding: "12px 28px", fontSize: 14, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 8, transition: "all 0.2s" }}>
        {loading ? <><Spinner /> Processing...</> : "⬡ Run RegPilot Pipeline"}
      </button>

      {result && (
        <div className="fade-in" style={{ marginTop: 20 }}>
          <Card style={{ borderColor: C.green + "44", background: C.green + "08" }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.green, marginBottom: 16 }}>✓ Pipeline Complete — {result.title?.slice(0, 60)}</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 16 }}>
              {[
                { label: "MAPs Created", value: result.maps_created, color: C.accent },
                { label: "Conflicts Found", value: result.conflicts_detected, color: result.conflicts_detected > 0 ? C.red : C.green },
                { label: "Language", value: result.language, color: C.purple },
              ].map(s => (
                <div key={s.label} style={{ textAlign: "center", padding: "12px", background: C.surface, borderRadius: 8 }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: s.color, fontFamily: "JetBrains Mono" }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {result.summary && <div style={{ fontSize: 13, color: C.muted, marginBottom: 16, lineHeight: 1.6, padding: "10px 14px", background: C.surface, borderRadius: 8 }}>{result.summary}</div>}

            {result.impact_simulation && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 8, fontWeight: 600 }}>IMPACT SIMULATION</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <div style={{ padding: "10px 14px", background: C.surface, borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: C.muted }}>Effort Required</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: C.yellow, fontFamily: "JetBrains Mono" }}>{result.impact_simulation.total_effort_hours}h</div>
                  </div>
                  <div style={{ padding: "10px 14px", background: C.surface, borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: C.muted }}>Departments Affected</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: C.accent, fontFamily: "JetBrains Mono" }}>{result.impact_simulation.affected_departments_count}</div>
                  </div>
                </div>
                {result.impact_simulation.risk_if_non_compliant && (
                  <div style={{ marginTop: 8, padding: "10px 14px", background: C.red + "0d", border: `1px solid ${C.red}33`, borderRadius: 8, fontSize: 12, color: C.muted }}>
                    ⚠ <b style={{ color: C.red }}>Non-compliance risk:</b> {result.impact_simulation.risk_if_non_compliant}
                  </div>
                )}
              </div>
            )}

            {result.conflicts?.length > 0 && (
              <div>
                <div style={{ fontSize: 12, color: C.red, marginBottom: 8, fontWeight: 600 }}>⚡ CONFLICTS DETECTED</div>
                {result.conflicts.map((cf, i) => (
                  <div key={i} style={{ padding: "10px 14px", background: C.red + "0d", border: `1px solid ${C.red}33`, borderRadius: 8, marginBottom: 8 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, display: "flex", alignItems: "center", gap: 8 }}>
                      <Badge label={cf.severity} color={severityColor(cf.severity)} />
                      vs {cf.existing_source} regulation
                    </div>
                    <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>{cf.conflict_description?.slice(0, 200)}...</div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};

// ─── MAPs ─────────────────────────────────────────────────────────────────────
const MAPsPage = ({ refresh }) => {
  const [maps, setMaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/maps`);
      setMaps(await res.json());
    } catch { setMaps([]); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load, refresh]);

  const updateStatus = async (id, status) => {
    try {
      await fetch(`${API}/maps/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      load();
    } catch { }
  };

  const statuses = ["All", "Pending", "In Progress", "Completed", "Overdue"];
  const filtered = filter === "All" ? maps : maps.filter(m => m.status === filter);

  return (
    <div className="fade-in">
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Measurable Action Points</div>
      <div style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>Track and update compliance actions across departments</div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {statuses.map(s => (
          <button key={s} onClick={() => setFilter(s)}
            style={{ background: filter === s ? C.accent + "22" : C.surface, border: `1px solid ${filter === s ? C.accent : C.border}`, color: filter === s ? C.accent : C.muted, borderRadius: 20, padding: "6px 16px", fontSize: 12, cursor: "pointer", fontWeight: filter === s ? 600 : 400 }}>
            {s}
          </button>
        ))}
      </div>

      {loading ? <div style={{ color: C.muted, display: "flex", alignItems: "center", gap: 8 }}><Spinner /> Loading MAPs...</div> :
        filtered.length === 0 ? <div style={{ color: C.muted, fontSize: 13 }}>No MAPs found. Ingest a circular first.</div> :
          <div style={{ display: "grid", gap: 10 }}>
            {filtered.map(m => (
              <Card key={m.id} style={{ borderLeft: `3px solid ${statusColor(m.status)}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>{m.title}</div>
                    <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.5, marginBottom: 10 }}>{m.obligation?.slice(0, 160)}...</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                      <Badge label={m.department} color={C.accent} />
                      <Badge label={m.status} color={statusColor(m.status)} />
                      {m.deadline && <span style={{ fontSize: 11, color: m.days_remaining < 7 ? C.red : C.muted, fontFamily: "JetBrains Mono" }}>⏱ {m.days_remaining}d left</span>}
                      <span style={{ fontSize: 11, color: C.muted }}>~{m.effort_hours}h effort</span>
                    </div>
                  </div>
                  <select value={m.status} onChange={e => updateStatus(m.id, e.target.value)}
                    style={{ background: C.surface, border: `1px solid ${C.border}`, color: C.text, borderRadius: 6, padding: "6px 10px", fontSize: 12, cursor: "pointer", minWidth: 120 }}>
                    {["Pending", "In Progress", "Completed"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </Card>
            ))}
          </div>
      }
    </div>
  );
};

// ─── Conflicts ────────────────────────────────────────────────────────────────
const ConflictsPage = ({ onCount }) => {
  const [conflicts, setConflicts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/conflicts`);
      const data = await res.json();
      setConflicts(data);
      onCount(data.filter(c => !c.resolved).length);
    } catch { setConflicts([]); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const resolve = async (id) => {
    await fetch(`${API}/conflicts/${id}/resolve`, { method: "PATCH" });
    load();
  };

  return (
    <div className="fade-in">
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Regulatory Conflicts</div>
      <div style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>Inter-regulatory overlaps and contradictions detected by RegPilot</div>

      {loading ? <div style={{ color: C.muted, display: "flex", alignItems: "center", gap: 8 }}><Spinner /> Scanning...</div> :
        conflicts.length === 0 ? <div style={{ color: C.muted, fontSize: 13 }}>No conflicts detected yet. Ingest multiple circulars to trigger conflict detection.</div> :
          <div style={{ display: "grid", gap: 12 }}>
            {conflicts.map(c => (
              <Card key={c.id} style={{ borderLeft: `3px solid ${c.resolved ? C.green : severityColor(c.severity)}`, opacity: c.resolved ? 0.65 : 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
                      <Badge label={c.severity + " Severity"} color={severityColor(c.severity)} />
                      <Badge label={c.new_source} color={sourceColor(c.new_source)} />
                      <span style={{ fontSize: 11, color: C.muted }}>vs</span>
                      <Badge label={c.existing_source} color={sourceColor(c.existing_source)} />
                      {c.resolved && <Badge label="Resolved" color={C.green} />}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4, color: C.text }}>{c.new_regulation?.slice(0, 70)}...</div>
                    <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.6, marginBottom: 8 }}>{c.conflict_description?.slice(0, 240)}...</div>
                    <div style={{ fontSize: 11, color: C.muted }}>Existing: {c.existing_regulation?.slice(0, 60)}...</div>
                  </div>
                  {!c.resolved && (
                    <button onClick={() => resolve(c.id)}
                      style={{ background: C.green + "22", border: `1px solid ${C.green}44`, color: C.green, borderRadius: 6, padding: "6px 14px", fontSize: 12, cursor: "pointer", whiteSpace: "nowrap" }}>
                      ✓ Resolve
                    </button>
                  )}
                </div>
              </Card>
            ))}
          </div>
      }
    </div>
  );
};
const AuditPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/audit-logs`)
      .then(r => r.json())
      .then(data => { setLogs(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const actionColor = (a) => ({ INGEST: C.accent, UPDATE_MAP: C.green, RESOLVE_CONFLICT: C.purple }[a] || C.muted);

  return (
    <div className="fade-in">
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Audit Log</div>
      <div style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>Tamper-proof record of all system actions</div>
      <Card>
        {loading ? <div style={{ color: C.muted, display: "flex", gap: 8 }}><Spinner /> Loading...</div> :
          logs.length === 0 ? <div style={{ color: C.muted, fontSize: 13 }}>No audit logs yet. Ingest a circular to begin.</div> :
          <div style={{ display: "grid", gap: 8 }}>
            {logs.map(l => (
              <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: C.surface, borderRadius: 8, border: `1px solid ${C.border}` }}>
                <Badge label={l.action} color={actionColor(l.action)} />
                <div style={{ flex: 1, fontSize: 13, color: C.text }}>{l.description}</div>
                <div style={{ fontSize: 11, color: C.muted, fontFamily: "JetBrains Mono", whiteSpace: "nowrap" }}>
                  {new Date(l.timestamp).toLocaleString("en-IN")}
                </div>
              </div>
            ))}
          </div>
        }
      </Card>
    </div>
  );
};
const QAPage = () => {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hi! Ask me anything about your regulations. e.g. 'What changed in KYC norms?' or 'Which MAPs are overdue?'" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const ask = async () => {
    if (!input.trim()) return;
    const question = input;
    setInput("");
    setMessages(m => [...m, { role: "user", text: question }]);
    setLoading(true);
    try {
      const res = await fetch(`${API}/qa`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question })
      });
      const data = await res.json();
      setMessages(m => [...m, { role: "assistant", text: data.answer }]);
    } catch {
      setMessages(m => [...m, { role: "assistant", text: "Backend error. Make sure the server is running." }]);
    }
    setLoading(false);
  };

  return (
    <div className="fade-in">
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Regulatory Q&A</div>
      <div style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>Ask anything about your regulations, MAPs, or compliance status</div>
      <Card style={{ marginBottom: 16, minHeight: 400, display: "flex", flexDirection: "column" }}>
        <div style={{ flex: 1, overflowY: "auto", maxHeight: 400, marginBottom: 16 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ marginBottom: 12, display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
              <div style={{ maxWidth: "80%", padding: "10px 14px", borderRadius: 10, background: m.role === "user" ? C.accent + "22" : C.surface, border: `1px solid ${m.role === "user" ? C.accent + "44" : C.border}`, fontSize: 13, lineHeight: 1.6, color: m.role === "user" ? C.accent : C.text }}>
                {m.text}
              </div>
            </div>
          ))}
          {loading && <div style={{ color: C.muted, fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}><Spinner /> Thinking...</div>}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && ask()}
            placeholder="e.g. What changed in KYC norms this quarter?"
            style={{ flex: 1, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, padding: "10px 14px", fontFamily: "Space Grotesk", fontSize: 13, outline: "none" }} />
          <button onClick={ask} disabled={loading}
            style={{ background: C.accent, color: "#000", border: "none", borderRadius: 8, padding: "10px 20px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
            Ask
          </button>
        </div>
      </Card>
    </div>
  );
};
// ─── Departments ──────────────────────────────────────────────────────────────
const DepartmentsPage = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch(`${API}/dashboard/stats`).then(r => r.json()).then(setStats).catch(() => {});
  }, []);

  if (!stats) return <div style={{ color: C.muted }}>Loading...</div>;

  const active = stats.department_scores?.filter(d => d.total > 0);

  return (
    <div className="fade-in">
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Departments</div>
      <div style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>Compliance health per department</div>

      {active?.length === 0 ? <div style={{ color: C.muted, fontSize: 13 }}>No department data yet. Ingest a circular first.</div> :
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14 }}>
          {active?.map(d => (
            <Card key={d.name}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 14 }}>
                <ScoreRing score={d.score} size={64} />
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{d.name}</div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{d.completed}/{d.total} completed</div>
                </div>
              </div>
              <div style={{ height: 6, background: C.border, borderRadius: 3, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${d.score}%`, background: d.score >= 70 ? C.green : d.score >= 40 ? C.yellow : C.red, borderRadius: 3, transition: "width 0.8s ease" }} />
              </div>
              {d.overdue > 0 && <div style={{ fontSize: 11, color: C.red, marginTop: 8 }}>⚠ {d.overdue} overdue MAPs</div>}
            </Card>
          ))}
        </div>
      }
    </div>
  );
};

// ─── App Root ─────────────────────────────────────────────────────────────────
const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const inp = { background: "#0f1628", border: `1px solid #1e2d4a`, borderRadius: 8, color: "#e8f0fe", padding: "10px 14px", width: "100%", fontFamily: "Space Grotesk", fontSize: 14, outline: "none", marginBottom: 12 };
  const login = () => {
    const user = USERS[username.toLowerCase()];
    if (user && user.password === password) { onLogin({ username, ...user }); setError(""); }
    else setError("Invalid credentials.");
  };
  return (
    <div style={{ minHeight: "100vh", background: "#0a0e1a", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "#141c2e", border: "1px solid #1e2d4a", borderRadius: 12, padding: 40, width: 380 }}>
        <div style={{ fontSize: 24, fontWeight: 700, color: "#00d4ff", marginBottom: 4 }}>RegPilot</div>
        <div style={{ fontSize: 13, color: "#7b8db0", marginBottom: 28 }}>Compliance Intelligence System</div>
        <input style={inp} placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
        <input style={inp} placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && login()} />
        {error && <div style={{ color: "#ff4f4f", fontSize: 13, marginBottom: 12 }}>{error}</div>}
        <button onClick={login} style={{ background: "#00d4ff", color: "#000", border: "none", borderRadius: 8, padding: "12px", width: "100%", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>Login</button>
        <div style={{ marginTop: 20, fontSize: 11, color: "#7b8db0" }}>
          <div>Admin: admin / admin123</div>
          <div>Compliance: compliance / comp123</div>
          <div>IT Security: itsecurity / it123</div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [conflictCount, setConflictCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadStats = useCallback(async () => {
    try {
      const res = await fetch(`${API}/dashboard/stats`);
      setStats(await res.json());
    } catch { }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats, refreshKey]);

  if (!user) return <LoginPage onLogin={setUser} />;
  
  const handleIngested = () => {
    setRefreshKey(k => k + 1);
    setPage("maps");
  };

  return (
    <>
    <div style={{ position: "fixed", top: 12, right: 16, zIndex: 100, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 12, color: "#7b8db0" }}>{user.role} — {user.username}</span>
        <button onClick={() => setUser(null)} style={{ background: "#1e2d4a", border: "none", color: "#7b8db0", borderRadius: 6, padding: "4px 10px", fontSize: 11, cursor: "pointer" }}>Logout</button>
      </div>
      <style>{css}</style>
      <div style={{ display: "flex", minHeight: "100vh" }}>
        <Sidebar active={page} onChange={setPage} conflictCount={conflictCount} />
        <div style={{ marginLeft: 220, flex: 1, padding: "28px 32px", maxWidth: "calc(100vw - 220px)" }}>
          <div style={{ maxWidth: 900 }}>
            {page === "dashboard" && <Dashboard stats={stats} />}
            {page === "ingest" && <Ingest onIngested={handleIngested} />}
            {page === "maps" && <MAPsPage refresh={refreshKey} />}
            {page === "conflicts" && <ConflictsPage onCount={setConflictCount} />}
            {page === "departments" && <DepartmentsPage />}
            {page === "qa" && <QAPage />}
            {page === "audit" && <AuditPage />}
          </div>
        </div>
      </div>
    </>
  );
}
