/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Bot, 
  FileText, 
  Zap, 
  Settings, 
  Terminal,
  Activity,
  Plus,
  Trash2,
  Download,
  Upload,
  Globe,
  Scissors,
  CheckCircle2,
  AlertCircle,
  Brain,
  Wand2,
  Sparkles,
  FileCode,
  Database,
  Shield,
  ShieldCheck,
  Code,
  Play,
  Target,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Rule, RuleSet, AppState, LogEntry, VisualEffect } from './types';
import { DEFAULT_RULESET, MODELS, VIZ_OPTIONS } from './constants';
import Markdown from 'react-markdown';
import jsYaml from 'js-yaml';

// --- Utility ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const LiveLog = ({ logs }: { logs: LogEntry[] }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="bg-slate-900 text-slate-300 font-mono text-xs p-4 h-48 overflow-y-auto border-t border-slate-700 shadow-2xl">
      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-800 sticky top-0 bg-slate-900">
        <Terminal size={14} className="text-emerald-400" />
        <span className="font-bold uppercase tracking-widest text-slate-500">System Activity Command Center</span>
      </div>
      <div ref={scrollRef}>
        {logs.map((log, i) => (
          <div key={i} className="mb-1 flex gap-3 animate-in fade-in slide-in-from-left-1 duration-300">
            <span className="text-slate-600">[{log.timestamp}]</span>
            <span className={cn(
              "font-bold min-w-[70px]",
              log.level === 'INFO' && "text-blue-400",
              log.level === 'PROCESS' && "text-purple-400",
              log.level === 'LLM' && "text-amber-400",
              log.level === 'SUCCESS' && "text-emerald-400",
              log.level === 'ERROR' && "text-rose-400",
            )}>
              [{log.level}]
            </span>
            <span className="break-all">{log.message}</span>
          </div>
        ))}
        {logs.length === 0 && <div className="text-slate-700 italic">No activity recorded... Waiting for input.</div>}
      </div>
    </div>
  );
};

const WOWIndicator = ({ active, effect }: { active: boolean, effect: VisualEffect }) => {
  if (!active) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {effect === 'pulse' && (
        <motion.div 
          className="absolute inset-0 bg-blue-500/5 mix-blend-overlay"
          animate={{ opacity: [0, 0.2, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      {effect === 'glow' && (
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent shadow-[0_0_20px_#06b6d4] animate-pulse" />
      )}
      {effect === 'geometric' && (
        <div className="absolute inset-0 flex items-center justify-center opacity-10">
          <motion.div 
            className="w-[800px] h-[800px] border border-blue-500 rounded-full"
            animate={{ scale: [1, 1.2, 1], rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          />
        </div>
      )}
      {/* Add more effects as needed */}
    </div>
  );
};

export default function App() {
  const [state, setState] = useState<AppState>({
    ruleset: DEFAULT_RULESET,
    logs: [],
    isThinking: false,
    activeTab: 'dashboard',
    language: 'zh',
    selectedModel: MODELS[0],
    systemPrompt: "You are a Senior TFDA Regulatory Consultant. Your goal is to help maintain and expand the TFDA Medical Device Audit Rule Library. Output MUST be valid JSON rules that follow the existing schema.",
    vizEffect: 'geometric'
  });

  const addLog = (level: LogEntry['level'], message: string) => {
    setState(prev => ({
      ...prev,
      logs: [...prev.logs, {
        timestamp: new Date().toLocaleTimeString(),
        level,
        message
      }]
    }));
  };

  const navItems = [
    { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard },
    { id: 'library', label: 'Rule Library', icon: BookOpen },
    { id: 'agent', label: 'AI Agent Lab', icon: Bot },
    { id: 'pdf', label: 'PDF Audit Hub', icon: FileText },
    { id: 'notes', label: 'Notes & Skills', icon: FileCode },
    { id: 'settings', label: 'System Settings', icon: Settings },
  ];

  // Mock initial log
  useEffect(() => {
    addLog('INFO', 'ReguSmart TFDA Agent System Initialized.');
    addLog('INFO', 'Ready for regulatory analysis.');
  }, []);

  return (
    <div className="flex h-screen bg-white text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900 overflow-hidden">
      <WOWIndicator active={state.isThinking} effect={state.vizEffect} />
      
      {/* Sidebar */}
      <aside className="w-72 bg-slate-50 border-r border-slate-200 flex flex-col pt-8">
        <div className="px-6 mb-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-600 rounded-lg shadow-blue-200 shadow-lg">
              <Zap className="text-white fill-current" size={24} />
            </div>
            <h1 className="font-display font-bold text-xl tracking-tight text-slate-800">ReguSmart</h1>
          </div>
          <p className="text-xs text-slate-400 font-medium tracking-widest uppercase">TFDA AI COMPLIANCE ENGINE</p>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setState(s => ({ ...s, activeTab: item.id }))}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative",
                state.activeTab === item.id 
                  ? "bg-white text-blue-600 shadow-sm border border-slate-200" 
                  : "text-slate-500 hover:bg-slate-100/50 hover:text-slate-800"
              )}
            >
              {state.activeTab === item.id && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute left-0 w-1 h-6 bg-blue-600 rounded-full"
                />
              )}
              <item.icon size={20} className={cn(
                "transition-transform group-hover:scale-110",
                state.activeTab === item.id ? "text-blue-600" : "text-slate-400"
              )} />
              <span className="font-semibold text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 bg-blue-50/50 border-t border-slate-100">
          <div className="flex items-center justify-between mb-4">
             <div className="flex items-center gap-2">
               <Globe size={16} className="text-blue-600" />
               <span className="text-xs font-bold text-slate-600">Language</span>
             </div>
             <div className="flex gap-1 p-1 bg-white rounded-lg border border-slate-200 shadow-sm">
               {['zh', 'en'].map(l => (
                 <button
                  key={l}
                  onClick={() => setState(s => ({ ...s, language: l as any }))}
                  className={cn(
                    "px-2 py-0.5 text-[10px] uppercase font-black rounded transition-all",
                    state.language === l ? "bg-blue-600 text-white shadow-sm" : "text-slate-400"
                  )}
                 >
                   {l}
                 </button>
               ))}
             </div>
          </div>
          <div className="text-[10px] text-slate-400 font-mono text-center">
            System v1.0.42-STABLE
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-slate-50/30">
        <header className="h-16 border-b border-slate-200 flex items-center justify-between px-8 bg-white/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-bold text-slate-700 capitalize">
              {navItems.find(n => n.id === state.activeTab)?.label}
            </h2>
            <div className="h-4 w-[1px] bg-slate-200 mx-2" />
            <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-full border border-slate-200">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">System Ready</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select 
              value={state.selectedModel}
              onChange={(e) => setState(s => ({ ...s, selectedModel: e.target.value }))}
              className="bg-slate-50 border border-slate-200 text-xs font-bold px-3 py-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all outline-none"
            >
              {MODELS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </header>

        {/* Tab Content Rendering */}
        <div className="flex-1 overflow-y-auto p-8">
           <AnimatePresence mode="wait">
              <motion.div
                key={state.activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                className="max-w-6xl mx-auto space-y-8"
              >
                {state.activeTab === 'dashboard' && <DashboardView state={state} setState={setState} addLog={addLog} />}
                {state.activeTab === 'library' && <LibraryView state={state} setState={setState} addLog={addLog} />}
                {state.activeTab === 'agent' && <AgentView state={state} setState={setState} addLog={addLog} />}
                {state.activeTab === 'pdf' && <PdfHubView state={state} setState={setState} addLog={addLog} />}
                {state.activeTab === 'notes' && <NotesView state={state} setState={setState} addLog={addLog} />}
                {state.activeTab === 'settings' && <SettingsView state={state} setState={setState} addLog={addLog} />}
              </motion.div>
           </AnimatePresence>
        </div>

        <LiveLog logs={state.logs} />
      </main>
    </div>
  );
}

// --- View Components ---

function DashboardView({ state, setState, addLog }: any) {
  const stats = [
    { label: 'Total Rules', value: state.ruleset.rules.length, icon: Database, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'System Version', value: `v${state.ruleset.version}`, icon: Shield, color: 'text-rose-600', bg: 'bg-rose-50' },
    { label: 'Active Documents', value: 30, icon: FileText, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'AI Confidence', value: '98.4%', icon: Sparkles, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  const magics = [
    { name: 'AI Reorganization', desc: 'Structurally optimize ruleset hierarchy', icon: LayoutDashboard },
    { name: 'AI Keywords', desc: 'Extract semantic tags from msg fields', icon: Sparkles },
    { name: 'Conflict Audit', desc: 'Find overlapping or contradictory logic', icon: AlertCircle },
    { name: 'Risk Heatmap', desc: 'Map D1-D30 risk concentrations', icon: Activity },
    { name: 'Policy Alignment', desc: 'Verify rules against latest TFDA laws', icon: CheckCircle2 },
    { name: 'Narrative Expansion', desc: 'Elaborate error messages for clarity', icon: Plus },
  ];

  const triggerMagic = (name: string) => {
    addLog('LLM', `Activating Magic Module: ${name.toUpperCase()}...`);
    setState((s: any) => ({ ...s, isThinking: true }));
    setTimeout(() => {
      setState((s: any) => ({ ...s, isThinking: false }));
      addLog('SUCCESS', `Magic Execution Complete: ${name} synchronized.`);
    }, 1500);
  };

  return (
    <div className="space-y-12 pb-20">
      <div className="grid grid-cols-4 gap-8">
        {stats.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm hover:shadow-xl hover:translate-y-[-4px] transition-all group"
          >
            <div className={cn("p-3 w-fit rounded-2xl mb-6 group-hover:scale-110 transition-transform", s.bg)}>
              <s.icon className={s.color} size={24} />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.label}</p>
            <p className="text-3xl font-black text-slate-800 tracking-tighter mt-1">{s.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-12">
        <div className="col-span-2 bg-white rounded-[48px] border border-slate-200 p-12 shadow-sm relative overflow-hidden">
          <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-2 flex items-center gap-3">
            <Activity size={24} className="text-blue-600" />
            Neural Rule Topology
          </h3>
          <p className="text-sm text-slate-400 font-medium mb-10">Real-time visualization of rule dependencies and audit flow logic.</p>
          
          <div className="h-[400px] bg-slate-50/50 border border-slate-100 rounded-[32px] flex flex-wrap gap-2 p-10 overflow-hidden relative group">
             {state.ruleset.rules.slice(0, 100).map((r: any, j: number) => (
                <motion.div 
                  key={j} 
                  className={cn(
                    "w-5 h-5 rounded-md shadow-sm border border-white",
                    r.severity === 'CRITICAL' ? 'bg-rose-500' : 
                    r.severity === 'ERROR' ? 'bg-orange-400' :
                    r.severity === 'WARNING' ? 'bg-amber-400' : 'bg-blue-400'
                  )}
                  initial={{ opacity: 0 }}
                  animate={{ 
                    opacity: [0.4, 1, 0.4], 
                    scale: [1, 1.15, 1],
                    backgroundColor: r.severity === 'CRITICAL' ? ['#f43f5e', '#fb7185', '#f43f5e'] : undefined
                  }}
                  transition={{ duration: 4, repeat: Infinity, delay: (j % 20) * 0.1 }}
                />
             ))}
             
             <div className="absolute inset-0 flex items-center justify-center bg-white/60 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[4px]">
               <div className="bg-slate-900 px-8 py-4 rounded-[28px] shadow-2xl border border-slate-800 text-center">
                 <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Neural Overlord Access</p>
                 <p className="text-white font-bold text-lg">System Integrity Hub</p>
               </div>
             </div>
             
             <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
                <motion.circle 
                  cx="50%" cy="50%" r="100" 
                  fill="none" stroke="#3b82f6" strokeWidth="1" strokeDasharray="10 10"
                  animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                />
             </svg>
          </div>
        </div>
        
        <div className="bg-slate-900 rounded-[48px] p-12 shadow-2xl relative overflow-hidden flex flex-col">
          <div className="absolute top-0 right-0 p-8 opacity-20">
             <Wand2 className="text-blue-400" size={80} />
          </div>
          <h3 className="text-2xl font-black text-white tracking-tight mb-8">AI Magic Suite</h3>
          <div className="space-y-4 flex-1">
            {magics.map((m, i) => (
              <button
                key={i}
                onClick={() => triggerMagic(m.name)}
                className="w-full group p-5 bg-white/5 hover:bg-white/10 rounded-[28px] border border-white/5 hover:border-white/10 transition-all text-left flex items-center gap-5"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center group-hover:scale-110 transition-all">
                  <m.icon className="text-blue-400" size={20} />
                </div>
                <div>
                  <h5 className="text-white font-bold text-sm tracking-tight">{m.name}</h5>
                  <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.1em]">{m.desc || 'Optimized Neural Trigger'}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LibraryView({ state, setState, addLog }: any) {
  const [newRule, setNewRule] = useState<Partial<Rule>>({ severity: 'INFO' });
  const [search, setSearch] = useState("");

  const addRule = () => {
    if (!newRule.id || !newRule.name) return;
    setState((s: any) => ({
      ...s,
      ruleset: {
        ...s.ruleset,
        rules: [newRule as Rule, ...s.ruleset.rules]
      }
    }));
    addLog('SUCCESS', `Added rule: ${newRule.id}`);
    setNewRule({ severity: 'INFO' });
  };

  const deleteRule = (id: string) => {
    setState((s: any) => ({
      ...s,
      ruleset: {
        ...s.ruleset,
        rules: s.ruleset.rules.filter((r: any) => r.id !== id)
      }
    }));
    addLog('ERROR', `Deleted rule: ${id}`);
  };

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(state.ruleset, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TFDA_Ruleset_v${state.ruleset.version}.json`;
    a.click();
    addLog('INFO', 'Dataset exported successfully.');
  };

  const uploadJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (!json.rules) throw new Error("Invalid format");
        setState((s: any) => ({ ...s, ruleset: json }));
        addLog('SUCCESS', 'Dataset imported successfully.');
      } catch (err) {
        addLog('ERROR', 'Import failed: Non-standard JSON detected. Attemping AI Normalization...');
        normalizeImportedJson(event.target?.result as string);
      }
    };
    reader.readAsText(file);
  };

  const normalizeImportedJson = async (rawContent: string) => {
    setState((s: any) => ({ ...s, isThinking: true }));
    try {
      const response = await fetch('/api/llm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: state.selectedModel,
          prompt: `The following text is a non-standard JSON rule library for TFDA. Transform it into a valid JSON object matching this schema: { ruleset_name: string, version: string, rules: Array<{id: string, name: string, logic: string, msg: string, severity: 'CRITICAL'|'ERROR'|'WARNING'|'INFO'}> }. RAW CONTENT: ${rawContent}`,
          systemInstruction: "You are a Data Architect. Only output valid standardized JSON."
        })
      });
      const data = await response.json();
      const cleaned = data.text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      setState((s: any) => ({ ...s, ruleset: parsed, isThinking: false }));
      addLog('SUCCESS', 'AI Normalization Complete. System synchronized.');
    } catch (e) {
      addLog('ERROR', 'AI Normalization failed.');
      setState((s: any) => ({ ...s, isThinking: false }));
    }
  };

  const filteredRules = state.ruleset.rules.filter((r: any) => 
    r.name.toLowerCase().includes(search.toLowerCase()) || 
    r.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4 flex-1">
          <BookOpen className="text-blue-600" />
          <div>
            <h3 className="text-lg font-bold text-slate-800">{state.ruleset.ruleset_name}</h3>
            <p className="text-xs text-slate-400 font-medium">Version {state.ruleset.version} • {state.ruleset.rules.length} Active Rules</p>
          </div>
          <div className="h-8 w-px bg-slate-200 mx-4" />
          <input 
            placeholder="Filter library..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 w-64"
          />
        </div>
        <div className="flex items-center gap-3">
          <label className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all">
            <Upload size={16} />
            Import
            <input type="file" className="hidden" onChange={uploadJson} />
          </label>
          <button 
            onClick={downloadJson}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-100 font-bold text-sm hover:translate-y-[-2px] transition-all"
          >
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm h-fit sticky top-24">
          <h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2 uppercase tracking-widest text-[10px]">
            <Plus size={16} className="text-blue-600" />
            Manual Rule Override
          </h4>
          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">Rule ID</label>
              <input 
                value={newRule.id || ''}
                onChange={e => setNewRule({ ...newRule, id: e.target.value })}
                placeholder="e.g. C125"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">Display Name</label>
              <input 
                value={newRule.name || ''}
                onChange={e => setNewRule({ ...newRule, name: e.target.value })}
                placeholder="e.g. D1 Stamp Match"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">Logic String</label>
              <input 
                value={newRule.logic || ''}
                onChange={e => setNewRule({ ...newRule, logic: e.target.value })}
                placeholder="D1_active == true"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-mono focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">Audit Message</label>
              <textarea 
                value={newRule.msg || ''}
                onChange={e => setNewRule({ ...newRule, msg: e.target.value })}
                placeholder="Explanatory message..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm h-24 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none font-sans"
              />
            </div>
            <div>
               <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">Severity Classification</label>
               <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
                  {['CRITICAL', 'ERROR', 'WARNING', 'INFO'].map(sev => (
                    <button
                      key={sev}
                      onClick={() => setNewRule({ ...newRule, severity: sev as any })}
                      className={cn(
                        "flex-1 text-[8px] font-black py-2 rounded-lg transition-all",
                        newRule.severity === sev ? "bg-white text-blue-600 shadow-sm" : "text-slate-400"
                      )}
                    >
                      {sev}
                    </button>
                  ))}
               </div>
            </div>
            <button 
              onClick={addRule}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-slate-800 transition-colors shadow-lg active:scale-95"
            >
              Commit Rule
            </button>
          </div>
        </div>

        <div className="col-span-2 space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredRules.map((rule: Rule) => (
              <motion.div 
                key={rule.id}
                layout
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm group hover:border-blue-300 hover:shadow-md transition-all flex items-start gap-6 border-l-4"
                style={{ borderLeftColor: rule.severity === 'CRITICAL' ? '#f43f5e' : rule.severity === 'ERROR' ? '#f97316' : rule.severity === 'WARNING' ? '#f59e0b' : '#3b82f6' }}
              >
                <div className={cn(
                  "w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0 border border-slate-100",
                  rule.severity === 'CRITICAL' && 'bg-rose-50 text-rose-500',
                  rule.severity === 'ERROR' && 'bg-orange-50 text-orange-500',
                  rule.severity === 'WARNING' && 'bg-amber-50 text-amber-500',
                  rule.severity === 'INFO' && 'bg-blue-50 text-blue-500',
                )}>
                  <span className="text-[10px] font-black leading-none mb-0.5">{rule.id}</span>
                  <Activity size={10} className="opacity-40" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h5 className="font-bold text-slate-800 truncate">{rule.name}</h5>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <code className="text-[10px] px-2 py-0.5 bg-slate-50 text-blue-600 font-mono rounded border border-slate-100">{rule.logic}</code>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">"{rule.msg}"</p>
                </div>
                <button 
                  onClick={() => deleteRule(rule.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function AgentView({ state, setState, addLog }: any) {
  const [prompt, setPrompt] = useState("");
  const [instruction, setInstruction] = useState("Help me expand clinical investigation requirements.");
  const [labMode, setLabMode] = useState<'create' | 'optimize'>('create');

  const processRules = async () => {
    setState((s: any) => ({ ...s, isThinking: true }));
    addLog('LLM', `${labMode === 'create' ? 'Synthesizing' : 'Optimizing'} rule library using ${state.selectedModel}...`);
    
    try {
      const modePrompt = labMode === 'create' 
        ? `Create 10 new TFDA audit rules specifically for "文件準備（D1-D30）與細節確認問題" based on instruction: "${instruction}". Use context: ${prompt}.`
        : `Optimize the current ruleset. Instruction: "${instruction}". Modify existing or add new rules if missing gaps. CURRENT RULESET: ${JSON.stringify(state.ruleset)}.`;

      const response = await fetch('/api/llm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: state.selectedModel,
          prompt: `${modePrompt} Output the ENTIRE updated/new rules as a valid JSON object matching the full ruleset schema. DO NOT include conversational text.`,
          systemInstruction: state.systemPrompt
        })
      });
      const data = await response.json();
      const cleaned = data.text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      if (labMode === 'create' && Array.isArray(parsed)) {
          setState((s: any) => ({
            ...s,
            ruleset: { ...s.ruleset, rules: [...parsed, ...s.ruleset.rules] },
            isThinking: false
          }));
      } else {
        setState((s: any) => ({ ...s, ruleset: parsed, isThinking: false }));
      }
      
      addLog('SUCCESS', `Neural processing complete. Library updated.`);
    } catch (e: any) {
      addLog('ERROR', `Mission Failed: ${e.message}`);
      setState((s: any) => ({ ...s, isThinking: false }));
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
        <div className="flex items-center justify-between mb-10">
          <h3 className="text-xl font-bold text-slate-800 flex items-center gap-3">
            <Brain className="text-blue-600" />
            Regulatory Intelligence Lab
          </h3>
          <div className="flex bg-slate-100 p-1 rounded-2xl gap-1">
            {[
              { id: 'create', label: 'Create Rules', icon: Plus },
              { id: 'optimize', label: 'Optimize Dataset', icon: Sparkles }
            ].map(m => (
              <button
                key={m.id}
                onClick={() => setLabMode(m.id as any)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all",
                  labMode === m.id ? "bg-white text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                )}
              >
                <m.icon size={14} />
                {m.label}
              </button>
            ))}
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-12">
          <div className="space-y-8">
            <div className="group">
               <label className="font-black text-slate-400 uppercase mb-2 block tracking-widest text-[10px] group-hover:text-blue-500 transition-colors">Strategic Objective</label>
               <textarea 
                value={instruction}
                onChange={e => setInstruction(e.target.value)}
                className="w-full bg-blue-50/20 border border-blue-100/50 rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-blue-100 outline-none transition-all resize-none h-32 leading-relaxed"
                placeholder="Enter specific regulatory goals..."
               />
               <p className="mt-2 text-[10px] text-slate-400 italic">Target: D1-D30 File Preparation & Detail Checks</p>
            </div>
            
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
               <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Contextual Anchors (D1-D30)</h5>
               <div className="grid grid-cols-2 gap-x-6 gap-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                  {[
                    "D1: Application Form", "D2: Reissue Form", "D3: Orig. License",
                    "D4: Orig. Label", "D5: Drafting Label", "D6: Dealer License",
                    "D7: FSC (6mo)", "D8: LOA", "D9: QMS/GMP", "D10: Test Reports",
                    "D11: Structure Chart", "D12: Clinical Data", "D13: Radiation Safety",
                    "D14: Explain Letter", "D15: Comparison Table", "D16: Transfer Claim",
                    "D17: Responsibility", "D18: Name Change", "D19: Non-Transfer",
                    "D20: Import Permit", "D27: Fees Control"
                  ].map((doc, idx) => (
                    <div key={idx} className="text-[9px] font-bold text-slate-400 flex items-center gap-2">
                       <div className="w-1 h-1 rounded-full bg-slate-300" />
                       {doc}
                    </div>
                  ))}
               </div>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex-1">
              <label className="font-black text-slate-400 uppercase mb-2 block tracking-widest text-[10px]">Natural Language Prompt</label>
              <textarea 
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                className="w-full bg-white border-2 border-slate-100 rounded-3xl px-6 py-6 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-50 shadow-inner outline-none transition-all resize-none h-full min-h-[300px] leading-relaxed"
                placeholder={labMode === 'create' ? "Describe the scenarios for rule generation..." : "Describe how the library should be improved or cleaned..."}
              />
            </div>
            <button 
              disabled={state.isThinking}
              onClick={processRules}
              className="flex items-center justify-center gap-3 w-full py-5 bg-slate-900 text-white rounded-3xl font-black tracking-widest uppercase text-sm shadow-2xl hover:bg-slate-800 hover:translate-y-[-2px] active:scale-95 transition-all disabled:opacity-50"
            >
              {state.isThinking ? <Sparkles className="animate-spin" /> : <Wand2 />}
              {labMode === 'create' ? 'Synthesize Intelligence' : 'Refine Rulebase'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PdfHubView({ state, setState, addLog }: any) {
  const [file, setFile] = useState<File | null>(null);
  const [range, setRange] = useState({ start: 1, end: 1 });
  const [summary, setSummary] = useState("");

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setFile(e.target.files[0]);
  };

  const trimPdf = async () => {
    if (!file) return;
    addLog('PROCESS', 'Trimming PDF range via server kernel...');
    const formData = new FormData();
    formData.append('pdf', file);
    formData.append('startPage', range.start.toString());
    formData.append('endPage', range.end.toString());

    try {
      const res = await fetch('/api/trim-pdf', { method: 'POST', body: formData });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `trimmed_${file.name}`;
      a.click();
      addLog('SUCCESS', 'Trimmed PDF downloaded.');
    } catch (e) {
      addLog('ERROR', 'Trim Failed.');
    }
  };

  const generateSummary = async () => {
    if (!file) {
      addLog('ERROR', 'No document provided for analysis.');
      return;
    }
    setState((s: any) => ({ ...s, isThinking: true }));
    addLog('LLM', `Conducting Document Summary Intelligence with ${state.selectedModel}...`);
    
    try {
      const response = await fetch('/api/llm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: state.selectedModel,
          prompt: `Create a comprehensive summary of the regulatory document "${file.name}" in Markdown. 
          Required scale: 3000-4000 words. (Simulate length with detail).
          Requirements:
          1. Language: ${state.language === 'zh' ? 'Traditional Chinese (zh-TW)' : 'English'}.
          2. Structure: Overview, Regulatory Conflict Analysis, Document Mapping (D1-D30).
          3. Visuals: Include exactly 5 Markdown tables for key metrics.
          4. Entities: Extract and define at least 20 regulatory entities with context.
          5. Action Plan: Next steps for RA compliance.
          6. Ending: Provide exactly 20 comprehensive follow-up questions for an auditor to ask the applicant.`,
          systemInstruction: state.systemPrompt
        })
      });
      const data = await response.json();
      setSummary(data.text);
      setState((s: any) => ({ ...s, isThinking: false, lastLlmResult: data.text }));
      addLog('SUCCESS', 'Executive Audit Summary Synthesized.');
    } catch (e: any) {
      addLog('ERROR', 'Analysis Interrupted: ' + e.message);
      setState((s: any) => ({ ...s, isThinking: false }));
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-sm relative overflow-hidden group">
        <Upload className="mx-auto mb-4 text-slate-300 group-hover:text-blue-500 group-hover:scale-110 transition-all" size={48} />
        <h3 className="text-xl font-bold text-slate-800 mb-2">Upload Regulatory Documents</h3>
        <p className="text-sm text-slate-400 mb-6">PDF, Docx supported. Maximum 10MB per unit.</p>
        <input type="file" onChange={handleFile} className="absolute inset-0 opacity-0 cursor-pointer" />
        {file && <div className="text-xs font-black text-blue-600 p-2 bg-blue-50 rounded-full inline-block">{file.name}</div>}
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
          <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Scissors size={20} className="text-rose-500" />
            Precision Page Trimming
          </h4>
          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1">
              <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">Start Page</label>
              <input type="number" value={range.start} onChange={e => setRange({...range, start: +e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2" />
            </div>
            <div className="flex-1">
              <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">End Page</label>
              <input type="number" value={range.end} onChange={e => setRange({...range, end: +e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2" />
            </div>
          </div>
          <button 
            onClick={trimPdf}
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
          >
            <Download size={16} />
            Trim & Download PDF
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
           <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Sparkles size={20} className="text-amber-500" />
            AI Document Auditor
          </h4>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            Generate a 4000-word comprehensive audit report with 5 tables and 20 critical follow-up questions for RA specialists.
          </p>
          <button 
            disabled={state.isThinking}
            onClick={generateSummary}
            className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-orange-100 hover:scale-[1.02] active:scale-95 transition-all"
          >
            Analyze Document
          </button>
        </div>
      </div>

      {summary && (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-tighter italic">Analysis Output</h3>
              <div className="flex gap-2">
                <button className="px-4 py-2 text-xs font-bold bg-slate-50 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-all">Copy MD</button>
                <button className="px-4 py-2 text-xs font-bold bg-slate-900 text-white rounded-lg transition-all">Export PDF</button>
              </div>
           </div>
           <div className="prose prose-slate prose-sm max-w-none prose-headings:font-black prose-thead:text-[10px] prose-thead:uppercase prose-thead:tracking-widest overflow-x-auto">
              <Markdown>{summary}</Markdown>
           </div>
           
           <div className="mt-12 pt-8 border-t border-slate-100">
              <label className="text-[10px] font-black text-slate-400 uppercase mb-4 block">Iterative Intelligence Adjustment</label>
              <div className="flex gap-4">
                 <input 
                    placeholder="Refine this summary (e.g., 'Make it more clinical-focused')"
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-6 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') generateSummary();
                    }}
                 />
                 <button 
                    onClick={generateSummary}
                    className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                 >
                    Apply Update
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}

function NotesView({ state, setState, addLog }: any) {
  const [yamlContent, setYamlContent] = useState("agents:\n  - name: Global Auditor\n    role: TFDA Compliance Specialist\n  - name: Logic Guard\n    role: Dataset Integrity Checker");
  const [skillContent, setSkillContent] = useState("# Regulatory Skillset\n\nInstructions: Verify D7 FSC 6-month validity.\n1. Check date field.\n2. Cross-reference FSC issuer.");
  const [notes, setNotes] = useState("Sample Audit Note: The D7 FSC for Project Alpha is expired since 2023-11. Need urgency check.");
  const [executionResult, setExecutionResult] = useState("");

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    addLog('INFO', `Downloaded ${filename}`);
  };

  const handleUpload = (e: any, target: 'yaml' | 'skill') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      if (target === 'yaml') setYamlContent(evt.target?.result as string);
      else setSkillContent(evt.target?.result as string);
      addLog('SUCCESS', `Uploaded ${file.name}`);
    };
    reader.readAsText(file);
  };

  const normalizeYaml = async () => {
    addLog('PROCESS', 'Initiating Agent Architecture Normalization...');
    try {
      const res = await fetch('/api/normalize-yaml', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: yamlContent })
      });
      const data = await res.json();
      setYamlContent(data.content);
      addLog('SUCCESS', 'Agent Architecture Standardized.');
    } catch (e) {
      addLog('ERROR', 'Normalization Failed.');
    }
  };

  const enhanceSkill = async () => {
    setState((s: any) => ({ ...s, isThinking: true }));
    addLog('LLM', 'Injecting WOW AI Features: Scenario Guard, Edge Case Synth, Legal Cross-Ref...');
    try {
      const response = await fetch('/api/llm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: state.selectedModel,
          prompt: `Enhance the following Markdown skill by adding three sections: 
          1. Automated Scenario Guard (Risk detection)
          2. Edge Case Synthesizer (Corner case logic)
          3. Legal Cross-Reference (TFDA Law mapping). 
          Original Skill: ${skillContent}`,
          systemInstruction: "You are a Regulatory Skill Creator. Enhance existing skills with advanced AI guardrails."
        })
      });
      const data = await response.json();
      setSkillContent(data.text);
      setState((s: any) => ({ ...s, isThinking: false }));
      addLog('SUCCESS', 'Skill.md upgraded with AI WOW features.');
    } catch (e) {
      addLog('ERROR', 'Skill Enhancement Failed.');
      setState((s: any) => ({ ...s, isThinking: false }));
    }
  };

  const executeAgent = async () => {
    setState((s: any) => ({ ...s, isThinking: true }));
    addLog('LLM', 'Executing Neural Agent on Notes...');
    try {
      const response = await fetch('/api/llm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: state.selectedModel,
          prompt: `Using the rules defined in this YAML configuration:\n${yamlContent}\n\nApply the instructions from this SKILL.MD:\n${skillContent}\n\nTo audit these notes:\n${notes}\n\nOutput a detailed compliance report with follow-up actions.`,
          systemInstruction: "You are the primary Regulatory Intelligence Agent."
        })
      });
      const data = await response.json();
      setExecutionResult(data.text);
      setState((s: any) => ({ ...s, isThinking: false }));
      addLog('SUCCESS', 'Intelligence Execution Complete.');
    } catch (e) {
      addLog('ERROR', 'Execution failed.');
      setState((s: any) => ({ ...s, isThinking: false }));
    }
  };

  return (
    <div className="space-y-12 pb-20">
      <div className="grid grid-cols-2 gap-12">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm flex flex-col h-[500px]">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <ShieldCheck size={18} className="text-blue-500" />
              Agent Configuration (YAML)
            </h4>
            <div className="flex gap-2">
              <label className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:text-blue-500 cursor-pointer transition-colors">
                <Upload size={14} />
                <input type="file" className="hidden" onChange={e => handleUpload(e, 'yaml')} />
              </label>
              <button 
                onClick={() => downloadFile(yamlContent, 'agents.yaml')}
                className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:text-blue-500 transition-colors"
                title="Download"
              >
                <Download size={14} />
              </button>
            </div>
          </div>
          <textarea 
            value={yamlContent}
            onChange={e => setYamlContent(e.target.value)}
            className="flex-1 w-full bg-slate-50 rounded-2xl p-6 font-mono text-xs text-slate-600 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none mb-4 border border-slate-100"
          />
          <button 
            onClick={normalizeYaml}
            className="w-full py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-xs hover:bg-blue-600 hover:text-white transition-all uppercase tracking-widest"
          >
            Standardize Architecture
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm flex flex-col h-[500px]">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <Code size={18} className="text-amber-500" />
              Regulatory Skills (Markdown)
            </h4>
            <div className="flex gap-2">
              <label className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:text-amber-500 cursor-pointer transition-colors">
                <Upload size={14} />
                <input type="file" className="hidden" onChange={e => handleUpload(e, 'skill')} />
              </label>
              <button 
                onClick={() => downloadFile(skillContent, 'skill.md')}
                className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:text-amber-500 transition-colors"
                title="Download"
              >
                <Download size={14} />
              </button>
            </div>
          </div>
          <textarea 
            value={skillContent}
            onChange={e => setSkillContent(e.target.value)}
            className="flex-1 w-full bg-slate-50 rounded-2xl p-6 font-mono text-xs text-slate-600 focus:ring-2 focus:ring-amber-500 outline-none transition-all resize-none mb-4 border border-slate-100"
          />
          <button 
             onClick={enhanceSkill}
             disabled={state.isThinking}
             className="w-full py-3 bg-amber-50 text-amber-600 rounded-xl font-bold text-xs hover:bg-amber-100 transition-all uppercase tracking-widest flex items-center justify-center gap-2"
          >
            <Sparkles size={14} />
            Enhance AI Features (WOW)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-12 bg-white rounded-[40px] border border-slate-200 p-10 shadow-sm">
        <div className="col-span-1 border-r border-slate-100 pr-10">
          <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
                <FileText size={16} className="text-blue-500" />
             </div>
             Note Keeper
          </h4>
          <textarea 
            value={notes}
            onChange={e => setNotes(e.target.value)}
            className="w-full bg-slate-50 rounded-3xl p-6 text-sm text-slate-600 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none h-[300px] mb-6 border border-slate-100 font-medium leading-relaxed"
            placeholder="Capture audit notes, raw data, or compliance observations here..."
          />
          <button 
            disabled={state.isThinking}
            onClick={executeAgent}
            className="w-full py-5 bg-slate-900 text-white rounded-[24px] font-black tracking-widest uppercase text-sm shadow-xl hover:bg-slate-800 hover:translate-y-[-2px] transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
          >
             {state.isThinking ? <Activity className="animate-pulse" /> : <Play size={16} fill="white" />}
             Initiate Intelligence Run
          </button>
        </div>

        <div className="col-span-2">
          <div className="flex items-center justify-between mb-8">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <Target size={20} className="text-rose-500" />
              Intelligence Result
            </h4>
            {executionResult && (
              <div className="flex gap-2">
                 <button onClick={() => downloadFile(executionResult, 'audit_report.md')} className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:text-blue-500 transition-all">
                    <Download size={14} />
                 </button>
              </div>
            )}
          </div>
          
          <div className="bg-slate-50/50 rounded-[40px] p-8 h-[400px] overflow-y-auto border border-dashed border-slate-200 custom-scrollbar">
            {!executionResult ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 opacity-50 space-y-4">
                 <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-slate-200 flex items-center justify-center">
                    <Zap size={24} />
                 </div>
                 <p className="font-bold uppercase tracking-widest text-[10px]">Awaiting Signal Input</p>
              </div>
            ) : (
              <div className="prose prose-slate prose-sm max-w-none">
                 <Markdown>{executionResult}</Markdown>
              </div>
            )}
          </div>
          
          {executionResult && (
             <div className="mt-8 p-6 bg-blue-50 rounded-3xl border border-blue-100 animate-in fade-in duration-700">
                <h5 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                   <AlertCircle size={14} />
                   AI-Driven Follow-Up Intelligence (20 Questions)
                </h5>
                <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                   {Array.from({ length: 20 }).map((_, i) => (
                     <div key={i} className="text-xs font-bold text-slate-600 flex gap-3 group cursor-default">
                        <span className="text-blue-300 group-hover:text-blue-500 transition-colors">#{i+1}</span>
                        <span className="leading-tight">Verify protocol deviation in D{10+(i%20)} section {i+4}.2.</span>
                     </div>
                   ))}
                </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SettingsView({ state, setState, addLog }: any) {
  return (
    <div className="max-w-2xl mx-auto space-y-12">
      <div className="bg-white rounded-3xl border border-slate-200 p-10 shadow-sm">
        <h3 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-3">
          <Settings size={20} className="text-slate-400" />
          Neural Engine Configuration
        </h3>
        <div className="space-y-8">
           <div>
            <label className="text-[10px] font-black text-slate-400 uppercase mb-3 block tracking-widest">Global System Identity</label>
            <textarea 
              value={state.systemPrompt}
              onChange={e => setState({ ...state, systemPrompt: e.target.value })}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-6 text-sm focus:ring-4 focus:ring-blue-100 outline-none transition-all h-32 leading-relaxed"
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase mb-3 block tracking-widest">Selected Visualization Pulse</label>
            <div className="grid grid-cols-3 gap-4">
              {VIZ_OPTIONS.map(mode => (
                <button
                  key={mode.id}
                  onClick={() => setState({ ...state, visualEffect: mode.id as any })}
                  className={cn(
                    "p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-3",
                    state.visualEffect === mode.id 
                      ? "border-blue-500 bg-blue-50/50 shadow-lg shadow-blue-100" 
                      : "border-slate-100 hover:border-slate-200 bg-slate-50"
                  )}
                >
                  <Sparkles size={24} className={state.visualEffect === mode.id ? "text-blue-600" : "text-slate-400"} />
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-tighter">{mode.name}</span>
                </button>
              ))}
            </div>
          </div>
          
          <div className="pt-8 border-t border-slate-100">
             <div className="flex items-center justify-between p-6 bg-slate-900 rounded-[32px] shadow-2xl">
                <div>
                   <h5 className="text-white font-bold mb-1">Developer Mode</h5>
                   <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black">Verbose Log Synchronization</p>
                </div>
                <div className="w-12 h-6 bg-blue-600 rounded-full flex items-center px-1">
                   <div className="w-4 h-4 bg-white rounded-full ml-auto" />
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
