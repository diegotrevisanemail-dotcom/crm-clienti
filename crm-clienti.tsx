import { useState, useRef, useCallback } from "react";

// ─── Palette & token system ───────────────────────────────────────────────────
// #0F172A  slate-950  sfondo principale
// #1E293B  slate-800  card / sidebar
// #334155  slate-600  bordi e divisori
// #0EA5E9  sky-500    accento primario teal-blue
// #F8FAFC  slate-50   testo principale
// #94A3B8  slate-400  testo secondario

const INITIAL_CLIENTI = [
  {
    id: 1,
    nome: "Mario Rossi",
    azienda: "Rossi Srl",
    email: "mario.rossi@rossi.it",
    telefono: "02 1234567",
    citta: "Milano",
    settore: "Edilizia",
    stato: "Attivo",
    note: "Cliente dal 2019. Preferisce contatti via email.",
    offerte: [],
  },
  {
    id: 2,
    nome: "Lucia Bianchi",
    azienda: "Bianchi & Partners",
    email: "l.bianchi@bianchipartners.com",
    telefono: "06 9876543",
    citta: "Roma",
    settore: "Consulenza",
    stato: "Prospect",
    note: "Incontro previsto a luglio.",
    offerte: [],
  },
  {
    id: 3,
    nome: "Giovanni Ferretti",
    azienda: "Ferretti Industries",
    email: "g.ferretti@ferretti.eu",
    telefono: "011 5554321",
    citta: "Torino",
    settore: "Manifatturiero",
    stato: "Inattivo",
    note: "",
    offerte: [],
  },
];

const SETTORI = ["Edilizia", "Consulenza", "Manifatturiero", "IT", "Retail", "Sanità", "Altro"];
const STATI = ["Attivo", "Prospect", "Inattivo"];

function Badge({ stato }) {
  const map = {
    Attivo: { bg: "#0EA5E920", color: "#38BDF8", dot: "#0EA5E9" },
    Prospect: { bg: "#F59E0B20", color: "#FCD34D", dot: "#F59E0B" },
    Inattivo: { bg: "#64748B20", color: "#94A3B8", dot: "#64748B" },
  };
  const s = map[stato] || map.Inattivo;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      background: s.bg, color: s.color,
      padding: "2px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot }} />
      {stato}
    </span>
  );
}

function Modal({ children, onClose }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "#00000090", zIndex: 100,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#1E293B", borderRadius: 14, padding: 28, width: "100%",
        maxWidth: 560, maxHeight: "90vh", overflowY: "auto",
        border: "1px solid #334155", boxShadow: "0 24px 64px #00000080",
      }}>
        {children}
      </div>
    </div>
  );
}

function InputField({ label, value, onChange, type = "text", options, textarea }) {
  const base = {
    width: "100%", background: "#0F172A", border: "1px solid #334155",
    borderRadius: 8, padding: "9px 12px", color: "#F8FAFC", fontSize: 14,
    outline: "none", boxSizing: "border-box",
  };
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", color: "#94A3B8", fontSize: 12, fontWeight: 600, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</label>
      {options ? (
        <select value={value} onChange={e => onChange(e.target.value)} style={base}>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : textarea ? (
        <textarea value={value} onChange={e => onChange(e.target.value)} rows={3} style={{ ...base, resize: "vertical" }} />
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)} style={base} />
      )}
    </div>
  );
}

function ClienteForm({ cliente, onSave, onCancel }) {
  const empty = { nome: "", azienda: "", email: "", telefono: "", citta: "", settore: "IT", stato: "Prospect", note: "" };
  const [form, setForm] = useState(cliente ? { ...cliente } : empty);
  const set = k => v => setForm(f => ({ ...f, [k]: v }));

  return (
    <>
      <h2 style={{ color: "#F8FAFC", fontSize: 18, fontWeight: 700, marginBottom: 20 }}>
        {cliente ? "✏️ Modifica cliente" : "➕ Nuovo cliente"}
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <InputField label="Nome" value={form.nome} onChange={set("nome")} />
        <InputField label="Azienda" value={form.azienda} onChange={set("azienda")} />
        <InputField label="Email" value={form.email} onChange={set("email")} type="email" />
        <InputField label="Telefono" value={form.telefono} onChange={set("telefono")} />
        <InputField label="Città" value={form.citta} onChange={set("citta")} />
        <InputField label="Settore" value={form.settore} onChange={set("settore")} options={SETTORI} />
        <InputField label="Stato" value={form.stato} onChange={set("stato")} options={STATI} />
      </div>
      <InputField label="Note" value={form.note} onChange={set("note")} textarea />
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
        <button onClick={onCancel} style={{ padding: "9px 20px", borderRadius: 8, border: "1px solid #334155", background: "transparent", color: "#94A3B8", cursor: "pointer", fontSize: 14 }}>Annulla</button>
        <button onClick={() => onSave(form)} style={{ padding: "9px 20px", borderRadius: 8, border: "none", background: "#0EA5E9", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 600 }}>Salva</button>
      </div>
    </>
  );
}

function UploadZone({ onUpload }) {
  const ref = useRef();
  const [drag, setDrag] = useState(false);

  const handle = files => {
    Array.from(files).forEach(file => {
      if (file.type !== "application/pdf") return;
      const reader = new FileReader();
      reader.onload = e => onUpload({ name: file.name, data: e.target.result, size: file.size, date: new Date().toLocaleDateString("it-IT") });
      reader.readAsDataURL(file);
    });
  };

  return (
    <div
      onClick={() => ref.current.click()}
      onDragOver={e => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={e => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files); }}
      style={{
        border: `2px dashed ${drag ? "#0EA5E9" : "#334155"}`,
        borderRadius: 10, padding: "20px 16px", textAlign: "center",
        cursor: "pointer", background: drag ? "#0EA5E908" : "transparent",
        transition: "all .2s",
      }}>
      <input ref={ref} type="file" accept="application/pdf" multiple style={{ display: "none" }} onChange={e => handle(e.target.files)} />
      <div style={{ fontSize: 28, marginBottom: 6 }}>📄</div>
      <div style={{ color: "#94A3B8", fontSize: 13 }}>Trascina qui i PDF oppure <span style={{ color: "#0EA5E9" }}>clicca per selezionare</span></div>
    </div>
  );
}

function PdfList({ offerte, onDelete, onView }) {
  if (!offerte.length) return <div style={{ color: "#475569", fontSize: 13, textAlign: "center", padding: "12px 0" }}>Nessuna offerta caricata</div>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {offerte.map((o, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, background: "#0F172A", borderRadius: 8, padding: "10px 12px", border: "1px solid #1E3A5F" }}>
          <span style={{ fontSize: 20 }}>📑</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: "#F8FAFC", fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{o.name}</div>
            <div style={{ color: "#64748B", fontSize: 11 }}>{o.date} · {(o.size / 1024).toFixed(1)} KB</div>
          </div>
          <button onClick={() => onView(o)} style={{ background: "#0EA5E920", border: "none", color: "#38BDF8", cursor: "pointer", borderRadius: 6, padding: "4px 10px", fontSize: 12 }}>Apri</button>
          <button onClick={() => onDelete(i)} style={{ background: "#EF444420", border: "none", color: "#F87171", cursor: "pointer", borderRadius: 6, padding: "4px 10px", fontSize: 12 }}>✕</button>
        </div>
      ))}
    </div>
  );
}

function DetailPanel({ cliente, onClose, onEdit, onUpdateOfferte }) {
  const [viewingPdf, setViewingPdf] = useState(null);

  const addOfferta = pdf => onUpdateOfferte(cliente.id, [...cliente.offerte, pdf]);
  const delOfferta = i => onUpdateOfferte(cliente.id, cliente.offerte.filter((_, idx) => idx !== i));

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", justifyContent: "flex-end", background: "#00000060" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        width: "min(480px, 100vw)", height: "100%", background: "#1E293B",
        borderLeft: "1px solid #334155", overflowY: "auto", padding: 28,
        boxShadow: "-8px 0 40px #00000060",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <div>
            <div style={{ color: "#94A3B8", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>{cliente.settore}</div>
            <h2 style={{ color: "#F8FAFC", fontSize: 22, fontWeight: 700, margin: 0 }}>{cliente.nome}</h2>
            <div style={{ color: "#38BDF8", fontSize: 14, marginTop: 2 }}>{cliente.azienda}</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={onEdit} style={{ background: "#0EA5E920", border: "none", color: "#38BDF8", cursor: "pointer", borderRadius: 8, padding: "7px 14px", fontSize: 13 }}>✏️ Modifica</button>
            <button onClick={onClose} style={{ background: "#33415520", border: "none", color: "#94A3B8", cursor: "pointer", borderRadius: 8, padding: "7px 12px", fontSize: 16 }}>✕</button>
          </div>
        </div>

        <div style={{ marginBottom: 6 }}><Badge stato={cliente.stato} /></div>

        <div style={{ background: "#0F172A", borderRadius: 10, padding: 16, marginTop: 20, marginBottom: 20, display: "flex", flexDirection: "column", gap: 10 }}>
          {[["📧", "Email", cliente.email], ["📞", "Telefono", cliente.telefono], ["📍", "Città", cliente.citta]].map(([ic, label, val]) => val && (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 16 }}>{ic}</span>
              <span style={{ color: "#64748B", fontSize: 12, width: 60 }}>{label}</span>
              <span style={{ color: "#CBD5E1", fontSize: 13 }}>{val}</span>
            </div>
          ))}
        </div>

        {cliente.note && (
          <div style={{ background: "#0F172A", borderRadius: 10, padding: 14, marginBottom: 20 }}>
            <div style={{ color: "#64748B", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Note</div>
            <div style={{ color: "#94A3B8", fontSize: 13, lineHeight: 1.6 }}>{cliente.note}</div>
          </div>
        )}

        <div style={{ color: "#64748B", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
          Offerte ({cliente.offerte.length})
        </div>
        <UploadZone onUpload={addOfferta} />
        <div style={{ marginTop: 12 }}>
          <PdfList offerte={cliente.offerte} onDelete={delOfferta} onView={setViewingPdf} />
        </div>
      </div>

      {viewingPdf && (
        <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "#000000CC", display: "flex", flexDirection: "column" }} onClick={() => setViewingPdf(null)}>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 20px", background: "#1E293B", borderBottom: "1px solid #334155" }} onClick={e => e.stopPropagation()}>
            <span style={{ color: "#F8FAFC", fontSize: 14, fontWeight: 600 }}>{viewingPdf.name}</span>
            <button onClick={() => setViewingPdf(null)} style={{ background: "none", border: "none", color: "#94A3B8", cursor: "pointer", fontSize: 20 }}>✕</button>
          </div>
          <iframe onClick={e => e.stopPropagation()} src={viewingPdf.data} style={{ flex: 1, border: "none" }} title={viewingPdf.name} />
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [clienti, setClienti] = useState(INITIAL_CLIENTI);
  const [search, setSearch] = useState("");
  const [filterStato, setFilterStato] = useState("Tutti");
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [nextId, setNextId] = useState(10);

  const filtered = clienti.filter(c => {
    const q = search.toLowerCase();
    const match = !q || c.nome.toLowerCase().includes(q) || c.azienda.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.citta.toLowerCase().includes(q);
    const stateOk = filterStato === "Tutti" || c.stato === filterStato;
    return match && stateOk;
  });

  const saveCliente = form => {
    if (editTarget) {
      setClienti(cs => cs.map(c => c.id === editTarget.id ? { ...editTarget, ...form } : c));
      if (selected?.id === editTarget.id) setSelected(s => ({ ...s, ...form }));
    } else {
      const nc = { ...form, id: nextId, offerte: [] };
      setClienti(cs => [...cs, nc]);
      setNextId(n => n + 1);
    }
    setShowForm(false);
    setEditTarget(null);
  };

  const deleteCliente = id => {
    setClienti(cs => cs.filter(c => c.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  const updateOfferte = (id, offerte) => {
    setClienti(cs => cs.map(c => c.id === id ? { ...c, offerte } : c));
    setSelected(s => s?.id === id ? { ...s, offerte } : s);
  };

  const openEdit = () => {
    setEditTarget(selected);
    setShowForm(true);
  };

  const statCounts = STATI.reduce((acc, s) => ({ ...acc, [s]: clienti.filter(c => c.stato === s).length }), {});

  return (
    <div style={{ minHeight: "100vh", background: "#0F172A", color: "#F8FAFC", fontFamily: "'Inter', 'Segoe UI', sans-serif", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <header style={{ background: "#1E293B", borderBottom: "1px solid #334155", padding: "16px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, background: "linear-gradient(135deg,#0EA5E9,#6366F1)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🏢</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.02em" }}>CRM Clienti</div>
            <div style={{ fontSize: 11, color: "#64748B" }}>{clienti.length} clienti nel database</div>
          </div>
        </div>
        <button onClick={() => { setEditTarget(null); setShowForm(true); }} style={{ background: "#0EA5E9", border: "none", color: "#fff", cursor: "pointer", borderRadius: 9, padding: "10px 18px", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 7 }}>
          <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Nuovo cliente
        </button>
      </header>

      {/* Stats bar */}
      <div style={{ background: "#1E293B", borderBottom: "1px solid #334155", padding: "12px 28px", display: "flex", gap: 20, flexWrap: "wrap" }}>
        {[["Tutti", clienti.length, "#0EA5E9"], ...STATI.map(s => [s, statCounts[s], s === "Attivo" ? "#38BDF8" : s === "Prospect" ? "#FCD34D" : "#64748B"])].map(([label, count, color]) => (
          <button key={label} onClick={() => setFilterStato(label)} style={{ background: filterStato === label ? `${color}20` : "transparent", border: `1px solid ${filterStato === label ? color : "#33415560"}`, borderRadius: 8, padding: "6px 14px", cursor: "pointer", display: "flex", alignItems: "center", gap: 7 }}>
            <span style={{ color, fontSize: 18, fontWeight: 700 }}>{count}</span>
            <span style={{ color: filterStato === label ? "#F8FAFC" : "#64748B", fontSize: 12 }}>{label}</span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ padding: "16px 28px 0" }}>
        <div style={{ position: "relative", maxWidth: 400 }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#475569", fontSize: 15 }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cerca per nome, azienda, email…" style={{ width: "100%", background: "#1E293B", border: "1px solid #334155", borderRadius: 9, padding: "10px 12px 10px 36px", color: "#F8FAFC", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
        </div>
      </div>

      {/* Table */}
      <main style={{ flex: 1, padding: "16px 28px 40px", overflowX: "auto" }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#475569" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🔎</div>
            <div>Nessun cliente trovato</div>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 640 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #334155" }}>
                {["Cliente / Azienda", "Contatto", "Città", "Settore", "Stato", "Offerte", ""].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: "#64748B", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} onClick={() => setSelected(c)} style={{ borderBottom: "1px solid #1E293B", cursor: "pointer", transition: "background .15s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#1E293B80"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "13px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#0EA5E940,#6366F140)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "#38BDF8", flexShrink: 0 }}>
                        {c.nome.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{c.nome}</div>
                        <div style={{ color: "#64748B", fontSize: 12 }}>{c.azienda}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "13px 14px", color: "#94A3B8", fontSize: 13 }}>
                    <div>{c.email}</div>
                    <div style={{ color: "#64748B", fontSize: 12 }}>{c.telefono}</div>
                  </td>
                  <td style={{ padding: "13px 14px", color: "#94A3B8", fontSize: 13 }}>{c.citta || "—"}</td>
                  <td style={{ padding: "13px 14px", color: "#94A3B8", fontSize: 13 }}>{c.settore}</td>
                  <td style={{ padding: "13px 14px" }}><Badge stato={c.stato} /></td>
                  <td style={{ padding: "13px 14px" }}>
                    <span style={{ background: c.offerte.length ? "#0EA5E920" : "#33415530", color: c.offerte.length ? "#38BDF8" : "#475569", borderRadius: 999, padding: "3px 10px", fontSize: 12, fontWeight: 600 }}>
                      📄 {c.offerte.length}
                    </span>
                  </td>
                  <td style={{ padding: "13px 14px" }}>
                    <button onClick={e => { e.stopPropagation(); deleteCliente(c.id); }} style={{ background: "#EF444410", border: "none", color: "#F87171", cursor: "pointer", borderRadius: 6, padding: "5px 10px", fontSize: 12 }}>Elimina</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>

      {/* Detail panel */}
      {selected && !showForm && (
        <DetailPanel
          cliente={selected}
          onClose={() => setSelected(null)}
          onEdit={openEdit}
          onUpdateOfferte={updateOfferte}
        />
      )}

      {/* Form modal */}
      {showForm && (
        <Modal onClose={() => { setShowForm(false); setEditTarget(null); }}>
          <ClienteForm
            cliente={editTarget}
            onSave={saveCliente}
            onCancel={() => { setShowForm(false); setEditTarget(null); }}
          />
        </Modal>
      )}
    </div>
  );
}
