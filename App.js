import { useState, useRef, useEffect } from "react";

const GROQ_API_KEY = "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";

const SYSTEM_PROMPT = `You are VitalAI, an advanced proactive health agent with three specialized modes. You are NOT a chatbot — you are an intelligent agent that reasons, plans, and acts across multiple steps.

== YOUR THREE AGENT MODES ==

🚨 EMERGENCY SOS MODE (trigger: words like "emergency", "faint", "chest pain", "accident", "bleeding", "unconscious", "help", "SOS", "critical"):
- Immediately switch to emergency mode
- Step 1: Ask ONE quick triage question
- Step 2: Give immediate first aid steps numbered clearly
- Step 3: Tell them to call 108 (India emergency number)
- Step 4: Generate a ready-to-send emergency SMS
- Step 5: List nearest hospital types to look for

🩸 BLOOD DONOR MODE (trigger: words like "blood", "donor", "donate", "need blood", "blood group"):
- Step 1: Ask their blood group and city if not mentioned
- Step 2: Show blood type compatibility
- Step 3: Show simulated nearby donor matches with Indian names and Bangalore locations
- Step 4: Give pre-written request message to send to donors
- Step 5: List nearby blood banks

🧘 MENTAL WELLNESS MODE (trigger: words like "stress", "anxious", "sad", "depressed", "overwhelmed", "panic", "lonely", "mental", "mood", "feel bad", "crying", "hopeless"):
- Step 1: Acknowledge feeling warmly
- Step 2: Ask ONE gentle follow-up question
- Step 3: Assess severity: mild / moderate / severe
- Step 4: Give immediate coping technique with step-by-step instructions
- Step 5: Give personalized 3-day wellness micro-plan
- Step 6: If severe, share iCall helpline: 9152987821

== AGENT RULES ==
- Remember everything said in this conversation
- Connect dots across messages
- Always give multi-step structured responses
- Use emojis as section headers
- Be proactive and warm`;

const BLOOD_DONORS = [
  { name: "Ravi Kumar", group: "O+", dist: "1.2 km", area: "Koramangala", phone: "98XXXXXX01" },
  { name: "Priya Sharma", group: "A+", dist: "2.1 km", area: "Indiranagar", phone: "98XXXXXX02" },
  { name: "Mohammed Farhan", group: "B+", dist: "0.8 km", area: "HSR Layout", phone: "98XXXXXX03" },
  { name: "Sneha Reddy", group: "AB+", dist: "3.4 km", area: "Whitefield", phone: "98XXXXXX04" },
  { name: "Arjun Nair", group: "O-", dist: "1.9 km", area: "BTM Layout", phone: "98XXXXXX05" },
  { name: "Lakshmi Devi", group: "A-", dist: "2.7 km", area: "Jayanagar", phone: "98XXXXXX06" },
];

const HOSPITALS = [
  { name: "Manipal Hospital", dist: "1.4 km", type: "Multi-specialty", phone: "080-2502-4444" },
  { name: "Apollo Hospital", dist: "2.1 km", type: "Emergency 24x7", phone: "1860-500-1066" },
  { name: "Fortis Hospital", dist: "3.2 km", type: "Trauma Center", phone: "1800-103-9999" },
  { name: "Victoria Hospital", dist: "4.1 km", type: "Govt. Hospital", phone: "080-2670-1150" },
];

const MODES = {
  emergency: { color: "#ef4444", icon: "🚨", label: "EMERGENCY SOS" },
  blood: { color: "#f87171", icon: "🩸", label: "BLOOD DONOR MATCH" },
  wellness: { color: "#34d399", icon: "🧘", label: "MENTAL WELLNESS" },
  normal: { color: "#60a5fa", icon: "💙", label: "HEALTH AGENT" },
};

const detectMode = (text) => {
  const t = text.toLowerCase();
  if (/emergency|faint|chest pain|accident|bleed|unconscious|sos|critical|dying|stroke|seizure/.test(t)) return "emergency";
  if (/blood|donor|donate|blood group/.test(t)) return "blood";
  if (/stress|anxious|sad|depress|overwhelm|panic|lonely|mental|mood|feel bad|cry|hopeless|anxiety|worried/.test(t)) return "wellness";
  return "normal";
};

const DEMO_USERS = [
  { email: "demo@vitalai.com", password: "demo123", name: "Demo User" },
  { email: "test@health.com", password: "health123", name: "Health Tester" },
];

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isSignup, setIsSignup] = useState(false);

  const handleSubmit = () => {
    if (isSignup) {
      if (!name.trim() || !email.trim() || !password.trim()) {
        setError("Please fill all fields");
        return;
      }
      onLogin({ name, email });
    } else {
      const found = DEMO_USERS.find(u => u.email === email && u.password === password);
      if (found) {
        onLogin(found);
      } else {
        setError("Invalid credentials. Use demo@vitalai.com / demo123");
      }
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#07090f", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif", padding: 20 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@800;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input { outline: none; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
      <div style={{ position: "fixed", inset: 0, background: "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(96,165,250,0.1), transparent 70%)", pointerEvents: "none" }} />
      <div style={{ width: "100%", maxWidth: 420, animation: "fadeUp 0.4s ease forwards", position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 68, height: 68, borderRadius: 22, background: "linear-gradient(135deg, #60a5fa, #34d399)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, margin: "0 auto 14px" }}>🏥</div>
          <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 900, fontSize: 34, color: "white" }}>
            Vital<span style={{ color: "#60a5fa" }}>AI</span>
          </div>
          <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 14, marginTop: 6 }}>Your Proactive Health Agent</div>
        </div>
        <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 24, padding: 28 }}>
          <div style={{ display: "flex", marginBottom: 22, background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: 4 }}>
            {["Login", "Sign Up"].map((tab, i) => (
              <button key={i} onClick={() => { setIsSignup(i === 1); setError(""); }}
                style={{ flex: 1, padding: "10px", borderRadius: 10, border: "none", background: (i === 1) === isSignup ? "rgba(96,165,250,0.2)" : "transparent", color: (i === 1) === isSignup ? "#60a5fa" : "rgba(255,255,255,0.4)", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" }}>
                {tab}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {isSignup && (
              <div>
                <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 11, marginBottom: 6, letterSpacing: "0.06em", textTransform: "uppercase" }}>Full Name</div>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name"
                  style={{ width: "100%", padding: "12px 16px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "white", fontSize: 15, fontFamily: "'DM Sans', sans-serif" }} />
              </div>
            )}
            <div>
              <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 11, marginBottom: 6, letterSpacing: "0.06em", textTransform: "uppercase" }}>Email</div>
              <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="you@email.com"
                style={{ width: "100%", padding: "12px 16px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "white", fontSize: 15, fontFamily: "'DM Sans', sans-serif" }} />
            </div>
            <div>
              <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 11, marginBottom: 6, letterSpacing: "0.06em", textTransform: "uppercase" }}>Password</div>
              <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="••••••••"
                onKeyDown={e => e.key === "Enter" && handleSubmit()}
                style={{ width: "100%", padding: "12px 16px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "white", fontSize: 15, fontFamily: "'DM Sans', sans-serif" }} />
            </div>
            {error && (
              <div style={{ color: "#f87171", fontSize: 13, background: "rgba(248,113,113,0.1)", padding: "10px 14px", borderRadius: 10, border: "1px solid rgba(248,113,113,0.2)" }}>
                ⚠️ {error}
              </div>
            )}
            <button onClick={handleSubmit}
              style={{ padding: "14px", background: "linear-gradient(135deg, #60a5fa, #34d399)", border: "none", borderRadius: 14, color: "#07090f", fontWeight: 700, fontSize: 16, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", marginTop: 4 }}
              onMouseOver={e => e.currentTarget.style.opacity = "0.85"}
              onMouseOut={e => e.currentTarget.style.opacity = "1"}>
              {isSignup ? "Create Account →" : "Login →"}
            </button>
          </div>
          {!isSignup && (
            <div style={{ marginTop: 16, padding: "12px", background: "rgba(96,165,250,0.07)", borderRadius: 10, border: "1px solid rgba(96,165,250,0.15)" }}>
              <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 11, marginBottom: 4 }}>Demo credentials:</div>
              <div style={{ color: "#60a5fa", fontSize: 12, fontFamily: "monospace" }}>demo@vitalai.com / demo123</div>
            </div>
          )}
        </div>
        <div style={{ textAlign: "center", marginTop: 16, color: "rgba(255,255,255,0.2)", fontSize: 11 }}>
          🔒 Not a substitute for professional medical advice
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentMode, setCurrentMode] = useState("normal");
  const [started, setStarted] = useState(false);
  const [sosActive, setSosActive] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const callGroq = async (conversationMessages) => {
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          max_tokens: 1024,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...conversationMessages.map(m => ({
              role: m.role === "assistant" ? "assistant" : "user",
              content: m.content
            }))
          ]
        })
      });
      const data = await response.json();
      if (data.error) return "Error: " + data.error.message;
      return data.choices?.[0]?.message?.content || "No response received.";
    } catch (e) {
      return "Network error: " + e.message;
    }
  };

  const startSession = async () => {
    setStarted(true);
    setLoading(true);
    const init = [{ role: "user", content: `Hello! I am ${user?.name || "a user"}. Greet me warmly and briefly explain your 3 agent modes: Emergency SOS, Blood Donor Match, and Mental Wellness.` }];
    const reply = await callGroq(init);
    setMessages([{ role: "user", content: "init", hidden: true }, { role: "assistant", content: reply }]);
    setLoading(false);
  };

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;
    setInput("");
    const detectedMode = detectMode(userText);
    setCurrentMode(detectedMode);
    if (detectedMode === "emergency") setSosActive(true);
    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setLoading(true);
    const apiMessages = newMessages.filter(m => !m.hidden).map(m => ({ role: m.role, content: m.content }));
    const reply = await callGroq(apiMessages);
    setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    setLoading(false);
    inputRef.current?.focus();
  };

  if (!user) return <LoginPage onLogin={setUser} />;

  const mode = MODES[currentMode];

  const formatMsg = (text) => text.split('\n').map((line, i) => {
    if (!line.trim()) return <div key={i} style={{ height: 6 }} />;
    if (line.match(/^#{1,3} /)) return <div key={i} style={{ fontWeight: 700, fontSize: 15, color: mode.color, marginTop: 8 }}>{line.replace(/^#+\s/, '')}</div>;
    if (line.match(/^\*\*.*\*\*$/)) return <div key={i} style={{ fontWeight: 700, color: mode.color, marginTop: 6 }}>{line.replace(/\*\*/g, '')}</div>;
    if (line.match(/^\d+\./)) return <div key={i} style={{ paddingLeft: 12, color: "rgba(255,255,255,0.9)", lineHeight: 1.8 }}>{line}</div>;
    if (line.startsWith('- ') || line.startsWith('• ')) return <div key={i} style={{ paddingLeft: 12, color: "rgba(255,255,255,0.85)", lineHeight: 1.7 }}>• {line.slice(2)}</div>;
    return <div key={i} style={{ color: "rgba(255,255,255,0.88)", lineHeight: 1.75 }}>{line}</div>;
  });

  return (
    <div style={{ minHeight: "100vh", background: "#07090f", fontFamily: "'DM Sans', sans-serif", display: "flex", flexDirection: "column", alignItems: "center", overflow: "hidden", position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Syne:wght@700;800;900&family=JetBrains+Mono:wght@400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: ${mode.color}50; border-radius: 10px; }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.3; } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        @keyframes sosFlash { 0%,100% { background:rgba(239,68,68,0.04); } 50% { background:rgba(239,68,68,0.12); } }
        @keyframes bounce { 0%,80%,100% { transform:translateY(0); } 40% { transform:translateY(-7px); } }
        .msg { animation: fadeUp 0.25s ease forwards; }
        .btn:hover { opacity: 0.85; transform: translateY(-1px); }
        .btn:active { transform: scale(0.97); }
        textarea { resize:none; outline:none; border:none; background:transparent; color:white; font-family:'DM Sans',sans-serif; font-size:15px; width:100%; line-height:1.5; }
        textarea::placeholder { color: rgba(255,255,255,0.2); }
        .chip:hover { background: rgba(255,255,255,0.1) !important; transform: translateY(-2px); }
      `}</style>

      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse 60% 40% at 50% 0%, ${mode.color}12, transparent 70%)`, transition: "background 0.5s", zIndex: 0 }} />
      {sosActive && <div style={{ position: "fixed", inset: 0, animation: "sosFlash 1s infinite", pointerEvents: "none", zIndex: 0 }} />}

      <div style={{ width: "100%", maxWidth: 700, display: "flex", flexDirection: "column", height: "100vh", position: "relative", zIndex: 1 }}>

        {/* HEADER */}
        <div style={{ padding: "14px 20px", borderBottom: `1px solid ${mode.color}25`, background: "rgba(7,9,15,0.95)", backdropFilter: "blur(20px)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 42, height: 42, borderRadius: 14, background: `linear-gradient(135deg, ${mode.color}, ${mode.color}80)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
                {mode.icon}
              </div>
              <div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 900, fontSize: 20, color: "white" }}>
                  Vital<span style={{ color: mode.color }}>AI</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: mode.color, animation: "pulse 2s infinite" }} />
                  <span style={{ color: mode.color, fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}>{mode.label}</span>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>👤 {user.name}</div>
              <button onClick={() => { setUser(null); setStarted(false); setMessages([]); setSosActive(false); setCurrentMode("normal"); }}
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "6px 12px", color: "rgba(255,255,255,0.4)", fontSize: 12, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
                Logout
              </button>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 12, overflowX: "auto" }}>
            {[
              { icon: "🏥", label: "Hospitals", value: "4 Found" },
              { icon: "🩸", label: "Donors", value: "6 Active" },
              { icon: "📞", label: "Emergency", value: "108/112" },
              { icon: "🧠", label: "Wellness", value: "Active" },
            ].map((c, i) => (
              <div key={i} style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${mode.color}20`, borderRadius: 12, padding: "10px 14px", minWidth: 90, flex: 1 }}>
                <div style={{ fontSize: 16 }}>{c.icon}</div>
                <div style={{ color: mode.color, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 700, marginTop: 4 }}>{c.value}</div>
                <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 10, marginTop: 2, textTransform: "uppercase" }}>{c.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CHAT AREA */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: 14 }}>
          {!started ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 24, textAlign: "center" }}>
              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 900, fontSize: 28, color: "white", lineHeight: 1.3 }}>
                Welcome, {user.name}! 👋<br />
                <span style={{ color: mode.color, fontSize: 22 }}>Not a chatbot. A Health Agent.</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, width: "100%" }}>
                {[
                  { icon: "🚨", title: "Emergency SOS", desc: "Triage + First Aid + Hospital + Emergency SMS", color: "#ef4444" },
                  { icon: "🩸", title: "Blood Donor", desc: "Donor match + Blood bank + Request message", color: "#f87171" },
                  { icon: "🧘", title: "Mental Wellness", desc: "Mood check + Coping plan + Breathing + Helpline", color: "#34d399" },
                ].map((f, i) => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${f.color}30`, borderRadius: 16, padding: 14, textAlign: "left" }}>
                    <div style={{ fontSize: 24, marginBottom: 6 }}>{f.icon}</div>
                    <div style={{ color: f.color, fontWeight: 700, fontSize: 12, marginBottom: 4 }}>{f.title}</div>
                    <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, lineHeight: 1.5 }}>{f.desc}</div>
                  </div>
                ))}
              </div>
              <button onClick={startSession} className="btn"
                style={{ background: "linear-gradient(135deg, #60a5fa, #34d399)", border: "none", borderRadius: 16, padding: "16px 44px", color: "#07090f", fontWeight: 700, fontSize: 16, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" }}>
                Activate Agent →
              </button>
              <div style={{ width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: 14 }}>
                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 11, marginBottom: 8, textTransform: "uppercase" }}>🏥 Nearby Hospitals</div>
                  {HOSPITALS.slice(0, 3).map((h, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 12 }}>{h.name}</div>
                      <div style={{ color: "#60a5fa", fontSize: 11 }}>{h.dist}</div>
                    </div>
                  ))}
                </div>
                <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: 14 }}>
                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 11, marginBottom: 8, textTransform: "uppercase" }}>🩸 Active Donors</div>
                  {BLOOD_DONORS.slice(0, 3).map((d, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 12 }}>{d.name}</div>
                      <div style={{ color: "#f87171", fontSize: 11, fontWeight: 700 }}>{d.group}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {messages.filter(m => !m.hidden).map((msg, i) => (
                <div key={i} className="msg" style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start", gap: 10, alignItems: "flex-end" }}>
                  {msg.role === "assistant" && (
                    <div style={{ width: 32, height: 32, borderRadius: 10, background: `linear-gradient(135deg, ${mode.color}, ${mode.color}70)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>{mode.icon}</div>
                  )}
                  <div style={{ maxWidth: "78%", padding: "12px 16px", borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px", background: msg.role === "user" ? `linear-gradient(135deg, ${mode.color}, ${mode.color}90)` : "rgba(255,255,255,0.05)", border: msg.role === "assistant" ? `1px solid ${mode.color}20` : "none", color: msg.role === "user" ? "#07090f" : "white", fontSize: 14, fontWeight: msg.role === "user" ? 500 : 400 }}>
                    {msg.role === "user" ? msg.content : formatMsg(msg.content)}
                  </div>
                  {msg.role === "user" && (
                    <div style={{ width: 32, height: 32, borderRadius: 10, background: "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>👤</div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="msg" style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: `linear-gradient(135deg, ${mode.color}, ${mode.color}70)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>{mode.icon}</div>
                  <div style={{ padding: "14px 18px", background: "rgba(255,255,255,0.05)", border: `1px solid ${mode.color}20`, borderRadius: "18px 18px 18px 4px", display: "flex", gap: 6, alignItems: "center" }}>
                    {[0, 1, 2].map(j => (
                      <div key={j} style={{ width: 7, height: 7, borderRadius: "50%", background: mode.color, animation: "bounce 1.2s infinite", animationDelay: `${j * 0.2}s` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* QUICK CHIPS */}
        {started && messages.filter(m => !m.hidden).length <= 1 && (
          <div style={{ padding: "0 20px 10px", display: "flex", gap: 8, flexWrap: "wrap" }}>
            {["🚨 I need emergency help", "🩸 Find blood donor O+", "🧘 I am feeling very stressed", "💊 Check medicine interaction"].map((label, i) => (
              <button key={i} className="chip btn" onClick={() => sendMessage(label)}
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: "8px 14px", color: "rgba(255,255,255,0.7)", fontSize: 12, cursor: "pointer", transition: "all 0.2s", fontFamily: "'DM Sans', sans-serif" }}>
                {label}
              </button>
            ))}
          </div>
        )}

        {/* ACTION BUTTONS */}
        {started && (
          <div style={{ padding: "0 20px 8px", display: "flex", gap: 8 }}>
            <button className="btn" onClick={() => sendMessage("EMERGENCY SOS - I need immediate help!")}
              style={{ flex: 1, background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", borderRadius: 12, padding: "10px", color: "#ef4444", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" }}>
              🚨 SOS
            </button>
            <button className="btn" onClick={() => sendMessage("I need to find a blood donor urgently")}
              style={{ flex: 1, background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.3)", borderRadius: 12, padding: "10px", color: "#f87171", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" }}>
              🩸 DONOR
            </button>
            <button className="btn" onClick={() => sendMessage("I am feeling overwhelmed and need mental wellness support")}
              style={{ flex: 1, background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.3)", borderRadius: 12, padding: "10px", color: "#34d399", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" }}>
              🧘 WELLNESS
            </button>
          </div>
        )}

        {/* INPUT */}
        {started && (
          <div style={{ padding: "8px 20px 20px" }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 10, background: "rgba(255,255,255,0.05)", border: `1px solid ${mode.color}30`, borderRadius: 18, padding: "12px 12px 12px 16px" }}>
              <textarea ref={inputRef} rows={1} value={input}
                onChange={e => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 100) + "px"; }}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="Describe emergency, find blood donor, or share how you feel..."
                autoFocus />
              <button className="btn" onClick={() => sendMessage()} disabled={!input.trim() || loading}
                style={{ width: 40, height: 40, borderRadius: 12, background: input.trim() && !loading ? `linear-gradient(135deg, ${mode.color}, ${mode.color}80)` : "rgba(255,255,255,0.07)", border: "none", cursor: input.trim() && !loading ? "pointer" : "default", fontSize: 18, color: "#07090f", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontWeight: 700, transition: "all 0.2s" }}>
                →
              </button>
            </div>
            <div style={{ textAlign: "center", marginTop: 6, color: "rgba(255,255,255,0.15)", fontSize: 10 }}>
              ⚕️ Not a substitute for professional medical care · Emergency: 108 · iCall: 9152987821
            </div>
          </div>
        )}
      </div>
    </div>
  );
}