import { useState, useEffect } from "react";

const STORAGE_KEY = "centro_deportivo_asistencia";

const MEMBERS = [
  { id: 1, name: "Ana García", plan: "Mensual" },
  { id: 2, name: "Carlos López", plan: "Trimestral" },
  { id: 3, name: "María Rodríguez", plan: "Mensual" },
  { id: 4, name: "Juan Martínez", plan: "Anual" },
  { id: 5, name: "Sofía Torres", plan: "Mensual" },
  { id: 6, name: "Diego Hernández", plan: "Trimestral" },
  { id: 7, name: "Valentina Cruz", plan: "Mensual" },
  { id: 8, name: "Luis Sánchez", plan: "Anual" },
];

function getToday() {
  return new Date().toLocaleDateString("es-AR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

function getNow() {
  return new Date().toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export default function App() {
  const [records, setRecords] = useState(loadRecords);
  const [view, setView] = useState("checkin"); // checkin | history
  const [search, setSearch] = useState("");
  const [flash, setFlash] = useState(null); // { name, action }
  const [now, setNow] = useState(getNow());

  useEffect(() => {
    const interval = setInterval(() => setNow(getNow()), 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    saveRecords(records);
  }, [records]);

  const today = getToday();
  const todayRecords = records[today] || {};

  function handleAction(member) {
    const existing = todayRecords[member.id];
    let updated;

    if (!existing) {
      // Primera acción: marcar entrada
      updated = { ...todayRecords, [member.id]: { entrada: getNow(), salida: null } };
      setFlash({ name: member.name, action: "entrada" });
    } else if (!existing.salida) {
      // Segunda acción: marcar salida
      updated = {
        ...todayRecords,
        [member.id]: { ...existing, salida: getNow() },
      };
      setFlash({ name: member.name, action: "salida" });
    } else {
      // Ya tiene entrada y salida — resetear para nueva entrada
      updated = { ...todayRecords, [member.id]: { entrada: getNow(), salida: null } };
      setFlash({ name: member.name, action: "entrada" });
    }

    setRecords({ ...records, [today]: updated });
    setTimeout(() => setFlash(null), 2500);
  }

  const filtered = MEMBERS.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  const todayCount = Object.keys(todayRecords).length;
  const insideCount = Object.values(todayRecords).filter((r) => !r.salida).length;

  // History dates sorted
  const allDates = Object.keys(records).sort((a, b) => {
    const [da, ma, ya] = a.split("/").map(Number);
    const [db, mb, yb] = b.split("/").map(Number);
    return new Date(yb, mb - 1, db) - new Date(ya, ma - 1, da);
  });

  function getMemberName(id) {
    return MEMBERS.find((m) => m.id === Number(id))?.name || `ID ${id}`;
  }

  return (
    <div style={styles.root}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.logo}>⚡</div>
          <div>
            <div style={styles.headerTitle}>FitTrack</div>
            <div style={styles.headerSub}>Centro Deportivo</div>
          </div>
        </div>
        <div style={styles.headerRight}>
          <div style={styles.clock}>{now}</div>
          <div style={styles.dateStr}>{today}</div>
        </div>
      </div>

      {/* Stats */}
      <div style={styles.stats}>
        <div style={styles.statCard}>
          <div style={styles.statNum}>{todayCount}</div>
          <div style={styles.statLabel}>Visitaron hoy</div>
        </div>
        <div style={{ ...styles.statCard, ...styles.statCardAccent }}>
          <div style={styles.statNum}>{insideCount}</div>
          <div style={styles.statLabel}>Dentro ahora</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNum}>{MEMBERS.length}</div>
          <div style={styles.statLabel}>Total socios</div>
        </div>
      </div>

      {/* Flash notification */}
      {flash && (
        <div style={{
          ...styles.flash,
          background: flash.action === "entrada" ? "#22c55e" : "#f97316",
        }}>
          {flash.action === "entrada" ? "✅" : "👋"}{" "}
          <strong>{flash.name}</strong> marcó su {flash.action}
        </div>
      )}

      {/* Nav */}
      <div style={styles.nav}>
        <button
          style={{ ...styles.navBtn, ...(view === "checkin" ? styles.navBtnActive : {}) }}
          onClick={() => setView("checkin")}
        >
          📋 Registro
        </button>
        <button
          style={{ ...styles.navBtn, ...(view === "history" ? styles.navBtnActive : {}) }}
          onClick={() => setView("history")}
        >
          📅 Historial
        </button>
      </div>

      {/* CHECK-IN VIEW */}
      {view === "checkin" && (
        <div style={styles.content}>
          <input
            style={styles.search}
            placeholder="🔍  Buscar socio..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div style={styles.memberList}>
            {filtered.map((member) => {
              const rec = todayRecords[member.id];
              const inside = rec && !rec.salida;
              const done = rec && rec.salida;

              return (
                <div key={member.id} style={styles.memberCard}>
                  <div style={styles.memberInfo}>
                    <div style={styles.avatar}>
                      {member.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                    </div>
                    <div>
                      <div style={styles.memberName}>{member.name}</div>
                      <div style={styles.memberPlan}>{member.plan}</div>
                      {rec && (
                        <div style={styles.memberTimes}>
                          {rec.entrada && <span>🟢 {rec.entrada}</span>}
                          {rec.salida && <span style={{ marginLeft: 8 }}>🔴 {rec.salida}</span>}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    style={{
                      ...styles.actionBtn,
                      ...(inside ? styles.btnSalida : styles.btnEntrada),
                    }}
                    onClick={() => handleAction(member)}
                  >
                    {!rec ? "Entrada" : inside ? "Salida" : "Nueva entrada"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* HISTORY VIEW */}
      {view === "history" && (
        <div style={styles.content}>
          {allDates.length === 0 ? (
            <div style={styles.empty}>No hay registros todavía.</div>
          ) : (
            allDates.map((date) => {
              const dayRecs = records[date];
              const count = Object.keys(dayRecs).length;
              return (
                <div key={date} style={styles.historyDay}>
                  <div style={styles.historyDayHeader}>
                    <span style={styles.historyDate}>📅 {date}</span>
                    <span style={styles.historyCount}>{count} persona{count !== 1 ? "s" : ""}</span>
                  </div>
                  {Object.entries(dayRecs).map(([memberId, rec]) => (
                    <div key={memberId} style={styles.historyRow}>
                      <span style={styles.historyName}>{getMemberName(memberId)}</span>
                      <span style={styles.historyTimes}>
                        🟢 {rec.entrada}
                        {rec.salida ? ` → 🔴 ${rec.salida}` : " · en curso"}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "#0f0f13",
    color: "#f0f0f0",
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    maxWidth: 520,
    margin: "0 auto",
    paddingBottom: 40,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 20px 12px",
    borderBottom: "1px solid #1e1e2a",
  },
  headerLeft: { display: "flex", alignItems: "center", gap: 12 },
  logo: { fontSize: 28 },
  headerTitle: { fontSize: 20, fontWeight: 800, color: "#e8ff47", letterSpacing: "-0.5px" },
  headerSub: { fontSize: 11, color: "#666", textTransform: "uppercase", letterSpacing: 1 },
  headerRight: { textAlign: "right" },
  clock: { fontSize: 22, fontWeight: 700, color: "#fff", fontVariantNumeric: "tabular-nums" },
  dateStr: { fontSize: 11, color: "#555" },
  stats: {
    display: "flex",
    gap: 10,
    padding: "16px 20px",
  },
  statCard: {
    flex: 1,
    background: "#1a1a24",
    borderRadius: 12,
    padding: "12px 10px",
    textAlign: "center",
    border: "1px solid #2a2a38",
  },
  statCardAccent: {
    background: "#1c2a1a",
    border: "1px solid #2a4a2a",
  },
  statNum: { fontSize: 26, fontWeight: 800, color: "#e8ff47" },
  statLabel: { fontSize: 11, color: "#666", marginTop: 2 },
  flash: {
    margin: "0 20px 12px",
    padding: "10px 16px",
    borderRadius: 10,
    fontSize: 14,
    color: "#fff",
    fontWeight: 500,
    animation: "fadeIn 0.3s ease",
  },
  nav: {
    display: "flex",
    gap: 8,
    padding: "0 20px 16px",
  },
  navBtn: {
    flex: 1,
    padding: "10px",
    borderRadius: 10,
    border: "1px solid #2a2a38",
    background: "#1a1a24",
    color: "#888",
    fontSize: 14,
    cursor: "pointer",
    fontWeight: 500,
  },
  navBtnActive: {
    background: "#e8ff47",
    color: "#0f0f13",
    border: "1px solid #e8ff47",
  },
  content: { padding: "0 20px" },
  search: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 12,
    border: "1px solid #2a2a38",
    background: "#1a1a24",
    color: "#f0f0f0",
    fontSize: 15,
    marginBottom: 14,
    boxSizing: "border-box",
    outline: "none",
  },
  memberList: { display: "flex", flexDirection: "column", gap: 10 },
  memberCard: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "#1a1a24",
    border: "1px solid #2a2a38",
    borderRadius: 14,
    padding: "12px 14px",
    gap: 12,
  },
  memberInfo: { display: "flex", alignItems: "center", gap: 12, flex: 1, minWidth: 0 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 10,
    background: "#e8ff4720",
    color: "#e8ff47",
    fontSize: 14,
    fontWeight: 800,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  memberName: { fontSize: 15, fontWeight: 600, color: "#f0f0f0" },
  memberPlan: { fontSize: 11, color: "#555", marginTop: 1 },
  memberTimes: { fontSize: 12, color: "#888", marginTop: 4 },
  actionBtn: {
    padding: "8px 14px",
    borderRadius: 9,
    border: "none",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
    whiteSpace: "nowrap",
    flexShrink: 0,
  },
  btnEntrada: { background: "#e8ff47", color: "#0f0f13" },
  btnSalida: { background: "#f97316", color: "#fff" },
  historyDay: {
    marginBottom: 18,
    background: "#1a1a24",
    border: "1px solid #2a2a38",
    borderRadius: 14,
    overflow: "hidden",
  },
  historyDayHeader: {
    display: "flex",
    justifyContent: "space-between",
    padding: "10px 14px",
    background: "#1e1e2e",
    borderBottom: "1px solid #2a2a38",
  },
  historyDate: { fontSize: 13, fontWeight: 700, color: "#e8ff47" },
  historyCount: { fontSize: 12, color: "#666" },
  historyRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "9px 14px",
    borderBottom: "1px solid #1e1e28",
    flexWrap: "wrap",
    gap: 6,
  },
  historyName: { fontSize: 13, fontWeight: 500, color: "#ddd" },
  historyTimes: { fontSize: 12, color: "#888" },
  empty: { textAlign: "center", color: "#555", padding: 40, fontSize: 14 },
};
