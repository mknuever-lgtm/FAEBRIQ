/* Projects browsing preferences and pure filter/sort rules. Browser-only; nothing is saved to the studio. */
const ProjectFilterModel=(()=>{
 const key='ai-video-studio-project-filters-v1',statuses=['all','in_progress','review','approved'],sorts=['newest','oldest','updated','name'];
 const formats=[['video','Video'],['carousel','Carousel'],['presentation','Presentation'],['image','Image']];
 const values=value=>[...new Set((Array.isArray(value)?value:[]).filter(v=>typeof v==='string'&&v&&v.length<=200))].slice(0,500);
 const defaults=()=>({status:'all',series:[],format:[],search:'',sort:'newest'});
 function restore(value){
  try{if(typeof value==='string')value=JSON.parse(value);}catch{return defaults();}
  const out=defaults();if(!value||typeof value!=='object')return out;
  if(statuses.includes(value.status))out.status=value.status;
  if(sorts.includes(value.sort))out.sort=value.sort;
  out.series=values(value.series);out.format=values(value.format).filter(f=>formats.some(([id])=>id===f));
  if(typeof value.search==='string')out.search=value.search.slice(0,4000);
  return out;
 }
 function load(storage){try{return restore(storage?.getItem(key));}catch{return defaults();}}
 function save(storage,prefs){try{storage?.setItem(key,JSON.stringify(prefs));}catch{/* Filters still work for this visit. */}}
 // Same groups as before: a project whose notes changed waits for review until reconciled.
 function status(p){return p.stale||p.state==='review'?'review':['approved','final'].includes(p.state)?'approved':p.state==='in_progress'?'in_progress':'other';}
 function matches(p,prefs,seriesOf=()=>null){
  if(prefs.status!=='all'&&status(p)!==prefs.status)return false;
  if(prefs.format.length&&!prefs.format.includes(p.format))return false;
  const series=seriesOf(p.id);
  if(prefs.series.length&&!prefs.series.includes(series?series.id:'none'))return false;
  const query=prefs.search.toLowerCase().trim();
  return !query||[p.title,p.subtitle,p.summary,series?.name].filter(Boolean).join(' ').toLowerCase().includes(query);
 }
 const time=value=>{const t=Date.parse(value||'');return Number.isFinite(t)?t:null;};
 // Undated projects keep their saved order after dated ones, whatever the direction.
 function sort(list,mode){
  const rows=list.map((p,i)=>({p,i}));
  const byTime=(field,direction)=>(a,b)=>{const x=time(a.p[field]),y=time(b.p[field]);if(x===null||y===null)return x===null&&y===null?a.i-b.i:x===null?1:-1;return (x-y)*direction||a.i-b.i;};
  const compare=mode==='name'?(a,b)=>String(a.p.title||'').localeCompare(String(b.p.title||''),undefined,{sensitivity:'base',numeric:true})||a.i-b.i
   :mode==='oldest'?byTime('created_at',1):mode==='updated'?byTime('updated_at',-1):byTime('created_at',-1);
  return rows.sort(compare).map(r=>r.p);
 }
 function apply(projects,prefs,seriesOf){return sort(projects.filter(p=>matches(p,prefs,seriesOf)),prefs.sort);}
 // Pick up where you left off: unfinished work, most recently changed first.
 function recent(projects,limit=3){return sort(projects.filter(p=>['review','in_progress'].includes(status(p))),'updated').slice(0,limit);}
 return {key,statuses,sorts,formats,defaults,restore,load,save,status,matches,sort,apply,recent};
})();
if(typeof module!=='undefined')module.exports=ProjectFilterModel;
