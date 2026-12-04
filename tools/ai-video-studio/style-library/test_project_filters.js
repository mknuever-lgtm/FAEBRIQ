const {test}=require('node:test'),assert=require('node:assert/strict'),{readFileSync}=require('node:fs'),{join}=require('node:path'),{runInNewContext}=require('node:vm');
const model=require('./dist/project-filter-model.js');
const project=(id,fields={})=>({id,title:id,subtitle:'',summary:'',format:'video',state:'review',artifacts:[],...fields});

test('saved Projects preferences are validated and a damaged value falls back to defaults',()=>{
 assert.deepEqual(model.restore('{not json'),model.defaults());
 assert.deepEqual(model.restore({status:'presentation',sort:'random',series:['series-a','series-a',7,''],format:['carousel','zine'],search:'x'.repeat(5000)}),
  {status:'all',series:['series-a'],format:['carousel'],search:'x'.repeat(4000),sort:'newest'});
 const blocked={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};
 assert.deepEqual(model.load(blocked),model.defaults());assert.doesNotThrow(()=>model.save(blocked,model.defaults()));
 const store=new Map(),storage={getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value)};
 model.save(storage,{...model.defaults(),status:'review',sort:'name'});assert.equal(model.load(storage).sort,'name');assert.equal(store.has(model.key),true);
});

test('status groups keep their earlier meaning and add In progress',()=>{
 assert.equal(model.status(project('a',{state:'review'})),'review');
 assert.equal(model.status(project('b',{state:'final',stale:true})),'review');
 assert.equal(model.status(project('c',{state:'approved'})),'approved');
 assert.equal(model.status(project('d',{state:'final'})),'approved');
 assert.equal(model.status(project('e',{state:'in_progress',review_action:'reopened'})),'in_progress');
 assert.equal(model.status(project('f',{state:'canceled'})),'other');
});

test('series, format and status filters combine; Not in a series finds unassigned projects',()=>{
 const news={id:'series-news',name:'Weekly AI news'},golf={id:'series-golf',name:'Golf'};
 const membership={one:news,two:news,three:golf};
 const seriesOf=id=>membership[id]||null;
 const projects=[project('one',{state:'final'}),project('two',{format:'carousel'}),project('three'),project('four',{format:'carousel',state:'in_progress'})];
 const ids=prefs=>model.apply(projects,{...model.defaults(),...prefs},seriesOf).map(p=>p.id);
 assert.deepEqual(ids({series:['series-news']}),['one','two']);
 assert.deepEqual(ids({series:['series-news','series-golf']}),['one','two','three']);
 assert.deepEqual(ids({series:['none']}),['four']);
 assert.deepEqual(ids({series:['series-news'],format:['carousel']}),['two']);
 assert.deepEqual(ids({status:'approved'}),['one']);
 assert.deepEqual(ids({status:'in_progress',format:['carousel']}),['four']);
 assert.deepEqual(ids({search:'golf'}),['three'],'search also matches the series name');
});

test('date sorts put undated projects last in their saved order; names sort naturally',()=>{
 const projects=[
  project('undated-a',{title:'Episode 10'}),
  project('older',{title:'episode 2',created_at:'2026-10-01T10:00:00Z',updated_at:'2026-11-29T10:00:00Z'}),
  project('undated-b',{title:'Alpha'}),
  project('newer',{title:'Episode 1',created_at:'2026-11-20T10:00:00Z',updated_at:'2026-11-21T10:00:00Z'})
 ];
 const order=mode=>model.sort(projects,mode).map(p=>p.id);
 assert.deepEqual(order('newest'),['newer','older','undated-a','undated-b']);
 assert.deepEqual(order('oldest'),['older','newer','undated-a','undated-b']);
 assert.deepEqual(order('updated'),['older','newer','undated-a','undated-b']);
 assert.deepEqual(order('name'),['undated-b','newer','older','undated-a']);
 assert.deepEqual(projects.map(p=>p.id),['undated-a','older','undated-b','newer'],'sorting never reorders the saved list');
});

test('Pick up where you left off lists unfinished work, most recently changed first',()=>{
 const projects=[
  project('final',{state:'final',updated_at:'2026-11-30T12:00:00Z'}),
  project('old-review',{state:'review',updated_at:'2026-10-01T00:00:00Z'}),
  project('undated',{state:'in_progress'}),
  project('fresh',{state:'in_progress',updated_at:'2026-11-29T00:00:00Z'}),
  project('changed-final',{state:'final',stale:true,updated_at:'2026-11-28T00:00:00Z'}),
  project('canceled',{state:'canceled',updated_at:'2026-11-30T13:00:00Z'})
 ];
 assert.deepEqual(model.recent(projects).map(p=>p.id),['fresh','changed-final','old-review'],'final and canceled work stays out; changed notes count as waiting');
 assert.deepEqual(model.recent(projects,5).map(p=>p.id),['fresh','changed-final','old-review','undated'],'undated projects come last');
 assert.deepEqual(model.recent([project('done',{state:'approved'})]),[]);
});

test('a filter menu whose page re-rendered is rebuilt, and an empty menu can explain itself',()=>{
 class Node{
  constructor(tag='div'){this.tag=tag;this.children=[];this.attributes={};this.style={};this.value='';this.hidden=false;this.classList={toggle(){}};this.isConnected=true;}
  append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n);}}
  replaceChildren(...nodes){this.children=[];this.append(...nodes);}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);this.isConnected=false;}
  contains(node){return node===this||this.children.some(c=>c.contains(node));}
  setAttribute(k,v){this.attributes[k]=v;}addEventListener(){}
  querySelectorAll(selector){return this.children.flatMap(c=>[...(c.tag===selector?[c]:[]),...c.querySelectorAll(selector)]);}
  getBoundingClientRect(){return {left:20,right:320,top:100,bottom:144,width:300};}focus(){}
 }
 let host=new Node();const body=new Node();body.append(host);
 const document={body,documentElement:{clientWidth:390},getElementById:id=>id==='series'?host:null,createElement:tag=>new Node(tag),addEventListener(){}};
 const window={innerHeight:844,addEventListener(){}};
 runInNewContext(readFileSync(join(__dirname,'dist/library-filter-ui.js'),'utf8'),{document,window,Node});
 const config={label:'Series',empty:'All series',placeholder:'Find a series',none:'No series yet. Choose Manage to create one.',values:[],items:[],change(){}};
 window.LibraryFilterUI.sync({series:config});
 const first=host.children[0];first.onclick();
 const menus=()=>body.children.filter(n=>n.attributes.role==='dialog');
 assert.equal(menus()[0].children[2].children[0].textContent,'No series yet. Choose Manage to create one.');
 first.isConnected=false;host=new Node();body.append(host);
 window.LibraryFilterUI.sync({series:{...config,items:[{id:'series-a',label:'Golf'}]}});
 assert.equal(host.children.length,1);assert.notEqual(host.children[0],first);assert.equal(menus().length,1,'the detached menu is removed');
});

test('the Series menu offers New series, named from the search when nothing matches',()=>{
 class Node{
  constructor(tag='div'){this.tag=tag;this.children=[];this.attributes={};this.style={};this.value='';this.hidden=false;this.classList={toggle(){}};this.isConnected=true;}
  append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n);}}
  replaceChildren(...nodes){this.children=[];this.append(...nodes);}
  contains(node){return node===this||this.children.some(c=>c.contains(node));}
  setAttribute(k,v){this.attributes[k]=v;}addEventListener(){}
  querySelectorAll(){return [];}
  getBoundingClientRect(){return {left:20,right:320,top:100,bottom:144,width:300};}focus(){}
 }
 const host=new Node(),body=new Node();body.append(host);
 const document={body,documentElement:{clientWidth:1200},getElementById:id=>id==='series'?host:null,createElement:tag=>new Node(tag),addEventListener(){}};
 const window={innerHeight:900,addEventListener(){}};
 runInNewContext(readFileSync(join(__dirname,'dist/library-filter-ui.js'),'utf8'),{document,window,Node});
 const created=[];
 const config={label:'Series',empty:'All series',placeholder:'Find or name a series',none:'No series yet.',create:{label:'New series',run:name=>created.push(name)},values:[],items:[],change(){}};
 window.LibraryFilterUI.sync({series:{...config,none:'Loading series…',create:null}});
 const trigger=host.children[0];trigger.onclick();
 const menu=body.children.find(n=>n.attributes.role==='dialog'),[,search,list]=menu.children;
 const create=()=>list.children.find(n=>n.className==='multi-filter-create');
 const label=()=>create().children.map(n=>n.textContent).join('');
 assert.equal(list.children[0].textContent,'Loading series…');assert.equal(create(),undefined,'no New series before series load');
 window.LibraryFilterUI.sync({series:config});
 assert.equal(list.children[0].textContent,'No series yet.','an open menu updates when series arrive, even with none');assert.equal(label(),'+New series','an empty menu still lets you start a series');
 search.value='Golf';search.oninput();
 assert.equal(list.children.some(n=>n.className==='multi-filter-empty'),false,'no dead-end “No matches” above the create row');
 assert.equal(label(),'+New series “Golf”');create().onclick();
 assert.deepEqual(created,['Golf']);assert.equal(menu.hidden,true,'choosing it closes the menu');
 window.LibraryFilterUI.sync({series:{...config,items:[{id:'series-a',label:'Golf'}]}});
 trigger.onclick();search.value='golf';search.oninput();
 assert.equal(label(),'+New series','an exact match is not offered again as a new name');create().onclick();assert.deepEqual(created,['Golf','']);
 const plain={...config};delete plain.create;window.LibraryFilterUI.sync({series:plain});trigger.onclick();
 assert.equal(create(),undefined,'menus without a create option, like the library’s, are unchanged');
});

test('a series header shows its newest covers, a clear add action and escaped names',async()=>{
 const id='series-'+require('node:crypto').randomUUID();
 const state={schema_version:1,revision:'r1',series:[{id,name:'Golf <b>tips</b>',projects:['old','new','mid','video-only','plain'],notes:''}]};
 const projects=[
  {id:'old',title:'Old',format:'video',created_at:'2026-10-01T00:00:00Z',cover:'/project-assets/old/a'},
  {id:'new',title:'New',format:'video',created_at:'2026-11-20T00:00:00Z',cover:'/project-assets/new/a'},
  {id:'mid',title:'Mid',format:'carousel',created_at:'2026-11-01T00:00:00Z',cover:'/project-assets/mid/a'},
  {id:'video-only',title:'Video only',format:'video',created_at:'2026-11-10T00:00:00Z',cover_video:'/project-assets/video-only/a'},
  {id:'plain',title:'Plain',format:'video'}
 ];
 const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const context={window:{},document:{addEventListener(){}},esc,URL,URLSearchParams,location:{href:'http://127.0.0.1:4870/'},ProjectFilterModel:model,
  fetch:async()=>({ok:true,json:async()=>state})};
 runInNewContext(readFileSync(join(__dirname,'dist/series-ui.js'),'utf8'),context);
 const api=context.window.ProjectSeries;api.init({projects:()=>projects});await api.refresh();
 const html=api.header(id);
 assert.deepEqual([...html.matchAll(/src="([^"]+)"/g)].map(m=>m[1]),['/project-assets/new/a','/project-assets/video-only/a#t=1','/project-assets/mid/a'],'three newest covers, a video as an early frame');
 assert.match(html,/Add existing projects/);assert.match(html,/New episode/);assert.match(html,/5 projects/);
 assert.doesNotMatch(html,/<b>tips<\/b>/);assert.match(html,/Golf &lt;b&gt;tips&lt;\/b&gt;/);
 assert.equal(api.of('plain').id,id);assert.equal(api.link(id),'http://127.0.0.1:4870/#series='+id);
 assert.match(api.chatRequest(api.byId(id)),/#series=series-/);
});
