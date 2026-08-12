import { useEffect, useMemo, useState } from 'react';
import { Search, ArrowRight, Network, Sparkles, Database, AlertCircle, ChevronRight } from 'lucide-react';

type Role={name:string;description:string;skillCount:number};
type RoleDetail={name:string;description:string;skills:{name:string;importance:string}[]};
type Graph={role:string;skills:{name:string;importance:string;type:string}[];related:{name:string;type:string}[]};
const API=import.meta.env.VITE_API_URL||'http://localhost:4000/api';
async function api<T>(path:string):Promise<T>{const r=await fetch(API+path);if(!r.ok)throw new Error('Graph database unavailable');return r.json();}

function GraphView({graph,onSelect}:{graph:Graph;onSelect:(s:string)=>void}){
 const nodes=useMemo(()=>[{name:graph.role,type:'Role',x:50,y:50},...graph.skills.filter(s=>s.name).map((s,i)=>({name:s.name,type:'Skill',x:22+(i%3)*28,y:180+Math.floor(i/3)*125})),...graph.related.filter(s=>s.name&&!graph.skills.some(x=>x.name===s.name)).slice(0,5).map((s,i)=>({name:s.name,type:'Related',x:8+(i%4)*27,y:460}))],[graph]);
 return <div className="graph"><svg viewBox="0 0 100 560" preserveAspectRatio="none">{nodes.slice(1).map((n,i)=><line key={i} x1="50" y1="78" x2={n.x} y2={n.y-20}/>)}</svg>{nodes.map((n,i)=><button key={n.name+i} className={`node ${n.type.toLowerCase()}`} style={{left:`${n.x}%`,top:n.y}} onClick={()=>n.type!=='Role'&&onSelect(n.name)}><span>{n.name}</span><small>{n.type}</small></button>)}</div>
}

export default function App(){
 const [roles,setRoles]=useState<Role[]>([]); const [selected,setSelected]=useState('Frontend Engineer'); const [detail,setDetail]=useState<RoleDetail|null>(null); const [graph,setGraph]=useState<Graph|null>(null); const [skill,setSkill]=useState<string|null>(null); const [skillData,setSkillData]=useState<any>(null); const [q,setQ]=useState(''); const [results,setResults]=useState<any[]>([]); const [loading,setLoading]=useState(true); const [error,setError]=useState(false);
 useEffect(()=>{api<Role[]>('/roles').then(setRoles).catch(()=>setError(true)).finally(()=>setLoading(false));},[]);
 useEffect(()=>{setSkill(null); Promise.all([api<RoleDetail>(`/roles/${encodeURIComponent(selected)}`),api<Graph>(`/roles/${encodeURIComponent(selected)}/graph`)]).then(([d,g])=>{setDetail(d);setGraph(g)}).catch(()=>setError(true));},[selected]);
 async function openSkill(name:string){try{setSkill(name);setSkillData(await api(`/skills/${encodeURIComponent(name)}`))}catch{setError(true)}}
 async function doSearch(value:string){setQ(value);if(value.length<2){setResults([]);return}try{setResults(await api<any[]>(`/search?q=${encodeURIComponent(value)}`))}catch{setError(true)}}
 if(loading)return <div className="center"><div className="spinner"/>Loading your graph…</div>;
 return <div className="app">
  <header><div className="brand"><div className="logo"><Network size={20}/></div><div><strong>SkillGraph</strong><span>Career connections, visualized.</span></div></div><div className="search"><Search size={18}/><input value={q} onChange={e=>doSearch(e.target.value)} placeholder="Search roles, skills, technologies…"/>{results.length>0&&<div className="search-results">{results.map((r,i)=><button key={i} onClick={()=>{if(r.type==='Role')setSelected(r.name);else openSkill(r.name);setQ('');setResults([])}}><b>{r.name}</b><small>{r.type}</small></button>)}</div>}</div></header>
  {error&&<div className="error"><AlertCircle size={17}/> Unable to reach the graph database. Check your CognoDB connection and try again.</div>}
  <main><aside><div className="eyebrow">EXPLORE CAREERS</div><h2>Choose a role</h2><p className="muted">See the skills and technologies connected to each career path.</p><div className="role-list">{roles.map(r=><button className={selected===r.name?'active':''} onClick={()=>setSelected(r.name)} key={r.name}><span><b>{r.name}</b><small>{r.skillCount} connected skills</small></span><ChevronRight size={17}/></button>)}</div></aside>
   <section className="content"><div className="hero"><div><div className="eyebrow">ROLE EXPLORER</div><h1>{selected}</h1><p>{detail?.description}</p></div><div className="badge"><Sparkles size={16}/> Graph-powered</div></div>
    <div className="stats"><div><span>Core skills</span><b>{detail?.skills.length??0}</b></div><div><span>Relationships</span><b>{graph?(graph.skills.length+graph.related.filter(x=>x.name).length):0}</b></div><div><span>Data layer</span><b>CognoDB</b></div></div>
    <div className="panel"><div className="panel-head"><div><h3>Skill network</h3><p>Click a skill to explore its connections.</p></div><span className="legend"><i/> requires <i className="related-dot"/> related</span></div>{graph?<GraphView graph={graph} onSelect={openSkill}/>:<div className="empty">No graph data found.</div>}</div>
    <div className="lower"><div className="panel skills"><div className="panel-head"><div><h3>Required skills</h3><p>Importance is modeled as a relationship property.</p></div></div>{detail?.skills.map(s=><button key={s.name} onClick={()=>openSkill(s.name)}><span>{s.name}</span><em className={s.importance}>{s.importance}</em><ArrowRight size={15}/></button>)}</div>
    <div className="panel insight"><div className="eyebrow">GRAPH INSIGHT</div><h3>Why this is a graph problem</h3><p>A role connects to skills, those skills connect to related skills and technologies, and projects demonstrate the same skills. The application can traverse those paths directly instead of reconstructing them with multiple joins.</p><div className="path"><span>Role</span><ArrowRight size={14}/><span>Skill</span><ArrowRight size={14}/><span>Technology</span></div></div></div>
   </section>
  </main>
  {skill&&<div className="modal-backdrop" onClick={()=>setSkill(null)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSkill(null)}>×</button><div className="eyebrow">SKILL EXPLORER</div><h2>{skill}</h2><p className="muted">Connected entities discovered through the graph.</p><div className="modal-grid"><div><small>RELATED SKILLS</small>{(skillData?.related||[]).filter(Boolean).map((x:string)=><button onClick={()=>openSkill(x)} key={x}>{x}</button>)}</div><div><small>ROLES</small>{(skillData?.roles||[]).filter(Boolean).map((x:string)=><button onClick={()=>{setSelected(x);setSkill(null)}} key={x}>{x}</button>)}</div><div><small>PROJECTS</small>{(skillData?.projects||[]).filter(Boolean).map((x:string)=><div className="chip" key={x}>{x}</div>)}</div></div></div></div>}
 </div>
}