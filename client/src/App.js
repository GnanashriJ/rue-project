import { useState, useCallback, useRef, useEffect } from "react";

const SERVER = "http://localhost:3001";

const C = {
  bg: "#07080f", surface: "#0f1018", surfaceHover: "#161720",
  border: "#1e2030", accent: "#6c63ff", accentGlow: "#6c63ff25",
  accentHover: "#8b85ff", text: "#eceeff", textMuted: "#7b7d9e",
  textDim: "#3e4060", green: "#34d399", greenDim: "#34d39918",
  yellow: "#fbbf24", red: "#f87171",
};

const LOADING_MSGS = ["Thinking deeply…","Unpacking the layers…","Connecting concepts…","Building your understanding…","Extracting what matters…"];
const DEPTH_ENCOURAGEMENTS = [null,"Good — you went one level deeper!","You're building real understanding now.","Most people stop here. You didn't.","This is where true clarity lives.","You're thinking like an expert."];
const HISTORY_KEY = "rue_session_history";
const BOOKMARKS_KEY = "rue_bookmarks";
const FONT_KEY = "rue_fontsize";
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const fmt = s => { const m = Math.floor(s/60), sec = s%60; return `${m}:${sec.toString().padStart(2,"0")}`; };

const STYLES = (fs) => `
  @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  body{background:${C.bg};color:${C.text};font-family:'Plus Jakarta Sans',sans-serif;font-size:${fs}px}
  .app{min-height:100vh;background:${C.bg};background-image:radial-gradient(ellipse 60% 40% at 70% 0%,#6c63ff18,transparent),radial-gradient(ellipse 40% 30% at 10% 80%,#34d39910,transparent)}
  .hdr{display:flex;align-items:center;gap:14px;padding:14px 28px;border-bottom:1px solid ${C.border};background:${C.surface}ee;backdrop-filter:blur(12px);position:sticky;top:0;z-index:50}
  .hdr-logo{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,${C.accent},#a78bfa);display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0}
  .hdr-name{font-size:16px;font-weight:800;letter-spacing:-0.5px;background:linear-gradient(90deg,${C.text},${C.accent});-webkit-background-clip:text;-webkit-text-fill-color:transparent}
  .hdr-sub{font-size:10px;color:${C.textDim};font-family:'JetBrains Mono',monospace}
  .hdr-right{margin-left:auto;display:flex;align-items:center;gap:8px}
  .hdr-pill{font-size:10px;font-family:'JetBrains Mono',monospace;color:${C.green};background:${C.greenDim};border:1px solid ${C.green}33;padding:3px 10px;border-radius:20px}
  .hdr-btn{font-size:11px;font-family:'JetBrains Mono',monospace;color:${C.textMuted};background:transparent;border:1px solid ${C.border};padding:3px 10px;border-radius:20px;cursor:pointer;transition:all 0.15s}
  .hdr-btn:hover{border-color:${C.accent};color:${C.accent}}
  .hdr-timer{font-size:12px;font-family:'JetBrains Mono',monospace;color:${C.textDim};padding:3px 10px;border-radius:20px;border:1px solid ${C.border};min-width:52px;text-align:center}
  .progress-bar-wrap{padding:0 28px;border-bottom:1px solid ${C.border};background:${C.surface}88;display:flex;align-items:center;gap:12px;height:34px}
  .progress-lbl{font-size:10px;font-family:'JetBrains Mono',monospace;color:${C.textDim};white-space:nowrap}
  .progress-track{flex:1;height:4px;background:${C.border};border-radius:2px;overflow:hidden}
  .progress-fill{height:100%;border-radius:2px;background:linear-gradient(90deg,${C.accent},${C.green});transition:width 0.6s cubic-bezier(0.34,1.56,0.64,1)}
  .progress-pct{font-size:10px;font-family:'JetBrains Mono',monospace;color:${C.accent};min-width:32px;text-align:right}
  .api-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 28px;border-bottom:1px solid ${C.yellow}33}
  .api-bar.ok{border-color:${C.green}33}
  .api-label{font-size:11px;font-family:'JetBrains Mono',monospace;color:${C.yellow};white-space:nowrap}
  .api-bar.ok .api-label{color:${C.green}}
  .api-field{flex:1;min-width:200px;max-width:400px;background:#0a0900;border:1px solid ${C.yellow}44;border-radius:7px;padding:7px 12px;font-size:12px;font-family:'JetBrains Mono',monospace;color:${C.yellow};outline:none}
  .api-field::placeholder{color:${C.yellow}44}
  .api-btn{background:${C.yellow};color:#0a0800;border:none;border-radius:7px;padding:7px 16px;font-size:12px;font-weight:700;cursor:pointer}
  .api-change{margin-left:auto;font-size:11px;font-family:'JetBrains Mono',monospace;color:${C.textDim};cursor:pointer}
  .api-change:hover{color:${C.textMuted}}
  .layout{display:grid;grid-template-columns:1fr 310px;max-width:1360px;margin:0 auto;width:100%;padding:18px;gap:16px}
  .left{display:flex;flex-direction:column;gap:12px}
  .right{display:flex;flex-direction:column;gap:10px}
  .search-box{background:${C.surface};border:1px solid ${C.border};border-radius:14px;padding:16px}
  .search-lbl{font-size:10px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:${C.textDim};font-family:'JetBrains Mono',monospace;margin-bottom:8px}
  .search-row{display:flex;gap:8px}
  .search-inp{flex:1;background:${C.bg};border:1px solid ${C.border};border-radius:9px;padding:10px 14px;font-size:14px;font-family:'Plus Jakarta Sans',sans-serif;color:${C.text};outline:none;transition:border-color 0.2s}
  .search-inp:focus{border-color:${C.accent}}
  .search-inp::placeholder{color:${C.textDim}}
  .search-go{background:${C.accent};color:white;border:none;border-radius:9px;padding:10px 18px;font-size:13px;font-weight:700;cursor:pointer;transition:all 0.18s;white-space:nowrap}
  .search-go:hover:not(:disabled){background:${C.accentHover};transform:translateY(-1px)}
  .search-go:disabled{opacity:0.45;cursor:not-allowed}
  .examples{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
  .ex-chip{font-size:11px;font-family:'JetBrains Mono',monospace;background:transparent;border:1px solid ${C.border};color:${C.textMuted};padding:4px 10px;border-radius:20px;cursor:pointer;transition:all 0.15s}
  .ex-chip:hover{border-color:${C.accent};color:${C.accent}}
  .encourage{background:linear-gradient(135deg,#1a1830,#0f1018);border:1px solid ${C.accent}44;border-radius:10px;padding:10px 16px;display:flex;align-items:center;gap:10px;animation:rise 0.3s ease;font-size:13px;color:${C.accentHover};font-style:italic}
  .crumb{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:11px;font-family:'JetBrains Mono',monospace;color:${C.textMuted}}
  .crumb-item{color:${C.accent};cursor:pointer;padding:2px 6px;border-radius:4px;border:1px solid transparent;transition:all 0.15s}
  .crumb-item:hover{border-color:${C.accent}}
  .crumb-item.cur{color:${C.text};cursor:default;border:none}
  .crumb-sep{color:${C.textDim}}
  .card{background:${C.surface};border:1px solid ${C.border};border-radius:14px;overflow:hidden;animation:rise 0.28s ease}
  @keyframes rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
  .card-head{padding:11px 18px;border-bottom:1px solid ${C.border};display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:48px;max-height:48px}
  .card-topic{font-size:11px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;color:${C.accent};font-family:'JetBrains Mono',monospace;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .card-badges{display:flex;align-items:center;gap:5px;flex-shrink:0}
  .card-depth{font-size:10px;font-family:'JetBrains Mono',monospace;color:${C.textDim};background:${C.bg};padding:2px 8px;border-radius:20px;border:1px solid ${C.border};white-space:nowrap}
  .card-icon-btn{font-size:13px;background:${C.bg};border:1px solid ${C.border};padding:2px 7px;border-radius:20px;cursor:pointer;transition:all 0.15s;white-space:nowrap}
  .card-icon-btn:hover{border-color:${C.accent};transform:scale(1.05)}
  .card-icon-btn.active{border-color:${C.yellow};background:${C.yellow}18}
  .card-icon-btn.bk-active{border-color:${C.orange};background:${C.orange}18}
  .card-body{padding:18px;max-height:300px;overflow-y:auto}
  .answer-txt{font-size:${fs}px;line-height:1.85;color:${C.text}}
  .note-box{margin:0 18px 12px;padding:10px 12px;background:${C.yellow}0a;border:1px solid ${C.yellow}33;border-radius:8px;display:flex;flex-direction:column;gap:6px;animation:rise 0.2s ease}
  .note-lbl{font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:${C.yellow}88;font-family:'JetBrains Mono',monospace}
  .note-inp{background:transparent;border:none;outline:none;resize:none;font-size:12px;font-family:'Plus Jakarta Sans',sans-serif;color:${C.yellow};line-height:1.6;width:100%;min-height:52px}
  .note-inp::placeholder{color:${C.yellow}44}
  .term{display:inline;cursor:pointer;background:${C.accentGlow};border:1px solid ${C.accent}40;border-radius:4px;padding:1px 5px;margin:0 1px;color:${C.accentHover};font-weight:600;transition:all 0.14s}
  .term:hover{background:${C.accent};color:#fff;border-color:${C.accent}}
  .term.done{background:${C.greenDim};border-color:${C.green}33;color:${C.green}}
  .term.done:hover{background:${C.green};color:${C.bg}}
  .action-row{display:flex;gap:8px;margin:0 18px 12px}
  .action-btn{flex:1;padding:7px 10px;border-radius:8px;font-size:11px;font-family:'JetBrains Mono',monospace;cursor:pointer;transition:all 0.15s;text-align:center;border:1px solid}
  .understood-btn{background:${C.greenDim};border-color:${C.green}44;color:${C.green}}
  .understood-btn:hover:not(.marked){background:${C.green}22;border-color:${C.green}88}
  .understood-btn.marked{background:${C.green};color:${C.bg};font-weight:600}
  .concepts-bar{padding:12px 18px;border-top:1px solid ${C.border};background:${C.bg}55}
  .cb-lbl{font-size:9px;letter-spacing:2px;text-transform:uppercase;color:${C.textDim};font-family:'JetBrains Mono',monospace;margin-bottom:8px}
  .chips{display:flex;flex-wrap:wrap;gap:6px}
  .chip{font-size:11px;font-family:'JetBrains Mono',monospace;background:${C.accentGlow};border:1px solid ${C.accent}44;color:${C.accentHover};padding:4px 11px;border-radius:20px;cursor:pointer;transition:all 0.14s}
  .chip:hover{background:${C.accent};color:#fff;transform:translateY(-1px)}
  .chip.done{background:${C.greenDim};border-color:${C.green}44;color:${C.green}}
  .loading{display:flex;align-items:center;gap:10px;padding:22px;font-size:12px;font-family:'JetBrains Mono',monospace;color:${C.textMuted}}
  .spin{width:15px;height:15px;border-radius:50%;border:2px solid ${C.border};border-top-color:${C.accent};animation:spin 0.65s linear infinite;flex-shrink:0}
  @keyframes spin{to{transform:rotate(360deg)}}
  .empty{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:50px 24px;gap:12px;text-align:center;background:${C.surface};border:1px dashed ${C.border};border-radius:14px}
  .empty-ico{font-size:36px;opacity:0.3}
  .empty-h{font-size:17px;font-weight:700;color:${C.textMuted}}
  .empty-p{font-size:12px;color:${C.textDim};max-width:260px;line-height:1.65}
  .err-box{background:#1a0808;border:1px solid ${C.red}44;border-radius:9px;padding:12px 16px;margin:0 18px 12px;font-size:11px;font-family:'JetBrains Mono',monospace;color:${C.red};line-height:1.6}
  .completion-banner{background:linear-gradient(135deg,${C.green}22,${C.greenDim});border:1px solid ${C.green}44;border-radius:12px;padding:12px 16px;display:flex;align-items:center;gap:12px;animation:rise 0.4s ease}
  .completion-ico{font-size:22px;flex-shrink:0}
  .completion-title{font-size:14px;font-weight:700;color:${C.green}}
  .completion-sub{font-size:11px;color:${C.green}88;margin-top:2px;font-family:'JetBrains Mono',monospace}
  .stats{background:${C.surface};border:1px solid ${C.border};border-radius:14px;padding:14px;display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .stat{text-align:center}
  .stat-n{font-size:22px;font-weight:800;font-family:'JetBrains Mono',monospace;background:linear-gradient(135deg,${C.text},${C.accent});-webkit-background-clip:text;-webkit-text-fill-color:transparent}
  .stat-l{font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:${C.textDim};font-family:'JetBrains Mono',monospace;margin-top:1px}
  .panel-card{background:${C.surface};border:1px solid ${C.border};border-radius:14px;overflow:hidden}
  .panel-hdr{padding:10px 14px;border-bottom:1px solid ${C.border};font-size:9px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:${C.textDim};font-family:'JetBrains Mono',monospace;display:flex;align-items:center;justify-content:space-between}
  .panel-hdr-action{font-size:9px;color:${C.textDim};cursor:pointer;background:none;border:none;font-family:'JetBrains Mono',monospace}
  .panel-hdr-action:hover{color:${C.red}}
  .tree-body{padding:6px;max-height:220px;overflow-y:auto}
  .t-node{display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:7px;cursor:pointer;transition:background 0.13s;margin-bottom:1px}
  .t-node:hover{background:${C.surfaceHover}}
  .t-node.cur{background:${C.accentGlow}}
  .t-ind{width:12px;height:1px;background:${C.border};flex-shrink:0}
  .t-dot{width:6px;height:6px;border-radius:50%;background:${C.accent};flex-shrink:0}
  .t-dot.root{background:${C.green}}
  .t-dot.ok{background:${C.green};box-shadow:0 0 4px ${C.green}88}
  .t-lbl{font-size:11px;font-family:'JetBrains Mono',monospace;color:${C.textMuted};overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .t-node.cur .t-lbl{color:${C.text}}
  .notes-body{padding:8px;max-height:160px;overflow-y:auto}
  .note-item{padding:8px 10px;border-radius:7px;margin-bottom:5px;border:1px solid ${C.yellow}22;background:${C.yellow}08;cursor:pointer}
  .note-item:hover{background:${C.yellow}12}
  .note-item-topic{font-size:9px;color:${C.yellow}88;font-family:'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:1px;margin-bottom:3px}
  .note-item-txt{font-size:12px;color:${C.yellow}cc;line-height:1.5}
  .notes-empty{padding:14px;text-align:center;font-size:11px;color:${C.textDim};font-family:'JetBrains Mono',monospace}
  .hist-body{padding:6px;max-height:140px;overflow-y:auto}
  .hist-item{padding:6px 10px;border-radius:7px;cursor:pointer;transition:background 0.13s;margin-bottom:1px}
  .hist-item:hover{background:${C.surfaceHover}}
  .hist-q{font-size:11px;color:${C.textMuted};overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .hist-meta{font-size:9px;color:${C.textDim};font-family:'JetBrains Mono',monospace;margin-top:2px}

  /* FONT SIZE CONTROL */
  .font-ctrl{display:flex;align-items:center;gap:6px;padding:8px 14px;border-top:1px solid ${C.border}}
  .font-lbl{font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:${C.textDim};font-family:'JetBrains Mono',monospace;flex:1}
  .font-btn{width:24px;height:24px;border-radius:6px;background:${C.bg};border:1px solid ${C.border};color:${C.textMuted};cursor:pointer;font-size:14px;display:flex;align-items:center;justify-content:center;transition:all 0.15s}
  .font-btn:hover{border-color:${C.accent};color:${C.accent}}
  .font-val{font-size:11px;font-family:'JetBrains Mono',monospace;color:${C.textMuted};min-width:24px;text-align:center}

  /* SEARCH BAR inside panel */
  .panel-search{padding:8px;border-bottom:1px solid ${C.border}}
  .panel-search-inp{width:100%;background:${C.bg};border:1px solid ${C.border};border-radius:7px;padding:6px 10px;font-size:11px;font-family:'JetBrains Mono',monospace;color:${C.text};outline:none}
  .panel-search-inp:focus{border-color:${C.accent}}
  .panel-search-inp::placeholder{color:${C.textDim}}
  .search-result{padding:6px 10px;border-radius:7px;cursor:pointer;transition:background 0.12s;margin-bottom:1px}
  .search-result:hover{background:${C.surfaceHover}}
  .search-result-lbl{font-size:11px;color:${C.textMuted};overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .search-result-ctx{font-size:9px;color:${C.textDim};margin-top:2px;font-family:'JetBrains Mono',monospace}
  .search-hl{color:${C.accent};font-weight:600}

  /* QUIZ MODE */
  .quiz-overlay{position:fixed;inset:0;background:#000000cc;z-index:200;display:flex;align-items:center;justify-content:center;padding:20px;animation:rise 0.2s ease}
  .quiz-card{background:${C.surface};border:1px solid ${C.accent}44;border-radius:18px;padding:32px;max-width:560px;width:100%;display:flex;flex-direction:column;gap:18px}
  .quiz-header{display:flex;align-items:center;justify-content:space-between}
  .quiz-title{font-size:13px;font-weight:700;color:${C.accent};font-family:'JetBrains Mono',monospace;letter-spacing:1px;text-transform:uppercase}
  .quiz-close{background:none;border:none;color:${C.textDim};cursor:pointer;font-size:18px;line-height:1}
  .quiz-close:hover{color:${C.red}}
  .quiz-q{font-size:16px;font-weight:700;color:${C.text};line-height:1.5}
  .quiz-options{display:flex;flex-direction:column;gap:8px}
  .quiz-opt{padding:12px 16px;border-radius:10px;border:1px solid ${C.border};background:${C.bg};color:${C.textMuted};font-size:13px;cursor:pointer;transition:all 0.15s;text-align:left}
  .quiz-opt:hover:not(:disabled){border-color:${C.accent};color:${C.text};background:${C.accentGlow}}
  .quiz-opt.correct{border-color:${C.green};background:${C.greenDim};color:${C.green};font-weight:600}
  .quiz-opt.wrong{border-color:${C.red};background:#1a080888;color:${C.red}}
  .quiz-opt:disabled{cursor:default}
  .quiz-feedback{font-size:13px;padding:10px 14px;border-radius:8px;font-family:'JetBrains Mono',monospace}
  .quiz-feedback.ok{background:${C.greenDim};color:${C.green};border:1px solid ${C.green}44}
  .quiz-feedback.no{background:#1a080888;color:${C.red};border:1px solid ${C.red}44}
  .quiz-next{background:${C.accent};color:white;border:none;border-radius:9px;padding:10px 20px;font-size:13px;font-weight:700;cursor:pointer;align-self:flex-end}
  .quiz-score{font-size:28px;font-weight:800;text-align:center;color:${C.green};font-family:'JetBrains Mono',monospace}
  .quiz-score-lbl{font-size:13px;color:${C.textMuted};text-align:center}

  /* BOOKMARKS */
  .bk-item{padding:7px 10px;border-radius:7px;cursor:pointer;transition:background 0.12s;margin-bottom:2px;display:flex;align-items:center;gap:8px;border:1px solid ${C.orange}22;background:${C.orange}05}
  .bk-item:hover{background:${C.orange}12}
  .bk-dot{width:6px;height:6px;border-radius:50%;background:${C.orange};flex-shrink:0}
  .bk-lbl{font-size:11px;color:${C.textMuted};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
  .bk-rm{font-size:11px;color:${C.textDim};background:none;border:none;cursor:pointer;flex-shrink:0;line-height:1}
  .bk-rm:hover{color:${C.red}}

  /* SHORTCUTS HINT */
  .shortcuts{background:${C.surface};border:1px solid ${C.border};border-radius:10px;padding:10px 14px}
  .shortcut-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:5px}
  .shortcut-key{font-size:10px;font-family:'JetBrains Mono',monospace;background:${C.bg};border:1px solid ${C.border};border-radius:4px;padding:1px 6px;color:${C.textMuted}}
  .shortcut-lbl{font-size:10px;color:${C.textDim}}

  .export-btn{width:100%;padding:9px;border-radius:10px;background:${C.accentGlow};border:1px solid ${C.accent}44;color:${C.accentHover};font-size:12px;font-family:'JetBrains Mono',monospace;cursor:pointer;transition:all 0.15s;text-align:center}
  .export-btn:hover{background:${C.accent};color:white}
  ::-webkit-scrollbar{width:3px}
  ::-webkit-scrollbar-thumb{background:${C.border};border-radius:2px}

  .share-overlay{position:fixed;inset:0;background:#000000dd;z-index:300;display:flex;align-items:center;justify-content:center;padding:20px;animation:rise 0.2s ease}
  .share-modal{background:${C.surface};border:1px solid ${C.accent}44;border-radius:18px;padding:24px;max-width:540px;width:100%;display:flex;flex-direction:column;gap:16px;max-height:90vh;overflow-y:auto}
  .share-modal-hdr{display:flex;align-items:center;justify-content:space-between}
  .share-modal-title{font-size:13px;font-weight:700;color:${C.accent};font-family:'JetBrains Mono',monospace;letter-spacing:1px;text-transform:uppercase}
  .share-close{background:none;border:none;color:${C.textDim};cursor:pointer;font-size:18px;line-height:1}
  .share-close:hover{color:${C.red}}
  .share-tabs{display:flex;gap:6px}
  .share-tab{flex:1;padding:7px;border-radius:8px;font-size:11px;font-family:'JetBrains Mono',monospace;cursor:pointer;transition:all 0.15s;text-align:center;border:1px solid ${C.border};color:${C.textMuted};background:transparent}
  .share-tab.active{background:${C.accentGlow};border-color:${C.accent};color:${C.accentHover}}
  .share-card-preview{border-radius:14px;overflow:hidden;border:1px solid ${C.accent}33}
  .share-card-inner{padding:24px;background:linear-gradient(135deg,#0d0d1a 0%,#13102a 100%)}
  .share-card-tag{font-size:10px;font-family:'JetBrains Mono',monospace;color:${C.accent};letter-spacing:2px;text-transform:uppercase;margin-bottom:12px;opacity:0.8}
  .share-card-topic{font-size:20px;font-weight:800;color:${C.text};margin-bottom:8px;line-height:1.25}
  .share-card-answer{font-size:12px;color:${C.textMuted};line-height:1.7;margin-bottom:14px}
  .share-card-concepts{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:16px}
  .share-card-chip{font-size:10px;font-family:'JetBrains Mono',monospace;background:${C.accentGlow};border:1px solid ${C.accent}44;color:${C.accentHover};padding:3px 9px;border-radius:20px}
  .share-card-chip.done{background:${C.greenDim};border-color:${C.green}44;color:${C.green}}
  .share-card-footer{display:flex;align-items:center;justify-content:space-between;border-top:1px solid ${C.border};padding-top:12px}
  .share-card-stats{display:flex;gap:14px}
  .share-card-stat{font-size:10px;font-family:'JetBrains Mono',monospace;color:${C.textDim}}
  .share-card-stat strong{color:${C.text}}
  .share-card-brand{font-size:11px;font-weight:700;color:${C.accent};font-family:'JetBrains Mono',monospace;letter-spacing:1px}
  .share-actions{display:flex;gap:8px}
  .share-action-btn{flex:1;padding:9px 14px;border-radius:9px;font-size:12px;font-family:'JetBrains Mono',monospace;cursor:pointer;transition:all 0.15s;text-align:center;border:1px solid;font-weight:600}
  .share-copy-btn{background:${C.accentGlow};border-color:${C.accent}44;color:${C.accentHover}}
  .share-copy-btn:hover{background:${C.accent};color:white;border-color:${C.accent}}
  .share-copy-btn.copied{background:${C.greenDim};border-color:${C.green}44;color:${C.green}}
  .share-md-btn{background:transparent;border-color:${C.border};color:${C.textMuted}}
  .share-md-btn:hover{border-color:${C.accent};color:${C.accent}}
  .md-textarea{width:100%;background:${C.bg};border:1px solid ${C.border};border-radius:8px;padding:12px;font-size:11px;font-family:'JetBrains Mono',monospace;color:${C.textMuted};resize:none;outline:none;height:180px;line-height:1.6}
  .summary-card{background:linear-gradient(135deg,${C.accent}12,${C.accentGlow});border:1px solid ${C.accent}33;border-radius:12px;padding:16px;animation:rise 0.3s ease}
  .summary-hdr{font-size:10px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:${C.accent};font-family:'JetBrains Mono',monospace;margin-bottom:10px}
  .summary-txt{font-size:13px;color:${C.textMuted};line-height:1.7}
  .copy-toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:${C.green};color:${C.bg};font-size:12px;font-family:'JetBrains Mono',monospace;font-weight:600;padding:8px 20px;border-radius:20px;z-index:400;animation:rise 0.2s ease;pointer-events:none}
  .copy-toast.warn{background:${C.yellow};color:#0a0800}
`;

async function fetchAnswer(question, context, apiKey) {
  const res = await fetch(`${SERVER}/api/answer`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({question,context,apiKey}) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Server error");
  return data.answer;
}
async function fetchConcepts(answer, topic, apiKey) {
  const res = await fetch(`${SERVER}/api/concepts`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({answer,topic,apiKey}) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Server error");
  return data.concepts || [];
}

function AnswerText({ text, concepts, explored, onTermClick }) {
  if (!concepts.length) return <span>{text}</span>;
  const sorted = [...concepts].sort((a,b)=>b.length-a.length);
  const regex = new RegExp(`(${sorted.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")})`, "gi");
  return (<>{text.split(regex).map((part,i)=>{
    const match = sorted.find(t=>t.toLowerCase()===part.toLowerCase());
    if (match) { const done=explored.has(match.toLowerCase()); return <span key={i} className={`term${done?" done":""}`} onClick={()=>onTermClick(match)} title={done?"Explored":"Click to explore: "+match}>{part}</span>; }
    return <span key={i}>{part}</span>;
  })}</>);
}

// ── QUIZ GENERATOR ────────────────────────────────────────────────
function generateQuiz(nodes) {
  if (nodes.length < 2) return [];
  const questions = [];
  nodes.forEach(node => {
    if (!node.concepts.length) return;
    const concept = pick(node.concepts);
    const correctAnswer = node.answer.slice(0, 120) + (node.answer.length > 120 ? "…" : "");
    const wrongNodes = nodes.filter(n => n.id !== node.id);
    if (wrongNodes.length < 2) return;
    const wrongs = wrongNodes.sort(()=>Math.random()-0.5).slice(0,3).map(n=>n.answer.slice(0,120)+"…");
    const options = [...wrongs, correctAnswer].sort(()=>Math.random()-0.5);
    questions.push({ question: `Which best describes "${concept}"?`, options, correct: correctAnswer, topic: node.label });
  });
  return questions.slice(0, 5);
}

export default function App() {
  const [apiKey, setApiKey]         = useState("");
  const [keyInput, setKeyInput]     = useState("");
  const [keySaved, setKeySaved]     = useState(false);
  const [query, setQuery]           = useState("");
  const [loading, setLoading]       = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [error, setError]           = useState("");
  const [nodes, setNodes]           = useState([]);
  const [activeId, setActiveId]     = useState(null);
  const [explored, setExplored]     = useState(new Set());
  const [notes, setNotes]           = useState({});
  const [noteOpen, setNoteOpen]     = useState(null);
  const [understood, setUnderstood] = useState(new Set());
  const [encouragement, setEncouragement] = useState("");
  const [history, setHistory] = useState(()=>{ try{return JSON.parse(localStorage.getItem(HISTORY_KEY)||"[]")}catch{return []} });

  // NEW FEATURE STATES
  const [fontSize, setFontSize]   = useState(()=>parseInt(localStorage.getItem(FONT_KEY)||"14"));
  const [sessionSecs, setSessionSecs] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [conceptSearch, setConceptSearch] = useState("");
  const [quizOpen, setQuizOpen]   = useState(false);
  const [quizQs, setQuizQs]       = useState([]);
  const [quizIdx, setQuizIdx]     = useState(0);
  const [quizAns, setQuizAns]     = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone]   = useState(false);
  const [bookmarks, setBookmarks] = useState(()=>{ try{return JSON.parse(localStorage.getItem(BOOKMARKS_KEY)||"[]")}catch{return []} });

  // SOCIAL FEATURE STATES
  const [shareOpen, setShareOpen]           = useState(false);
  const [shareTab, setShareTab]             = useState("card");
  const [shareCopied, setShareCopied]       = useState(false);
  const [summaryTxt, setSummaryTxt]         = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [toast, setToast]                   = useState("");
  const toastTimer                          = useRef(null);

  const encourageTimer = useRef(null);
  const loadingTimer   = useRef(null);
  const timerRef       = useRef(null);
  const searchRef      = useRef(null);
  const active = nodes.find(n=>n.id===activeId)||null;

  // Timer
  useEffect(()=>{
    if (timerActive) { timerRef.current = setInterval(()=>setSessionSecs(s=>s+1),1000); }
    else clearInterval(timerRef.current);
    return ()=>clearInterval(timerRef.current);
  },[timerActive]);

  // Font size persist
  useEffect(()=>{ localStorage.setItem(FONT_KEY, fontSize); },[fontSize]);

  // Keyboard shortcuts
  useEffect(()=>{
    const handler = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key === "/" ) { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === "+" || e.key === "=") setFontSize(f=>Math.min(f+1,20));
      if (e.key === "-") setFontSize(f=>Math.max(f-1,11));
      if (e.key === "q" && nodes.length>=2) openQuiz();
      if (e.key === "Escape") { setQuizOpen(false); setConceptSearch(""); }
    };
    window.addEventListener("keydown", handler);
    return ()=>window.removeEventListener("keydown", handler);
  // eslint-disable-next-line
  },[nodes]);

  const allConcepts    = nodes.flatMap(n=>n.concepts.map(c=>c.toLowerCase()));
  const uniqueConcepts = [...new Set(allConcepts)];
  const exploredCount  = uniqueConcepts.filter(c=>explored.has(c)).length;
  const pct = uniqueConcepts.length>0?Math.round((exploredCount/uniqueConcepts.length)*100):0;

  const showEncouragement=(depth)=>{
    const msg=DEPTH_ENCOURAGEMENTS[Math.min(depth,DEPTH_ENCOURAGEMENTS.length-1)];
    if(!msg)return;
    setEncouragement(msg);
    clearTimeout(encourageTimer.current);
    encourageTimer.current=setTimeout(()=>setEncouragement(""),3500);
  };
  const startLoadingMsgs=()=>{ setLoadingMsg(pick(LOADING_MSGS)); loadingTimer.current=setInterval(()=>setLoadingMsg(pick(LOADING_MSGS)),2200); };
  const stopLoadingMsgs=()=>clearInterval(loadingTimer.current);
  const saveKey=()=>{ const k=keyInput.trim(); if(k){setApiKey(k);setKeySaved(true);setError("");} };

  const explore = useCallback(async(question,label,parent=null)=>{
    if(!apiKey){setError("Enter your Groq API key first.");return;}
    setError("");setLoading(true);startLoadingMsgs();
    if(!timerActive){setTimerActive(true);}
    try{
      const answer=await fetchAnswer(question,parent?.label||"",apiKey);
      const concepts=await fetchConcepts(answer,question,apiKey);
      const node={id:Date.now().toString(),question,label:label||question,answer,concepts,parentId:parent?.id||null,depth:parent?parent.depth+1:0,timestamp:new Date().toLocaleTimeString()};
      setNodes(prev=>parent?[...prev,node]:[node]);
      setActiveId(node.id);
      if(!parent){
        setExplored(new Set());setUnderstood(new Set());setNotes({});setNoteOpen(null);
        const entry={question:label||question,time:new Date().toLocaleTimeString()};
        setHistory(prev=>{const next=[entry,...prev].slice(0,8);localStorage.setItem(HISTORY_KEY,JSON.stringify(next));return next;});
      }
      showEncouragement(node.depth);
    }catch(e){setError(e.message||"Something went wrong. Is the server running on port 3001?");}
    finally{setLoading(false);stopLoadingMsgs();}
  // eslint-disable-next-line
  },[apiKey,timerActive]);

  const handleSearch=(q)=>{const question=(q||query).trim();if(question)explore(question,question,null);};
  const handleTerm=(term)=>{if(loading||!active)return;setExplored(prev=>new Set([...prev,term.toLowerCase()]));explore(`What is "${term}" in the context of ${active.label}?`,term,active);};
  const toggleUnderstood=(id)=>setUnderstood(prev=>{const s=new Set(prev);s.has(id)?s.delete(id):s.add(id);return s;});
  const updateNote=(id,text)=>setNotes(prev=>({...prev,[id]:text}));
  const allNotes=Object.entries(notes).filter(([,v])=>v.trim());



  // QUIZ
  const openQuiz=()=>{
    const qs=generateQuiz(nodes);
    if(!qs.length)return;
    setQuizQs(qs);setQuizIdx(0);setQuizAns(null);setQuizScore(0);setQuizDone(false);setQuizOpen(true);
  };
  const handleQuizAnswer=(opt)=>{
    if(quizAns)return;
    setQuizAns(opt);
    if(opt===quizQs[quizIdx].correct)setQuizScore(s=>s+1);
  };
  const nextQuestion=()=>{
    if(quizIdx+1>=quizQs.length){setQuizDone(true);}
    else{setQuizIdx(i=>i+1);setQuizAns(null);}
  };

  // BOOKMARKS
  const toggleBookmark=(term)=>{
    setBookmarks(prev=>{
      const exists=prev.find(b=>b.term===term);
      const next=exists?prev.filter(b=>b.term!==term):[...prev,{term,context:active?.label||"",time:new Date().toLocaleTimeString()}];
      localStorage.setItem(BOOKMARKS_KEY,JSON.stringify(next));
      return next;
    });
  };
  const isBookmarked=(term)=>bookmarks.some(b=>b.term===term);

  // CONCEPT SEARCH
  const searchResults = conceptSearch.trim().length>1
    ? nodes.flatMap(n=>n.concepts.filter(c=>c.toLowerCase().includes(conceptSearch.toLowerCase())).map(c=>({concept:c,node:n})))
    : [];

  // TREE + BREADCRUMB
  const buildPath=(id)=>{const path=[];let cur=nodes.find(n=>n.id===id);while(cur){path.unshift(cur);cur=nodes.find(n=>n.id===cur.parentId);}return path;};
  const crumbs=active?buildPath(active.id):[];
  const buildTree=()=>{const out=[];const visit=(pid,d)=>nodes.filter(n=>n.parentId===pid).forEach(n=>{out.push({...n,td:d});visit(n.id,d+1);});nodes.filter(n=>!n.parentId).forEach(r=>{out.push({...r,td:0});visit(r.id,1);});return out;};

  // EXPORT
  const exportSession=()=>{
    if(!nodes.length)return;
    const root=nodes.find(n=>!n.parentId);
    let txt=`RUE — Session Export\nTopic: ${root?.label}\nDuration: ${fmt(sessionSecs)}\nDate: ${new Date().toLocaleString()}\n${"─".repeat(50)}\n\n`;
    buildTree().forEach(n=>{
      const indent="  ".repeat(n.td);
      txt+=`${indent}[Depth ${n.depth}] ${n.label}\n${indent}${n.answer}\n`;
      if(notes[n.id])txt+=`${indent}📝 Note: ${notes[n.id]}\n`;
      if(understood.has(n.id))txt+=`${indent}✓ Understood\n`;
      txt+="\n";
    });
    if(bookmarks.length){txt+=`\nBookmarked terms:\n`;bookmarks.forEach(b=>txt+=`  • ${b.term} (from: ${b.context})\n`);}
    const a=Object.assign(document.createElement("a"),{href:URL.createObjectURL(new Blob([txt],{type:"text/plain"})),download:`rue-${(root?.label||"session").slice(0,20).replace(/\s+/g,"-")}.txt`});
    a.click();
  };

  const allCurrentExplored=active&&active.concepts.length>0&&active.concepts.every(c=>explored.has(c.toLowerCase()));
  const EXAMPLES=["What is LIME in AI?","How does blockchain work?","What is gradient descent?","Explain transformer architecture"];

  // ── TOAST helper ───────────────────────────────────────────────
  const showToast=(msg,warn=false)=>{
    setToast({msg,warn});
    clearTimeout(toastTimer.current);
    toastTimer.current=setTimeout(()=>setToast(""),2200);
  };

  // ── FEATURE 1: Generate AI learning summary ────────────────────
  const generateSummary=async()=>{
    if(!nodes.length||!apiKey)return;
    setSummaryLoading(true); setSummaryTxt("");
    const tree=buildTree();
    const context=tree.map(n=>`[${n.label}]: ${n.answer}`).join("\n\n");
    try{
      const res=await fetch(`${SERVER}/api/answer`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
        question:`Based on this learning session, write a single paragraph (4-5 sentences) that weaves together all these concepts into one coherent explanation, as if the student is now explaining what they learned to a friend. Write in second person ("You learned that..."). Keep it warm, clear, and celebratory.`,
        context, apiKey
      })});
      const data=await res.json();
      setSummaryTxt(data.answer||"");
    }catch(e){setSummaryTxt("Could not generate summary.");}
    finally{setSummaryLoading(false);}
  };

  // ── FEATURE 2: Build markdown for copying ─────────────────────
  const buildMarkdown=()=>{
    if(!nodes.length)return "";
    const root=nodes.find(n=>!n.parentId);
    const tree=buildTree();
    let md=`# 🧠 I explored: ${root?.label}\n\n`;
    md+=`> Studied with **RUE — Recursive Understanding Engine**  \n`;
    md+=`> ${new Date().toLocaleDateString()} · ${fmt(sessionSecs)} session · ${exploredCount} concepts explored\n\n`;
    md+=`---\n\n`;
    tree.forEach(n=>{
      const hashes="#".repeat(Math.min(n.depth+2,4));
      md+=`${hashes} ${n.label}\n\n${n.answer}\n\n`;
      if(n.concepts.length){md+=`**Concepts:** ${n.concepts.map(c=>`\`${c}\``).join(", ")}\n\n`;}
      if(notes[n.id]){md+=`> 📝 *${notes[n.id]}*\n\n`;}
    });
    if(summaryTxt){md+=`---\n\n## 💡 What I learned\n\n${summaryTxt}\n\n`;}
    md+=`---\n*Built with [RUE](https://github.com/) — Recursive Understanding Engine*`;
    return md;
  };

  // ── FEATURE 3: Copy text to clipboard with toast ──────────────
  const copyToClipboard=async(text,label="Copied!")=>{
    try{
      await navigator.clipboard.writeText(text);
      setShareCopied(true);
      showToast(label);
      setTimeout(()=>setShareCopied(false),2000);
    }catch{showToast("Copy failed — try selecting manually",true);}
  };

  // ── FEATURE 4: Copy shareable tweet/post text ─────────────────
  const buildSocialPost=()=>{
    const root=nodes.find(n=>!n.parentId);
    const allC=nodes.flatMap(n=>n.concepts).slice(0,5);
    return `🧠 Just explored "${root?.label}" recursively using RUE!\n\nI went ${active?.depth??0} levels deep and uncovered concepts like: ${allC.join(", ")}.\n\n${pct}% of concepts explored in ${fmt(sessionSecs)}.\n\n#Learning #RUE #StudentLife #RecursiveUnderstanding`;
  };

  // Open share modal and auto-generate summary
  const openShare=()=>{
    setShareOpen(true);
    setShareTab("card");
    if(!summaryTxt&&nodes.length>1)generateSummary();
  };

  return (
    <>
      <style>{STYLES(fontSize)}</style>
      <div className="app">

        {/* HEADER */}
        <div className="hdr">
          <div className="hdr-logo">🔍</div>
          <div>
            <div className="hdr-name">RUE — Recursive Understanding Engine</div>
            <div className="hdr-sub">HackMarch 2.0 · BuilderThinking · Groq + Llama 3.3 70B</div>
          </div>
          <div className="hdr-right">
            {timerActive && <div className="hdr-timer">⏱ {fmt(sessionSecs)}</div>}
            {nodes.length>=2 && <button className="hdr-btn" onClick={openQuiz}>🧪 Quiz me</button>}
            {nodes.length>0 && <button className="hdr-btn" onClick={openShare} style={{borderColor:"#6c63ff55",color:"#8b85ff"}}>↗ Share</button>}
            {nodes.length>0 && <button className="hdr-btn" onClick={exportSession}>↓ Export</button>}
            <div className="hdr-pill">LOCAL · FREE</div>
          </div>
        </div>

        {/* PROGRESS BAR */}
        {nodes.length>0&&(
          <div className="progress-bar-wrap">
            <span className="progress-lbl">Understanding meter</span>
            <div className="progress-track"><div className="progress-fill" style={{width:`${pct}%`}}/></div>
            <span className="progress-pct">{pct}%</span>
          </div>
        )}

        {/* API KEY */}
        {!keySaved?(
          <div className="api-bar">
            <span className="api-label">🔑 Groq API Key:</span>
            <input className="api-field" type="password" placeholder="Paste your key from console.groq.com" value={keyInput} onChange={e=>setKeyInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&saveKey()}/>
            <button className="api-btn" onClick={saveKey}>Connect</button>
          </div>
        ):(
          <div className="api-bar ok">
            <span className="api-label">✓ Groq connected — Llama 3.3 70B ready</span>
            <span className="api-change" onClick={()=>{setKeySaved(false);setApiKey("");}}>change key</span>
          </div>
        )}

        {/* LAYOUT */}
        <div className="layout">
          <div className="left">

            {/* Search */}
            <div className="search-box">
              <div className="search-lbl">Ask anything to explore</div>
              <div className="search-row">
                <input className="search-inp" placeholder='e.g. "What is LIME in AI?"' value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleSearch()}/>
                <button className="search-go" disabled={loading} onClick={()=>handleSearch()}>{loading?"…":"Explore →"}</button>
              </div>
              <div className="examples">{EXAMPLES.map(ex=><button key={ex} className="ex-chip" onClick={()=>{setQuery(ex);handleSearch(ex);}}>{ex}</button>)}</div>
            </div>

            {encouragement&&<div className="encourage"><span style={{fontSize:16}}>✨</span>{encouragement}</div>}

            {/* Breadcrumb */}
            {crumbs.length>1&&(
              <div className="crumb">
                {crumbs.map((n,i)=>{const d=n.label||n.question;return(
                  <span key={n.id} style={{display:"flex",alignItems:"center",gap:5}}>
                    {i>0&&<span className="crumb-sep">›</span>}
                    <span className={`crumb-item${n.id===activeId?" cur":""}`} onClick={()=>setActiveId(n.id)}>{d.length>26?d.slice(0,26)+"…":d}</span>
                  </span>
                );})}
              </div>
            )}

            {loading&&!active&&<div className="card"><div className="loading"><div className="spin"/>{loadingMsg}</div></div>}
            {!loading&&!active&&!error&&(
              <div className="empty">
                <div className="empty-ico">🧠</div>
                <div className="empty-h">Start your exploration</div>
                <div className="empty-p">Ask any question. Concepts become clickable. Press <strong>/</strong> to search, <strong>Q</strong> to quiz, <strong>+/-</strong> to resize text.</div>
              </div>
            )}
            {error&&!active&&<div className="err-box" style={{margin:0}}>⚠ {error}</div>}

            {allCurrentExplored&&!loading&&(
              <div className="completion-banner">
                <span className="completion-ico">🎉</span>
                <div>
                  <div className="completion-title">All concepts explored at this level!</div>
                  <div className="completion-sub">Press Q to test yourself, or go deeper.</div>
                </div>
              </div>
            )}

            {/* ANSWER CARD */}
            {active&&(
              <div className="card">
                <div className="card-head">
                  <div className="card-topic">{active.label||active.question}</div>
                  <div className="card-badges">
                    {/* Bookmark current concept */}
                    <button className={`card-icon-btn${isBookmarked(active.label)?" bk-active":""}`}
                      onClick={()=>toggleBookmark(active.label)} title="Bookmark this concept">
                      {isBookmarked(active.label)?"🔖":"🔖"}
                    </button>
                    <button className={`card-icon-btn${noteOpen===active.id?" active":""}`}
                      onClick={()=>setNoteOpen(noteOpen===active.id?null:active.id)} title="Add a note">📝</button>
                    <div className="card-depth">depth {active.depth}</div>
                  </div>
                </div>

                <div className="card-body">
                  <div className="answer-txt">
                    <AnswerText text={active.answer} concepts={active.concepts} explored={explored} onTermClick={handleTerm}/>
                  </div>
                  {loading&&<div className="loading" style={{padding:"12px 0 0"}}><div className="spin"/>{loadingMsg}</div>}
                </div>

                {noteOpen===active.id&&(
                  <div className="note-box">
                    <div className="note-lbl">Your note — "{active.label}"</div>
                    <textarea className="note-inp" autoFocus placeholder="Write what you understood, what confused you, or your own example…" value={notes[active.id]||""} onChange={e=>updateNote(active.id,e.target.value)}/>
                  </div>
                )}

                {error&&<div className="err-box">⚠ {error}</div>}

                {/* Action row: Understood only */}
                <div className="action-row">
                  <button className={`action-btn understood-btn${understood.has(active.id)?" marked":""}`}
                    onClick={()=>!understood.has(active.id)&&toggleUnderstood(active.id)}>
                    {understood.has(active.id)?"✓ Understood!":"✓ I understand this"}
                  </button>
                </div>

                {active.concepts.length>0&&(
                  <div className="concepts-bar">
                    <div className="cb-lbl">Concepts to explore</div>
                    <div className="chips">
                      {active.concepts.map(c=>(
                        <span key={c} className={`chip${explored.has(c.toLowerCase())?" done":""}`}
                          onClick={()=>!loading&&handleTerm(c)}>
                          {explored.has(c.toLowerCase())?"✓ ":""}{c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT PANEL */}
          <div className="right">

            {/* Stats */}
            <div className="stats">
              {[[exploredCount,"Explored"],[active?.depth??0,"Depth"],[understood.size,"Understood"],[pct+"%","Progress"]].map(([n,l])=>(
                <div className="stat" key={l}><div className="stat-n">{n}</div><div className="stat-l">{l}</div></div>
              ))}
            </div>

            {/* Concept Search */}
            <div className="panel-card">
              <div className="panel-hdr"><span>Concept Search</span><span style={{fontSize:9,color:C.textDim,fontFamily:"monospace"}}>press /</span></div>
              <div className="panel-search">
                <input ref={searchRef} className="panel-search-inp" placeholder="Search across all concepts…" value={conceptSearch} onChange={e=>setConceptSearch(e.target.value)}/>
              </div>
              {conceptSearch.trim().length>1&&(
                <div style={{padding:"6px",maxHeight:160,overflowY:"auto"}}>
                  {searchResults.length===0
                    ?<div style={{padding:10,textAlign:"center",fontSize:11,color:C.textDim,fontFamily:"monospace"}}>No results</div>
                    :searchResults.map(({concept,node},i)=>(
                      <div key={i} className="search-result" onClick={()=>{setActiveId(node.id);setConceptSearch("");}}>
                        <div className="search-result-lbl">
                          {concept.split(new RegExp(`(${conceptSearch})`, "gi")).map((p,j)=>
                            p.toLowerCase()===conceptSearch.toLowerCase()
                              ?<span key={j} className="search-hl">{p}</span>
                              :<span key={j}>{p}</span>
                          )}
                        </div>
                        <div className="search-result-ctx">in: {node.label}</div>
                      </div>
                    ))
                  }
                </div>
              )}
            </div>

            {/* Tree */}
            <div className="panel-card">
              <div className="panel-hdr">
                <span>Exploration Tree</span>
                {nodes.length>0&&<button className="panel-hdr-action" onClick={()=>{setNodes([]);setActiveId(null);setExplored(new Set());setUnderstood(new Set());setNotes({});setNoteOpen(null);setTimerActive(false);setSessionSecs(0);}}>reset</button>}
              </div>
              <div className="tree-body">
                {buildTree().length===0
                  ?<div style={{padding:14,textAlign:"center",color:C.textDim,fontSize:11,fontFamily:"monospace"}}>Tree grows as you explore</div>
                  :buildTree().map(n=>{const lbl=n.label||n.question;const dotCls=n.depth===0?"root":understood.has(n.id)?"ok":"";return(
                    <div key={n.id} className={`t-node${n.id===activeId?" cur":""}`} onClick={()=>setActiveId(n.id)}>
                      {Array.from({length:n.td}).map((_,i)=><div key={i} className="t-ind"/>)}
                      <div className={`t-dot${dotCls?" "+dotCls:""}`}/>
                      <div className="t-lbl">{understood.has(n.id)?"✓ ":""}{lbl.slice(0,22)}{lbl.length>22?"…":""}</div>
                    </div>
                  );})
                }
              </div>
            </div>

            {/* Bookmarks */}
            {bookmarks.length>0&&(
              <div className="panel-card">
                <div className="panel-hdr">
                  <span>Bookmarks</span>
                  <button className="panel-hdr-action" onClick={()=>{setBookmarks([]);localStorage.removeItem(BOOKMARKS_KEY);}}>clear</button>
                </div>
                <div style={{padding:"6px",maxHeight:150,overflowY:"auto"}}>
                  {bookmarks.map((b,i)=>(
                    <div key={i} className="bk-item" onClick={()=>{setQuery(b.term);handleSearch(b.term);}}>
                      <div className="bk-dot"/>
                      <div className="bk-lbl">{b.term}</div>
                      <button className="bk-rm" onClick={e=>{e.stopPropagation();toggleBookmark(b.term);}}>✕</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            <div className="panel-card">
              <div className="panel-hdr">
                <span>Your Notes</span>
                {allNotes.length>0&&<button className="panel-hdr-action" onClick={()=>setNotes({})}>clear</button>}
              </div>
              <div className="notes-body">
                {allNotes.length===0
                  ?<div className="notes-empty">Click 📝 on any card to add a note</div>
                  :allNotes.map(([id,text])=>{const node=nodes.find(n=>n.id===id);return(
                    <div key={id} className="note-item" onClick={()=>{setActiveId(id);setNoteOpen(id);}}>
                      <div className="note-item-topic">{node?.label||"Note"}</div>
                      <div className="note-item-txt">{text.slice(0,80)}{text.length>80?"…":""}</div>
                    </div>
                  );})
                }
              </div>
            </div>

            {/* History */}
            {history.length>0&&(
              <div className="panel-card">
                <div className="panel-hdr">
                  <span>Recent Sessions</span>
                  <button className="panel-hdr-action" onClick={()=>{setHistory([]);localStorage.removeItem(HISTORY_KEY);}}>clear</button>
                </div>
                <div className="hist-body">
                  {history.map((h,i)=>(
                    <div key={i} className="hist-item" onClick={()=>{setQuery(h.question);handleSearch(h.question);}}>
                      <div className="hist-q">{h.question}</div>
                      <div className="hist-meta">{h.time}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Font size control */}
            <div className="panel-card">
              <div className="panel-hdr"><span>Text Size</span><span style={{fontSize:9,color:C.textDim,fontFamily:"monospace"}}>+/- keys</span></div>
              <div className="font-ctrl">
                <span className="font-lbl">Reading size</span>
                <button className="font-btn" onClick={()=>setFontSize(f=>Math.max(f-1,11))}>−</button>
                <span className="font-val">{fontSize}</span>
                <button className="font-btn" onClick={()=>setFontSize(f=>Math.min(f+1,20))}>+</button>
              </div>
            </div>

            {/* Keyboard shortcuts */}
            <div className="shortcuts">
              <div style={{fontSize:9,letterSpacing:2,textTransform:"uppercase",color:C.textDim,fontFamily:"monospace",marginBottom:8}}>Shortcuts</div>
              {[["/","Focus concept search"],["Q","Quiz yourself"],["+ / −","Resize text"],["Esc","Close quiz"]].map(([k,l])=>(
                <div key={k} className="shortcut-row">
                  <span className="shortcut-key">{k}</span>
                  <span className="shortcut-lbl">{l}</span>
                </div>
              ))}
            </div>

            {/* Export */}
            {nodes.length>0&&<button className="export-btn" onClick={exportSession}>↓ Export session as .txt</button>}
          </div>
        </div>
      </div>

      {/* QUIZ MODAL */}
      {quizOpen&&(
        <div className="quiz-overlay" onClick={e=>{if(e.target.classList.contains("quiz-overlay"))setQuizOpen(false);}}>
          <div className="quiz-card">
            <div className="quiz-header">
              <div className="quiz-title">{quizDone?"Quiz Complete":"Quiz Yourself"} {!quizDone&&`· ${quizIdx+1}/${quizQs.length}`}</div>
              <button className="quiz-close" onClick={()=>setQuizOpen(false)}>✕</button>
            </div>
            {quizDone?(
              <>
                <div className="quiz-score">{quizScore}/{quizQs.length}</div>
                <div className="quiz-score-lbl">{quizScore===quizQs.length?"Perfect! You've truly understood the concepts.":quizScore>quizQs.length/2?"Good progress! Keep exploring deeper.":"Keep going — understanding builds with repetition."}</div>
                <button className="quiz-next" onClick={()=>{openQuiz();}}>Try Again</button>
              </>
            ):(
              <>
                <div style={{fontSize:10,color:C.textDim,fontFamily:"monospace"}}>Topic: {quizQs[quizIdx]?.topic}</div>
                <div className="quiz-q">{quizQs[quizIdx]?.question}</div>
                <div className="quiz-options">
                  {quizQs[quizIdx]?.options.map((opt,i)=>{
                    let cls="quiz-opt";
                    if(quizAns){if(opt===quizQs[quizIdx].correct)cls+=" correct";else if(opt===quizAns&&opt!==quizQs[quizIdx].correct)cls+=" wrong";}
                    return <button key={i} className={cls} disabled={!!quizAns} onClick={()=>handleQuizAnswer(opt)}>{opt}</button>;
                  })}
                </div>
                {quizAns&&(
                  <>
                    <div className={`quiz-feedback${quizAns===quizQs[quizIdx].correct?" ok":" no"}`}>
                      {quizAns===quizQs[quizIdx].correct?"✓ Correct!":"✗ Not quite. The correct answer is highlighted above."}
                    </div>
                    <button className="quiz-next" onClick={nextQuestion}>{quizIdx+1<quizQs.length?"Next →":"See Score"}</button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ── SHARE MODAL ── */}
      {shareOpen&&(
        <div className="share-overlay" onClick={e=>{if(e.target.classList.contains("share-overlay"))setShareOpen(false);}}>
          <div className="share-modal">
            <div className="share-modal-hdr">
              <div className="share-modal-title">↗ Share your learning</div>
              <button className="share-close" onClick={()=>setShareOpen(false)}>✕</button>
            </div>

            {/* Tabs */}
            <div className="share-tabs">
              {[["card","🎴 Share Card"],["markdown","📄 Markdown"],["post","🐦 Social Post"],["summary","💡 AI Summary"]].map(([id,label])=>(
                <button key={id} className={`share-tab${shareTab===id?" active":""}`}
                  onClick={()=>{setShareTab(id);if(id==="summary"&&!summaryTxt)generateSummary();}}>
                  {label}
                </button>
              ))}
            </div>

            {/* TAB: SHARE CARD */}
            {shareTab==="card"&&(()=>{
              const root=nodes.find(n=>!n.parentId);
              const allC=[...new Set(nodes.flatMap(n=>n.concepts))].slice(0,8);
              return(
                <>
                  <div className="share-card-preview">
                    <div className="share-card-inner">
                      <div className="share-card-tag">🔍 RUE — Recursive Understanding Engine</div>
                      <div className="share-card-topic">{root?.label}</div>
                      <div className="share-card-answer">{root?.answer?.slice(0,200)}{root?.answer?.length>200?"…":""}</div>
                      <div className="share-card-concepts">
                        {allC.map(c=>(
                          <span key={c} className={`share-card-chip${explored.has(c.toLowerCase())?" done":""}`}>{explored.has(c.toLowerCase())?"✓ ":""}{c}</span>
                        ))}
                      </div>
                      <div className="share-card-footer">
                        <div className="share-card-stats">
                          <span className="share-card-stat"><strong>{nodes.length}</strong> nodes</span>
                          <span className="share-card-stat"><strong>{exploredCount}</strong> explored</span>
                          <span className="share-card-stat"><strong>{pct}%</strong> progress</span>
                          <span className="share-card-stat"><strong>{fmt(sessionSecs)}</strong> time</span>
                        </div>
                        <div className="share-card-brand">RUE</div>
                      </div>
                    </div>
                  </div>
                  <div style={{fontSize:11,color:C.textDim,fontFamily:"monospace",textAlign:"center"}}>
                    Screenshot this card to share on WhatsApp, Instagram, or LinkedIn
                  </div>
                  <div className="share-actions">
                    <button className={`share-action-btn share-copy-btn${shareCopied?" copied":""}`}
                      onClick={()=>copyToClipboard(buildMarkdown(),"Markdown copied!")}>
                      {shareCopied?"✓ Copied!":"📋 Copy as Markdown"}
                    </button>
                  </div>
                </>
              );
            })()}

            {/* TAB: MARKDOWN */}
            {shareTab==="markdown"&&(
              <>
                <div style={{fontSize:11,color:C.textMuted,fontFamily:"monospace",lineHeight:1.6}}>
                  Copy this into Notion, Obsidian, or any note-taking app. Your full exploration, beautifully formatted.
                </div>
                <textarea className="md-textarea" readOnly value={buildMarkdown()} onClick={e=>e.target.select()}/>
                <div className="share-actions">
                  <button className={`share-action-btn share-copy-btn${shareCopied?" copied":""}`}
                    onClick={()=>copyToClipboard(buildMarkdown(),"Markdown copied! Paste into Notion/Obsidian 🎉")}>
                    {shareCopied?"✓ Copied!":"📋 Copy to clipboard"}
                  </button>
                  <button className="share-action-btn share-md-btn" onClick={exportSession}>↓ Download .txt</button>
                </div>
              </>
            )}

            {/* TAB: SOCIAL POST */}
            {shareTab==="post"&&(
              <>
                <div style={{fontSize:11,color:C.textMuted,fontFamily:"monospace",lineHeight:1.6}}>
                  Ready-to-post text for Twitter/X, LinkedIn, or WhatsApp status. Show your classmates what you explored.
                </div>
                <textarea className="md-textarea" readOnly value={buildSocialPost()} onClick={e=>e.target.select()} style={{height:140}}/>
                <div className="share-actions">
                  <button className={`share-action-btn share-copy-btn${shareCopied?" copied":""}`}
                    onClick={()=>copyToClipboard(buildSocialPost(),"Post copied! Go share it 🚀")}>
                    {shareCopied?"✓ Copied!":"📋 Copy post text"}
                  </button>
                </div>
                <div style={{fontSize:11,color:C.textDim,fontFamily:"monospace",textAlign:"center"}}>
                  Paste this directly on Twitter/X · LinkedIn · WhatsApp
                </div>
              </>
            )}

            {/* TAB: AI SUMMARY */}
            {shareTab==="summary"&&(
              <>
                <div style={{fontSize:11,color:C.textMuted,fontFamily:"monospace",lineHeight:1.6}}>
                  AI-generated paragraph tying everything you learned into one clear story — written as if you're explaining it to a friend.
                </div>
                {summaryLoading?(
                  <div className="loading" style={{padding:"20px 0",justifyContent:"center"}}>
                    <div className="spin"/>Weaving your concepts together…
                  </div>
                ):summaryTxt?(
                  <>
                    <div className="summary-card">
                      <div className="summary-hdr">💡 What you learned</div>
                      <div className="summary-txt">{summaryTxt}</div>
                    </div>
                    <div className="share-actions">
                      <button className={`share-action-btn share-copy-btn${shareCopied?" copied":""}`}
                        onClick={()=>copyToClipboard(summaryTxt,"Summary copied!")}>
                        {shareCopied?"✓ Copied!":"📋 Copy summary"}
                      </button>
                      <button className="share-action-btn share-md-btn" onClick={generateSummary}>↺ Regenerate</button>
                    </div>
                  </>
                ):(
                  <button className="share-action-btn share-copy-btn" style={{border:"1px solid"}} onClick={generateSummary}>
                    ✨ Generate AI Summary
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* COPY TOAST */}
      {toast&&<div className={`copy-toast${toast.warn?" warn":""}`}>{toast.msg}</div>}
    </>
  );
}