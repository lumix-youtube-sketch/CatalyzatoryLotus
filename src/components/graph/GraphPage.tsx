import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/stores/store";
import { Plus, Search, Trash2, Link2, Move, X, Edit3, Check, ZoomIn, ZoomOut, Maximize2, GitBranch } from "lucide-react";

const NODE_COLORS = ["#7DC98F", "#7AAFCA", "#C4B5E0", "#FFD93D", "#FF6B6B", "#E8B89D"];

function getNodeColor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return NODE_COLORS[Math.abs(hash) % NODE_COLORS.length];
}

interface GraphEntry {
  id: string;
  title: string;
  content: string;
  x: number;
  y: number;
  categoryId: string;
}

export default function GraphPage() {
  const { graphEntries, graphEdges, addGraphEntry, updateGraphEntry, deleteGraphEntry, addGraphEdge, deleteGraphEdge } = useStore();
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState<"drag" | "link">("drag");
  const [linkFrom, setLinkFrom] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOff, setDragOff] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState<string | null>(null);

  // Editor state
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // Generate text with local AI (Ollama)
  const generateWithAI = async () => {
    if (!editTitle.trim() || aiLoading) return;
    setAiLoading(true);
    try {
      const response = await fetch("http://localhost:11434/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3",
          prompt: `Напиши краткое описание (2-3 предложения) для темы "${editTitle}". Пиши только по-русски. Без лишних слов.`,
          stream: false,
        }),
      });
      const data = await response.json();
      if (data.response) {
        setEditContent(data.response.trim());
      }
    } catch (err) {
      console.error("[Graph AI] Error:", err);
      alert("ИИ недоступен. Убедись что Ollama запущен (команда: ollama serve)");
    }
    setAiLoading(false);
  };

  // Zoom/pan
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [linkPreview, setLinkPreview] = useState<{ x: number; y: number } | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setEditTitle("");
    setEditContent("");
    setShowEditor(true);
  };

  const openEdit = (entry: GraphEntry) => {
    setEditingId(entry.id);
    setEditTitle(entry.title);
    setEditContent(entry.content);
    setShowEditor(true);
    setSelected(entry.id);
  };

  const saveEntry = () => {
    if (!editTitle.trim()) return;
    if (editingId) {
      updateGraphEntry(editingId, { title: editTitle, content: editContent });
    } else {
      const w = containerRef.current?.clientWidth || 800;
      const h = containerRef.current?.clientHeight || 600;
      addGraphEntry({ title: editTitle, content: editContent, x: (w / 2 - pan.x) / zoom + (Math.random() - 0.5) * 100, y: (h / 2 - pan.y) / zoom + (Math.random() - 0.5) * 100 });
    }
    setShowEditor(false);
    setEditingId(null);
  };

  const handleNodeDown = useCallback((id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (mode === "link") {
      setLinkFrom(linkFrom === id ? null : id);
      return;
    }
    const node = graphEntries.find((n) => n.id === id);
    if (!node || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    setDragging(id);
    setDragOff({ x: e.clientX - rect.left - node.x * zoom - pan.x, y: e.clientY - rect.top - node.y * zoom - pan.y });
    setSelected(id);
  }, [mode, linkFrom, graphEntries, zoom, pan]);

  const handleSvgMouseMove = useCallback((e: React.MouseEvent) => {
    if (dragging && svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      const newX = (e.clientX - rect.left - pan.x) / zoom;
      const newY = (e.clientY - rect.top - pan.y) / zoom;
      updateGraphEntry(dragging, { x: newX, y: newY });
    }
    if (isPanning) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
    }
    if (linkFrom && svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      setLinkPreview({ x: (e.clientX - rect.left - pan.x) / zoom, y: (e.clientY - rect.top - pan.y) / zoom });
    }
  }, [dragging, isPanning, linkFrom, pan, panStart, zoom, updateGraphEntry]);

  const handleSvgMouseUp = useCallback(() => {
    setDragging(null);
    setIsPanning(false);
    setLinkPreview(null);
  }, []);

  const handleSvgClick = (e: React.MouseEvent) => {
    if (mode !== "link") { setSelected(null); setLinkFrom(null); }
  };

  const handleSvgDoubleClick = (e: React.MouseEvent) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - pan.x) / zoom;
    const y = (e.clientY - rect.top - pan.y) / zoom;
    addGraphEntry({ title: "Новая заметка", content: "", x, y });
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (e.target === svgRef.current || (e.target as Element).tagName === "svg") {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const filtered = graphEntries.filter((e) =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    e.content.toLowerCase().includes(search.toLowerCase())
  );

  const selEntry = graphEntries.find((e) => e.id === selected);

  return (
    <div style={{ display: "flex", height: "100%", background: "#FAF9F7", fontFamily: "Manrope, sans-serif", overflow: "hidden" }}>
      {/* Sidebar */}
      <div style={{ width: 240, background: "#FFFFFF", borderRight: "1px solid #EAE7E2", display: "flex", flexDirection: "column", flexShrink: 0 }}>
        {/* Header */}
        <div style={{ padding: "16px 16px 12px", borderBottom: "1px solid #EAE7E2" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <GitBranch size={16} color="#7DC98F" />
            <span style={{ fontSize: 14, fontWeight: 800, color: "#2D2A26" }}>Карта знаний</span>
          </div>
          {/* Search */}
          <div style={{ position: "relative", marginBottom: 10 }}>
            <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#8A8580" }} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Поиск..."
              style={{ width: "100%", padding: "8px 10px 8px 30px", background: "#F4F1ED", border: "1px solid #EAE7E2", borderRadius: 10, fontSize: 12, outline: "none", fontFamily: "Manrope, sans-serif", boxSizing: "border-box" }} />
          </div>
          {/* Mode toggle */}
          <div style={{ display: "flex", gap: 6 }}>
            {([["drag", "Перемещение", Move], ["link", "Связи", Link2]] as [string, string, any][]).map(([m, l, Icon]) => (
              <button key={m} onClick={() => { setMode(m as "drag" | "link"); setLinkFrom(null); }}
                style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: "7px 8px", borderRadius: 10, border: "none", fontSize: 11, fontWeight: 600, cursor: "pointer", transition: "all 0.15s",
                  background: mode === m ? "#E8F7EC" : "#F4F1ED", color: mode === m ? "#5AB868" : "#8A8580" }}>
                <Icon size={12} /> {l}
              </button>
            ))}
          </div>
        </div>

        {/* Nodes list */}
        <div style={{ flex: 1, overflow: "auto", padding: "8px" }}>
          {filtered.length === 0 && (
            <p style={{ fontSize: 12, color: "#8A8580", textAlign: "center", marginTop: 20 }}>Ничего не найдено</p>
          )}
          {filtered.map((e) => {
            const color = getNodeColor(e.id);
            const isSelected = selected === e.id;
            return (
              <motion.button key={e.id} onClick={() => setSelected(e.id)}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 10px", borderRadius: 12, border: "none", cursor: "pointer", textAlign: "left", marginBottom: 4, transition: "all 0.15s", background: isSelected ? `${color}18` : "transparent" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: color, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: isSelected ? color : "#2D2A26", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.title}</p>
                  {e.content && <p style={{ fontSize: 10, color: "#8A8580", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.content}</p>}
                </div>
                <div style={{ display: "flex", gap: 4 }}>
                  <button onClick={(ev) => { ev.stopPropagation(); openEdit(e); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#8A8580", padding: 2 }}><Edit3 size={11} /></button>
                  <button onClick={(ev) => { ev.stopPropagation(); deleteGraphEntry(e.id); if (selected === e.id) setSelected(null); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#8A8580", padding: 2 }}><Trash2 size={11} /></button>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Create button */}
        <div style={{ padding: 12, borderTop: "1px solid #EAE7E2" }}>
          <button onClick={openCreate}
            style={{ width: "100%", padding: "10px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #7DC98F, #6BCB77)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxShadow: "0 2px 8px rgba(107,203,119,0.3)" }}>
            <Plus size={14} /> Новая заметка
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div ref={containerRef} style={{ flex: 1, position: "relative", overflow: "hidden", background: "#FAF9F7" }}>
        {/* Background dots */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle, #D4D1CC 1px, transparent 1px)", backgroundSize: `${28 * zoom}px ${28 * zoom}px`, backgroundPosition: `${pan.x}px ${pan.y}px`, pointerEvents: "none", opacity: 0.5 }} />

        {/* Toolbar */}
        <div style={{ position: "absolute", top: 12, right: 12, display: "flex", gap: 6, zIndex: 10 }}>
          <button onClick={() => setZoom((z) => Math.min(z + 0.1, 3))} style={{ width: 34, height: 34, borderRadius: 10, border: "1px solid #EAE7E2", background: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#8A8580" }}><ZoomIn size={14} /></button>
          <button onClick={() => setZoom((z) => Math.max(z - 0.1, 0.3))} style={{ width: 34, height: 34, borderRadius: 10, border: "1px solid #EAE7E2", background: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#8A8580" }}><ZoomOut size={14} /></button>
          <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} style={{ width: 34, height: 34, borderRadius: 10, border: "1px solid #EAE7E2", background: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#8A8580" }}><Maximize2 size={14} /></button>
        </div>

        {mode === "link" && (
          <div style={{ position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)", background: "#C4B5E0", color: "#fff", padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, zIndex: 10 }}>
            {linkFrom ? "Кликни на узел для связывания" : "Выбери узел для связи"}
          </div>
        )}

        {/* SVG Canvas */}
        <svg ref={svgRef}
          style={{ width: "100%", height: "100%", cursor: mode === "link" ? "crosshair" : isPanning ? "grabbing" : "grab" }}
          onMouseMove={handleSvgMouseMove}
          onMouseUp={handleSvgMouseUp}
          onMouseLeave={handleSvgMouseUp}
          onClick={handleSvgClick}
          onDoubleClick={handleSvgDoubleClick}
          onMouseDown={handleCanvasMouseDown}>

          <g transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}>
            {/* Edges */}
            {graphEdges.length === 0 && (
              <text x={400 / zoom} y={300 / zoom} textAnchor="middle" fill="#B0ADA8" fontSize={12}>Нет связей</text>
            )}
            {graphEdges.map((edge) => {
              const f = graphEntries.find((e) => e.id === edge.fromId);
              const t = graphEntries.find((e) => e.id === edge.toId);
              if (!f || !t) {
                console.log("[Graph] Edge missing node:", edge, "fromId exists:", !!f, "toId exists:", !!t);
                return null;
              }
              const isHovered = hovered === edge.fromId || hovered === edge.toId;
              const midX = (f.x + t.x) / 2;
              const midY = (f.y + t.y) / 2;
              console.log("[Graph] Rendering edge:", edge.id, "from", f.title, "to", t.title);
              return (
                <g key={edge.id}>
                  <motion.line
                    x1={f.x} y1={f.y} x2={t.x} y2={t.y}
                    stroke={isHovered ? "#C4B5E0" : "#D4D1CC"}
                    strokeWidth={isHovered ? 2.5 : 1.5}
                    strokeDasharray={isHovered ? "0" : "4 3"}
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                    transition={{ duration: 0.5 }}
                  />
                  {/* Arrow head */}
                  <circle cx={midX} cy={midY} r={3} fill={isHovered ? "#C4B5E0" : "#D4D1CC"} />
                  {/* Delete button on hover */}
                  {isHovered && (
                    <g transform={`translate(${midX},${midY})`}
                      style={{ cursor: "pointer" }}
                      onClick={(e) => { e.stopPropagation(); deleteGraphEdge(edge.id); }}>
                      <circle r={8} fill="#FF6B6B" />
                      <text textAnchor="middle" dy={3} fill="white" fontSize={12} fontWeight="bold">×</text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Link preview */}
            {linkFrom && linkPreview && (
              <line x1={graphEntries.find((e) => e.id === linkFrom)?.x || 0}
                y1={graphEntries.find((e) => e.id === linkFrom)?.y || 0}
                x2={linkPreview.x} y2={linkPreview.y}
                stroke="#C4B5E0" strokeWidth={2} strokeDasharray="6 4" />
            )}

            {/* Nodes */}
            {graphEntries.map((node) => {
              const color = getNodeColor(node.id);
              const isSel = selected === node.id;
              const isHov = hovered === node.id;
              const isLink = linkFrom === node.id;
              const hasLinks = graphEdges.some((e) => e.fromId === node.id || e.toId === node.id);
              const linkCount = graphEdges.filter((e) => e.fromId === node.id || e.toId === node.id).length;
              const r = isSel ? 26 : isHov ? 24 : 22;

              return (
                <g key={node.id}>
                  {/* Glow ring */}
                  {(isSel || isHov) && (
                    <motion.circle cx={node.x} cy={node.y} r={r + 6}
                      fill="none" stroke={color} strokeWidth={1.5} opacity={0.25}
                      initial={{ scale: 0.8 }} animate={{ scale: 1 }} />
                  )}

                  {/* Main circle */}
                  <motion.circle
                    cx={node.x} cy={node.y} r={r}
                    fill={isLink ? "#C4B5E0" : isSel ? `${color}CC` : `${color}55`}
                    stroke={isLink ? "#C4B5E0" : isSel ? color : `${color}88`}
                    strokeWidth={isSel ? 2.5 : 1.5}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    style={{ cursor: mode === "link" ? "crosshair" : (dragging === node.id ? "grabbing" : "grab") }}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      if (mode !== "link") {
                        const nodeData = graphEntries.find((n) => n.id === node.id);
                        if (!nodeData || !svgRef.current) return;
                        const rect = svgRef.current.getBoundingClientRect();
                        setDragging(node.id);
                        setDragOff({ x: e.clientX - rect.left - nodeData.x * zoom - pan.x, y: e.clientY - rect.top - nodeData.y * zoom - pan.y });
                        setSelected(node.id);
                      }
                    }}
                    onMouseEnter={() => setHovered(node.id)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      console.log("[Graph] Click node:", node.id, "linkFrom:", linkFrom, "mode:", mode);
                      if (mode === "link") {
                        if (!linkFrom) {
                          // First click - select this node
                          console.log("[Graph] Set linkFrom to:", node.id);
                          setLinkFrom(node.id);
                        } else if (linkFrom === node.id) {
                          // Clicked same node - deselect
                          console.log("[Graph] Clear linkFrom");
                          setLinkFrom(null);
                        } else {
                          // Second click - create edge
                          console.log("[Graph] Create edge:", linkFrom, "->", node.id);
                          addGraphEdge(linkFrom, node.id);
                          setLinkFrom(null);
                        }
                      } else {
                        setSelected(isSel ? null : node.id);
                      }
                    }}
                    onDoubleClick={(e) => { e.stopPropagation(); openEdit(node); }}
                  />

                  {/* Icon text inside */}
                  <text x={node.x} y={node.y + 4} textAnchor="middle" fontSize={13} fontWeight="700"
                    fill={isSel || isLink ? "#fff" : color} style={{ pointerEvents: "none", userSelect: "none" }}>
                    {node.title.charAt(0).toUpperCase()}
                  </text>

                  {/* Link count badge */}
                  {hasLinks && (
                    <g>
                      <circle cx={node.x + r - 2} cy={node.y - r + 4} r={7} fill="#fff" stroke="#EAE7E2" strokeWidth={1} />
                      <text x={node.x + r - 2} y={node.y - r + 7} textAnchor="middle" fontSize={9} fontWeight="700" fill="#8A8580">{linkCount}</text>
                    </g>
                  )}

                  {/* Label */}
                  <motion.text x={node.x} y={node.y + r + 14} textAnchor="middle"
                    fontSize={isSel ? 12 : 10} fontWeight={isSel ? "700" : "500"}
                    fill={isSel ? "#2D2A26" : "#8A8580"}
                    style={{ pointerEvents: "none", userSelect: "none" }}
                    whileHover={{ scale: 1.05 }}>
                    {node.title.length > 16 ? node.title.slice(0, 16) + "…" : node.title}
                  </motion.text>

                  {/* Edit button on hover */}
                  {isHov && mode !== "link" && (
                    <g transform={`translate(${node.x + r + 4},${node.y - r})`}
                      style={{ cursor: "pointer" }}
                      onClick={(e) => { e.stopPropagation(); openEdit(node); }}>
                      <circle r={10} fill="#fff" stroke="#EAE7E2" />
                      <text textAnchor="middle" y={1} fontSize={10} fill="#8A8580">✎</text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Empty state */}
        {graphEntries.length === 0 && (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <div style={{ width: 64, height: 64, borderRadius: 20, background: "#E8F7EC", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, margin: "0 auto 16px" }}>
                <GitBranch size={28} color="#7DC98F" />
              </div>
              <p style={{ fontSize: 16, fontWeight: 700, color: "#2D2A26", marginBottom: 6, textAlign: "center" }}>Твоя карта знаний пуста</p>
              <p style={{ fontSize: 13, color: "#8A8580", textAlign: "center" }}>Двойной клик на холсте — создать заметку<br />или кнопка внизу слева</p>
            </motion.div>
          </div>
        )}

        {/* Selected node mini-card */}
        <AnimatePresence>
          {selEntry && !showEditor && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              style={{ position: "absolute", bottom: 16, right: 16, width: 260, background: "#fff", border: "1px solid #EAE7E2", borderRadius: 20, padding: 16, boxShadow: "0 8px 32px rgba(45,42,38,0.12)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: getNodeColor(selEntry.id) }} />
                <span style={{ fontSize: 14, fontWeight: 700, color: "#2D2A26", flex: 1 }}>{selEntry.title}</span>
                <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#8A8580", padding: 0 }}><X size={14} /></button>
              </div>
              {selEntry.content && <p style={{ fontSize: 12, color: "#8A8580", lineHeight: 1.5, marginBottom: 10 }}>{selEntry.content}</p>}
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => openEdit(selEntry)} style={{ flex: 1, padding: "8px", borderRadius: 10, border: "1px solid #EAE7E2", background: "#F4F1ED", fontSize: 12, fontWeight: 600, color: "#2D2A26", cursor: "pointer" }}>Изменить</button>
                <button onClick={() => { deleteGraphEntry(selEntry.id); setSelected(null); }} style={{ padding: "8px 10px", borderRadius: 10, border: "1px solid #FF6B6B30", background: "#FFF5F5", color: "#FF6B6B", cursor: "pointer" }}><Trash2 size={13} /></button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Editor modal */}
        <AnimatePresence>
          {showEditor && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowEditor(false)}
              style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.3)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                style={{ background: "#fff", borderRadius: 24, padding: 28, width: 380, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 800, color: "#2D2A26" }}>{editingId ? "Изменить заметку" : "Новая заметка"}</h3>
                  <button onClick={() => setShowEditor(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#8A8580", padding: 0 }}><X size={16} /></button>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#8A8580", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Название</label>
                  <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Например: React Hooks"
                    onKeyDown={(e) => e.key === "Enter" && saveEntry()}
                    autoFocus
                    style={{ width: "100%", padding: "10px 14px", background: "#F4F1ED", border: "2px solid transparent", borderRadius: 12, fontSize: 14, fontWeight: 600, color: "#2D2A26", outline: "none", fontFamily: "Manrope, sans-serif", boxSizing: "border-box", transition: "border-color 0.15s" }}
                    onFocus={(e) => (e.target.style.borderColor = "#7DC98F")}
                    onBlur={(e) => (e.target.style.borderColor = "transparent")} />
                </div>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#8A8580", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Содержание</label>
                  <div style={{ position: "relative" }}>
                    <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)}
                      placeholder="Заметки, идеи, ссылки..."
                      rows={4}
                      style={{ width: "100%", padding: "10px 14px", background: "#F4F1ED", border: "2px solid transparent", borderRadius: 12, fontSize: 13, color: "#2D2A26", outline: "none", resize: "none", fontFamily: "Manrope, sans-serif", boxSizing: "border-box", transition: "border-color 0.15s", lineHeight: 1.5 }}
                      onFocus={(e) => (e.target.style.borderColor = "#7DC98F")}
                      onBlur={(e) => (e.target.style.borderColor = "transparent")} />
                    <button
                      onClick={generateWithAI}
                      disabled={aiLoading || !editTitle.trim()}
                      style={{
                        position: "absolute",
                        top: 10,
                        right: 10,
                        padding: "6px 12px",
                        background: aiLoading ? "#E8F7EC" : "linear-gradient(135deg, #7DC98F, #6BCB77)",
                        border: "none",
                        borderRadius: 8,
                        fontSize: 11,
                        fontWeight: 600,
                        color: aiLoading ? "#8A8580" : "#fff",
                        cursor: aiLoading ? "default" : "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                      }}>
                      <span style={{ fontSize: 14 }}>{aiLoading ? "..." : "✨"}</span>
                      {aiLoading ? "Думаю..." : "ИИ"}
                    </button>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => setShowEditor(false)} style={{ flex: 1, padding: "11px", borderRadius: 12, border: "1px solid #EAE7E2", background: "#fff", fontSize: 13, fontWeight: 600, color: "#8A8580", cursor: "pointer" }}>Отмена</button>
                  <button onClick={saveEntry} style={{ flex: 2, padding: "11px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #7DC98F, #6BCB77)", fontSize: 13, fontWeight: 700, color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxShadow: "0 2px 8px rgba(107,203,119,0.3)" }}>
                    <Check size={14} /> {editingId ? "Сохранить" : "Создать"}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
