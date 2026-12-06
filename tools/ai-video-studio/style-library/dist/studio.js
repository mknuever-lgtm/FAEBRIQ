/* Navigation and previews only. The editing chat and existing project files drive production. */
window.Studio=(()=>{
 const prefStore=(()=>{try{return window.localStorage;}catch{return null;}})();
 let projects=[],loaded=false,failed=false,prefs=ProjectFilterModel.load(prefStore),activeProject=null,activeArtifact=null,frameIndex=0,request=0;
 let currentSection='projects';
 let savingReview=false, routeRequest=0, indexPending=null, lastRefresh=0, pendingUpdate=false;
 const stageChoices=new Map();
 async function loadProjects(){
  if(indexPending)return indexPending;
  indexPending=(async()=>{const r=await fetch('/projects.json',{cache:'no-store'});if(!r.ok)throw Error('The studio could not load the latest projects.');const result=await r.json();projects=result.projects;loaded=true;failed=false;lastRefresh=Date.now();void window.StudioStart?.checkArrival?.(projects);return projects;})();
  try{return await indexPending;}finally{indexPending=null;}
 }
 async function checkUpdates(force=false){
  if(document.hidden||force!==true&&Date.now()-lastRefresh<4000)return;
  const before=JSON.stringify(projects);
  // Series notes and memberships the editing chat saved show up the same way as new project work.
  if(window.ProjectSeries?.loaded){const seen=window.ProjectSeries.revision;window.ProjectSeries.refresh().then(()=>{if(window.ProjectSeries.revision!==seen&&currentSection==='projects')renderCards();}).catch(()=>{});}
  try{await loadProjects();if(before===JSON.stringify(projects))return;
   if(currentSection==='projects')refreshHome();
   else if(currentSection==='project'&&activeProject){
    const updated=projects.find(p=>p.id===activeProject.id);
    if(updated&&JSON.stringify(updated)===JSON.stringify(activeProject))return;
    const params=new URLSearchParams(location.hash.slice(1)),video=$('#project-artifact video');
    if(updated&&!params.has('artifact')&&!window.ProjectFeedback?.hasDraft()&&!window.ProjectScript?.hasDraft()&&!window.ProjectScript?.isEditing()&&!window.ProjectScript?.hasPendingFeedback()&&(!video||video.paused)){
     projectPage(updated,null,0);return;
    }
    pendingUpdate=true;$('#project-update').hidden=false;
    const controls=$('#review-controls');if(controls)controls.innerHTML='<p class="review-save-note">New project information is available. Load it before approving.</p>';
   }
  }catch{if(currentSection==='project'&&$('#project-update')){$('#project-update').hidden=false;$('#project-update-status').textContent='Could not check for new work. You can keep reviewing this version.';}}
 }
 window.addEventListener('focus',()=>checkUpdates(true));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdates(true);});
 setInterval(checkUpdates,20000);
 const h=esc,updateRequestBase=$('#studio-update-request').value;
 const stateLabel=p=>p.stale?'Notes updated':p.review_action==='reopened'?'Changes requested':p.state==='in_progress'&&p.review_decision?.action==='approve'?(p.review_decision.kind==='spoken_cut'?'Spoken cut approved':'Storyboard approved'):({review:'Ready for review',approved:'Approved edit',final:'Final assets ready'}[p.state]||'In progress');
 const projectHash=(p,a=null,f=null)=>{const params=new URLSearchParams({project:p.id});if(a){if(a.type==='script')params.set('stage','script');else params.set('artifact',a.id);}if(f!==null)params.set('frame',String(f+1));return '#'+params;};
 function pause(){document.querySelectorAll('#project-page video').forEach(v=>v.pause());}
 function section(next){
  if(next!=='project')window.ProjectFeedback?.retain();
  currentSection=next;pause();
  for(const id of ['projects','project','guide','library','updates'])$('#'+id+'-page').hidden=id!==next;
  document.querySelectorAll('[data-section]').forEach(a=>{const on=a.dataset.section===(next==='project'?'projects':next);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  const label=next==='project'?(activeProject?.title||'Opening project'):next==='library'?$('#library-nav-label').textContent:next==='guide'?'How it works':next==='updates'?'Updates':'Projects';
  document.title=(window.studioName||'AI Video Studio')+' · '+label;
  $('#studio-footer-note').textContent=next==='library'?'Choose a style. Keep the parts that fit.':'Made in chat. Kept in your studio.';
  updateSelection();
 }
 // A project with only a video shows a frame from it; nothing is generated or saved.
 function coverMedia(p,alt){
  if(p.cover)return '<img src="'+h(p.cover)+'" alt="'+alt+'" loading="lazy">';
  if(p.cover_video)return '<video class="project-cover-frame" src="'+h(p.cover_video)+'#t=1" muted playsinline preload="metadata" disablepictureinpicture tabindex="-1" aria-hidden="true"></video><span class="project-placeholder" hidden>↗</span>';
  return '<span class="project-placeholder">↗</span>';
 }
 document.addEventListener('error',e=>{const video=e.target;if(!video?.classList?.contains('project-cover-frame'))return;const fallback=video.nextElementSibling;video.remove();if(fallback)fallback.hidden=false;},true);
 const shortDate=value=>{const d=new Date(value||'');if(!Number.isFinite(d.getTime()))return '';return d.toLocaleDateString(undefined,{month:'short',day:'numeric',...(d.getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})});};
 const seriesOf=id=>window.ProjectSeries?.of(id)||null;
 function card(p){
  const counts=p.artifacts.length,series=seriesOf(p.id),updated=shortDate(p.updated_at);
  const foot=(series?'<button type="button" class="project-card-series" data-series-open="'+h(series.id)+'" aria-label="Show series '+h(series.name)+'">'+h(series.name)+'</button><span aria-hidden="true">·</span>':'')+'<span>'+(updated?'Updated '+h(updated):counts+' saved versions')+'</span>';
  return '<article class="project-card"><a class="project-cover" href="'+projectHash(p)+'" aria-label="Open project: '+h(p.title)+'">'+coverMedia(p,h(p.title)+' — saved project artwork')+'<span class="project-format">'+({presentation:'Presentation',carousel:'Carousel',video:'Video'}[p.format]||'Project')+'</span><span class="project-state '+h(p.stale?'stale':p.state)+'">'+h(stateLabel(p))+'</span></a><div class="project-card-copy"><p class="project-subtitle">'+h(p.subtitle)+'</p><a class="project-title" href="'+projectHash(p)+'"><h2>'+h(p.title)+'</h2><span>↗</span></a><p>'+h(p.stale?'The project notes have changed. Open the project to read its current status.':p.summary)+'</p><div class="project-card-foot"><span class="project-card-meta">'+foot+'</span><a href="'+projectHash(p)+'">Open project ↗</a></div></div></article>';
 }
 function savePrefs(){ProjectFilterModel.save(prefStore,prefs);}
 const formatLabel=id=>(ProjectFilterModel.formats.find(([value])=>value===id)||[id,id])[1];
 const seriesLabel=id=>id==='none'?'Not in a series':window.ProjectSeries?.byId(id)?.name||'Unavailable series';
 function filterWidgets(){
  if(!window.LibraryFilterUI||!$('#project-series-filter'))return;
  const series=(window.ProjectSeries?.list()||[]).map(s=>({id:s.id,label:s.name})),ready=!!window.ProjectSeries?.loaded;
  // Until series arrive, say so instead of “No series yet”, and hold back New series.
  LibraryFilterUI.sync({
   'project-series-filter':{label:'Series',placeholder:'Find or name a series',empty:'All series',none:ready?'No series yet.':window.ProjectSeries?.failed?'Series couldn’t load. Refresh to try again.':'Loading series…',create:ready?{label:'New series',run:name=>window.ProjectSeries?.create(name)}:null,items:series.length?[...series,{id:'none',label:'Not in a series'}]:[],values:prefs.series,change:values=>{prefs.series=values;savePrefs();renderCards();}},
   'project-format-filter':{label:'Format',placeholder:'Find a format',empty:'All formats',items:ProjectFilterModel.formats.map(([id,label])=>({id,label})),values:prefs.format,change:values=>{prefs.format=values;savePrefs();renderCards();}}
  });
 }
 function renderCards(){
  if(!$('#project-grid'))return;
  const list=ProjectFilterModel.apply(projects,prefs,seriesOf);
  $('#project-grid').innerHTML=list.map(card).join('');$('#project-empty').hidden=!!list.length;
  const one=prefs.series.length===1&&prefs.series[0]!=='none'?window.ProjectSeries?.byId(prefs.series[0]):null;
  $('#project-results').textContent=list.length+' project'+(list.length===1?'':'s')+(one&&!one.deleted_at?' in '+one.name:'');
  $('#series-header-slot').innerHTML=one?window.ProjectSeries.header(one.id):'';
  const emptySeries=one&&!one.deleted_at&&!projects.some(p=>one.projects.includes(p.id));
  $('#project-empty').innerHTML=!projects.length?'<em>Your studio is ready for its first project.</em><p>Your assistant adds your work here as you create in chat.</p>':emptySeries?'<em>This series has no projects yet.</em><p>Add projects you’ve already made, or start a new episode.</p><button type="button" class="secondary" data-series-add="'+h(one.id)+'">Add existing projects</button>':'<em>No projects match.</em><p>Try another name or filter.</p><button type="button" class="text-button" data-clear-project-filters>Clear filters</button>';
  const chips=[...prefs.series.map(id=>['series',id,'Series: '+seriesLabel(id)]),...prefs.format.map(id=>['format',id,'Format: '+formatLabel(id)])];
  $('#project-active-filters').hidden=!chips.length;
  $('#project-active-filters').innerHTML=chips.map(([group,id,label])=>'<button type="button" class="filter-chip" data-remove-project-filter="'+group+'" data-value="'+h(id)+'" aria-label="Remove filter '+h(label)+'">'+h(label)+' <span aria-hidden="true">×</span></button>').join('');
  $('#project-clear-filters').hidden=prefs.status==='all'&&!prefs.series.length&&!prefs.format.length;
  document.querySelectorAll('[data-project-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.projectFilter===prefs.status)));
  $('#project-sort').value=prefs.sort;
  filterWidgets();
 }
 function clearProjectFilters(){prefs={...ProjectFilterModel.defaults(),search:prefs.search,sort:prefs.sort};savePrefs();renderCards();}
 function seriesButton(p){const s=seriesOf(p.id);return '<button type="button" class="secondary project-series-button" data-series-assign="'+h(p.id)+'">'+(s?'Series: '+h(s.name):'Add to series')+'</button>';}
 function loadSeries(){
  if(!window.ProjectSeries||window.ProjectSeries.loaded)return;
  window.ProjectSeries.refresh().catch(()=>{const note=$('#series-status');if(note){note.hidden=false;note.textContent='Series couldn’t load. Your projects are unchanged; refresh to try again.';}}).finally(()=>{if(currentSection==='projects')renderCards();else if(currentSection==='project'&&activeProject&&$('.project-series-button'))$('.project-series-button').outerHTML=seriesButton(activeProject);});
 }
 const formatName=p=>({presentation:'Presentation',carousel:'Carousel',video:'Video',image:'Image'}[p.format]||'Project');
 window.ProjectSeries?.init({projects:()=>projects,meta:p=>[formatName(p),stateLabel(p),shortDate(p.updated_at)&&'Updated '+shortDate(p.updated_at)].filter(Boolean).join(' · '),changed:()=>{if(currentSection==='projects')renderCards();else if(currentSection==='project'&&activeProject&&$('.project-series-button'))$('.project-series-button').outerHTML=seriesButton(activeProject);}});
 function home(){
  activeProject=null;activeArtifact=null;section('projects');
  $('#projects-page').innerHTML=`<div id="home-top" class="home-top"></div>
   <aside class="starter-arrival" id="starter-arrival" hidden><p aria-live="polite"><strong>Your script is ready</strong><span id="starter-arrival-title"></span></p><button class="primary" data-open-starter-draft>Open draft</button></aside>
   <section class="project-list"><div class="project-list-head"><h2>Your projects</h2></div>
    <div class="project-filters" role="group" aria-label="Project status"><button data-project-filter="all">All projects</button><button data-project-filter="in_progress">In progress</button><button data-project-filter="review">To review</button><button data-project-filter="approved">Approved & final</button></div>
    <div class="project-toolbar library-toolbar"><div class="search-wrap"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="project-search" type="search" placeholder="Find a project…" aria-label="Search projects" value="${h(prefs.search)}"></div><div class="collection-filter"><div class="collection-filter-heading"><label for="project-series-filter-trigger">Series</label><button type="button" class="text-button" data-series-manage aria-label="Manage series">Manage</button></div><div id="project-series-filter"></div></div><div class="collection-filter"><div class="collection-filter-heading"><label for="project-format-filter-trigger">Format</label></div><div id="project-format-filter"></div></div><div class="collection-filter toolbar-sort"><div class="collection-filter-heading"><label for="project-sort">Sort by</label></div><select id="project-sort"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="updated">Last updated</option><option value="name">Name A–Z</option></select></div></div>
    <div class="library-result-row project-result-row"><div class="library-result-summary project-result-summary"><p id="project-results" class="library-results" aria-live="polite"></p><div id="project-active-filters" class="active-filters" aria-label="Active project filters" hidden></div><button type="button" class="text-button project-clear-filters" id="project-clear-filters" data-clear-project-filters hidden>Clear filters</button></div></div>
    <p id="series-status" class="project-notice" role="status" hidden></p>
    <div id="series-header-slot"></div><p id="projects-load-error" class="project-notice" role="alert"${failed?'':' hidden'}>The project list couldn’t load. Refresh the studio to try again; your files are still saved.</p><div id="project-grid" class="project-grid"></div><div id="project-empty" class="empty" hidden></div></section>`;
  window.StudioStart?.renderArrival?.();
  loadSeries();renderTop();
  if(!loaded&&!failed){$('#project-results').textContent='Loading…';filterWidgets();}else renderCards();
 }
 // New project data refreshes the top row and the cards in place, so typing, focus and an open menu survive.
 function refreshHome(){
  if(currentSection!=='projects')return;
  if(!$('#home-top')){home();return;}
  $('#projects-load-error').hidden=!failed;renderTop();renderCards();
 }
 // The top of Projects: the unfinished work touched most recently, a way to everything waiting for review, and Start a project.
 function renderTop(){
  const slot=$('#home-top');if(!slot)return;
  const start='<button class="primary" data-start-project>Start a project</button>',head=(title,sub)=>'<div class="home-top-head"><div class="home-top-title">'+title+(sub?'<p>'+sub+'</p>':'')+'</div>'+start+'</div>';
  slot.removeAttribute('aria-busy');
  // While projects load, hold the space quietly instead of showing the first-visit welcome.
  if(!loaded&&!failed){slot.setAttribute('aria-busy','true');slot.innerHTML='<div class="home-top-head"><div class="home-top-title"><span class="home-skeleton-line"></span></div>'+start+'</div><div class="resume-row" aria-hidden="true">'+'<span class="resume-card resume-skeleton"></span>'.repeat(3)+'</div>';return;}
  if(!projects.length){slot.innerHTML=failed?head('<h1>Projects</h1>'):'<section class="home-heading"><div><p class="eyebrow">YOUR CREATIVE HOME</p><h1>Your first video starts here.</h1><p>Create in your editing chat. Review every version here.</p></div>'+start+'</section><div class="first-project"><h2>Bring an idea. We’ll help you shape it.</h2><p>Start with footage, a script, or a few references. A short guided prompt helps you bring the right context to your editing chat.</p><button class="plain-link" data-start-project>Start a project →</button><a href="#videos" class="plain-link">Find inspiration →</a></div>';return;}
  const recent=ProjectFilterModel.recent(projects,3),waiting=projects.filter(p=>ProjectFilterModel.status(p)==='review').length;
  if(!recent.length){slot.innerHTML=head('<h1>All caught up.</h1>','Nothing is in progress or waiting for your review.');return;}
  slot.innerHTML=head('<h1>Pick up where you left off</h1>',waiting?'<button type="button" class="text-button home-review-link" data-show-review>See all '+waiting+' to review →</button>':'')+'<div class="resume-row">'+recent.map(resumeCard).join('')+'</div>';
 }
 function resumeCard(p){
  const updated=shortDate(p.updated_at);
  return '<a class="resume-card" href="'+projectHash(p)+'"><span class="resume-thumb">'+coverMedia(p,'')+'</span><span class="resume-copy"><strong>'+h(p.title)+'</strong><span class="resume-next">'+h(p.next_step||p.summary||'')+'</span><span class="resume-meta"><span class="project-state '+h(p.stale?'stale':p.state)+'">'+h(stateLabel(p))+'</span>'+(updated?'<span>Updated '+h(updated)+'</span>':'')+'</span></span></a>';
 }
 function guide(){
  activeProject=null;section('guide');
  const steps=[
   ['Start with an idea—or your footage.','Develop a script from an idea, a draft or a creator reference in your editing chat. Or bring recorded footage and go straight to the spoken cut. Approve the script when it’s ready, record outside the studio, then bring your raw footage to the editing chat.','You provide the footage and direction.'],
   ['Get the spoken cut right.','Your assistant compares takes, removes bad starts and dead air, and joins complete thoughts into a quick, cohesive cut. Watch this version before the graphics work, then approve the spoken cut in the project or in chat.','Already edited your speech? Skip this stage and preserve the timing.'],
   ['See the idea before the edit.','Review actual storyboard frames: the on-screen copy, your framing, reference clips, transitions and motion ideas. Give feedback until the direction feels right, then approve the storyboard.','Your storyboard stays with the project.'],
   ['Build the full edit.','Your assistant adds captions, genuine product B-roll, motion graphics, purposeful zooms and transitions, sound effects and audio cleanup. Music is optional and follows your brief.','You choose the creative direction; the assistant builds it.'],
   ['Watch. React. Refine.','Review the rendered video. Save a note at a video moment or storyboard scene, then ask your editing chat to apply your saved feedback. You can also give feedback directly in chat. New versions sit beside the accepted baseline; earlier reviews stay accessible.','Review sound and motion in the rendered video, beyond the still frames.'],
   ['Call it final. Keep the style.','Use Approve & mark final in the project, or say it is final in chat. That version is saved in the Reference Library. Reuse its overall feel or a specific technique in your next project.','New outside references are added when you share them as inspiration.']
  ];
  $('#guide-page').innerHTML='<section class="studio-hero guide-hero"><div><p class="eyebrow">THE CREATIVE LOOP</p><h1>Bring your footage.<br><em>Make it yours.</em></h1><p class="lede">The chat is where we create. The studio is where you see the work,<br class="desktop-break"> find inspiration and pick up the next version.</p></div><svg class="guide-loop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 12a9 9 0 0 1 15.357-6.364L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.357 6.364L3 16M8 16H3v5"/></svg></section><div class="workflow-grid">'+steps.map((s,i)=>'<article class="workflow-step"><span class="step-number">0'+(i+1)+'</span><div><h2>'+s[0]+'</h2><p>'+s[1]+'</p><small>'+s[2]+'</small></div></article>').join('')+'</div><section class="guide-start guide-start-callout"><div><p class="eyebrow">YOUR NEXT PROJECT</p><h2>A little context.<br><em>A better start.</em></h2><p>Choose what you’re making and describe your goal. Add a script or references if you have them.</p></div><div><p>Prepare a request, then bring it into your editing chat with your footage or source material.</p><button class="primary" data-start-project>Start a project</button></div></section><section class="guide-reference"><p class="eyebrow">BORROW THE IDEA. MAKE A NEW EDIT.</p><h2>See something you like?</h2><div class="guide-reference-columns"><div><h3>One reference</h3><p>Open a reference to watch the source or <strong>Copy this technique for chat</strong> for a specific excerpt. Use Add moment in the selection bar to capture the player’s current time.</p></div><div><h3>A mix of ideas</h3><p>Use <strong>+</strong> to select excerpts, or add a timestamped moment. <strong>Copy for chat</strong> copies your picks together. Use <strong>Selection</strong> to refine the request.</p></div><div><h3>Your own collection</h3><p>Save a source link with <strong>Add reference</strong>. The next step is <strong>Copy analysis request</strong>; paste it into your editing chat. Skip it for now and the prompt stays with the reference. Bring your own finished edits to chat. Each person builds their own library.</p></div></div><p class="guide-boundary">The + selects here; it doesn’t send a message. Files stay in this local setup. A copied link opens its saved preview and context while the studio is running; sharing media with someone else needs a separate accessible file or source link.</p><a class="plain-link" href="#videos">Browse the Reference Library ↗</a> <a class="plain-link" href="quickstart.html">See reference examples ↗</a></section><div class="guide-footnote"><strong>A home base for the process.</strong> The website organizes existing files, previews and saved review decisions. Work starts when you bring your request to the editing chat. Keep using the same project folder in a new chat so the assistant can read its saved status and continue.</div>';
 }
 function downloads(a){return (a.downloads||[]).map(d=>d.available?'<a href="'+h(d.url)+'" download="'+h(d.path.split('/').pop())+'">'+h(d.label)+' ↓</a>':'<span class="unavailable">'+h(d.label)+' · unavailable</span>').join('');}
 function downloadLink(a,label){return a.available&&a.url?'<a href="'+h(a.url)+'" download="'+h(a.path.split('/').pop())+'">'+label+' ↓</a>':'';}
 function projectPage(p,artifactId,wantedFrame){
  window.ProjectScript?.retain();
  window.ProjectFeedback?.retain();pendingUpdate=false;activeProject=p;section('project');loadSeries();
  const primary=p.artifacts.find(a=>a.id===p.primary_artifact),a=artifactId==='@script'&&p.format==='video'?ReviewLayout.script(p):artifactId?p.artifacts.find(a=>a.id===artifactId):p.stage==='script'&&p.format==='video'?ReviewLayout.script(p):primary;
  $('#project-page').innerHTML=`<a class="project-back" href="#projects">← All projects</a><section class="project-heading compact-heading"><div><p class="eyebrow">${h(p.subtitle||'')}</p><h1>${h(p.title)}</h1><div class="project-status-line"><span class="project-state ${h(p.stale?'stale':p.state)}">${h(stateLabel(p))}</span><span>${h(p.next_step||'')}</span></div></div><div class="project-heading-actions">${seriesButton(p)}<button class="secondary" data-copy-project>Copy project link</button></div></section><div id="project-update" class="project-update" hidden><p id="project-update-status">New work is available. Your current preview and draft are preserved.</p><button class="secondary" data-load-update>Load updates</button></div>${p.stale?'<p class="project-notice">Project notes have changed. Ask your assistant to reconcile the versions before approving.</p>':''}<div id="review-navigation"></div><section id="project-script-panel" hidden></section><section id="project-artifact" aria-label="Version preview"></section>${ReviewLayout.details(p)}`;
  if(!a){activeArtifact=null;$('#project-artifact').innerHTML='<h2>This version is unavailable</h2><p>The exact version in this link is not registered. Your other work is still saved.</p><button class="secondary" data-back-current>View latest version</button>';return;}
  showArtifact(a,Number.isInteger(wantedFrame)?wantedFrame:0,false);
  const requestedTime=Number(new URLSearchParams(location.hash.slice(1)).get('time'));
  const v=$('#project-artifact video');if(v&&Number.isFinite(requestedTime)&&requestedTime>=0){const seek=()=>{if(requestedTime<=v.duration)v.currentTime=requestedTime;};if(v.readyState>=1)seek();else v.addEventListener('loadedmetadata',seek,{once:true});}
 }
 function reviewControls(){
  const box=$('#review-controls'),p=activeProject;if(!box||!p)return;
  const decision=p.review;
  if(activeArtifact?.type==='document'){box.innerHTML='<p class="review-save-note">This is a planning document. Continue with your assistant in chat.</p>';return;}
  if(!decision){box.innerHTML='<p class="review-save-note">Reload the studio to load review actions.</p>';return;}
  if(activeArtifact?.id!==p.primary_artifact){box.innerHTML='';return;}
  const help=decision.action==='reopen'?'Starts another round of changes. Keeps the approved files and history.':decision.kind==='final'?(decision.techniques?.prepared?decision.techniques.count+' technique examples are prepared for this version. Approval saves this as your finished video and preferred reference.':'Makes this your finished version and preferred reference. No technique examples are prepared for this version yet: ask your editing chat to prepare them first, or approve now and use Find its techniques afterwards.'):'Saves this checkpoint’s approval. Continue the next stage in your editing chat.';
  box.innerHTML='<p class="review-target">'+h(decision.checkpoint)+' <strong>'+h(decision.version)+'</strong></p><button class="primary review-action" data-review-action="'+h(decision.action)+'" '+(!decision.enabled||savingReview?'disabled':'')+'>'+h(savingReview?'Saving…':decision.label)+'</button><p class="review-save-note">'+h(p.stale?'Read the updated notes and ask your assistant to refresh this checkpoint.':!decision.enabled?'A registered file is missing. Ask your assistant to relink it before approval.':help)+'</p>'+(decision.action==='reopen'&&decision.kind==='final'&&decision.techniques&&!decision.techniques.prepared&&!decision.techniques.cataloged?'<p class="review-save-note">This finished video has no techniques in your library yet.</p><button class="secondary review-find-techniques" type="button" data-find-techniques="'+h(p.id)+'">Find its techniques</button>':'')+(decision.decided_at?'<p class="review-saved-date">Decision saved '+h(new Date(decision.decided_at).toLocaleDateString())+'</p>':'')+'<p id="review-save-status" class="review-save-status" role="status"></p>';
 }
 async function saveReview(action){
  if(pendingUpdate||savingReview||!activeProject?.review?.enabled||activeArtifact?.id!==activeProject.primary_artifact)return;
  const p=activeProject,decision=p.review;
  if(action!==decision.action)return;
  const body={project_id:p.id,artifact_id:decision.artifact_id,action,revision:decision.revision,request_id:crypto.randomUUID()};
  savingReview=true;reviewControls();
  try{
   const response=await fetch('/review-action',{method:'POST',headers:{'Content-Type':'application/json','X-Studio-Action':'review'},body:JSON.stringify(body)});
   const result=await response.json().catch(()=>({error:'The decision could not be saved. Refresh the project and try again.'}));
   if(!response.ok)throw Error(result.error||'The decision could not be saved.');
   projects=result.projects;loaded=true;
   let libraryError=false;
   if(result.library_changed)try{await window.refreshReferenceCatalog();}catch{libraryError=true;}
   savingReview=false;
   if(currentSection==='project'&&activeProject?.id===p.id){const updated=projects.find(v=>v.id===p.id);projectPage(updated,decision.artifact_id,0);}
   else if(currentSection==='project')reviewControls();
   else if(currentSection==='projects')refreshHome();
   notify(libraryError?'Decision saved. Reload to refresh the library.':action==='reopen'?'Reopened for changes. Describe the update in your editing chat.':decision.kind==='final'?'Approved and saved as final.':'Checkpoint approved. Continue the next stage in chat.');
  }catch(error){
   savingReview=false;
   if(currentSection==='project'&&activeProject?.id===p.id){reviewControls();const status=$('#review-save-status');if(status){status.textContent=error.message;const button=document.createElement('button');button.className='text-button';button.dataset.refreshProject='';button.textContent='Refresh project ↗';status.append(document.createElement('br'),button);}}
   else{if(currentSection==='project')reviewControls();notify(error.message);}
  }
 }
 function showArtifact(a,index=0,update=true){
  const sameStoryboard=activeArtifact?.id===a.id&&!!a.frames;
  window.ProjectFeedback?.retain();window.ProjectScript?.retain();pause();request++;activeArtifact=a;
  frameIndex=Math.max(0,Math.min((a.frames||[]).length-1,index));
  const container=$('#project-artifact');
  container.hidden=a.type==='script';
  $('#project-page').classList.toggle('script-view',a.type==='script');
  if(sameStoryboard&&ReviewLayout.updateFrame(container,a,frameIndex)){
   window.ProjectFeedback?.render(activeProject,a,frameIndex);
   if(update)history.replaceState(null,'',projectHash(activeProject,a,frameIndex));
   return;
  }
  stageChoices.set(activeProject.id+'/'+ReviewLayout.stage(activeProject,a),a.id);
  $('#review-navigation').innerHTML=ReviewLayout.navigation(activeProject,a);
  container.innerHTML=ReviewLayout.content(activeProject,a,frameIndex);
  if(a.frames)ReviewLayout.revealFrame(container);
  reviewControls();window.ProjectFeedback?.render(activeProject,a,frameIndex);window.ProjectTools?.mount(activeProject,a);window.ProjectScript?.mount(activeProject,a);
  if(a.available&&a.type==='document'){
   const token=request;fetch(a.url,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.text();}).then(t=>{if(token===request)container.querySelector('.project-document').innerHTML=ReviewLayout.readable(t);}).catch(()=>{if(token===request)container.querySelector('.project-document').textContent='These notes could not load. Ask your assistant to relink this exact file.';});
  }
  const video=container.querySelector('video');if(video)video.addEventListener('error',()=>{const p=document.createElement('p');p.className='project-notice';p.textContent='This preview could not load. Try reopening this version, or download the video above.';video.parentElement.after(p);});
  if(update){history.replaceState(null,'',projectHash(activeProject,a,a.frames?frameIndex:null));(ReviewLayout.stage(activeProject,a)==='spoken'?$('#review-navigation'):container).scrollIntoView({block:'start',behavior:'auto'});}
 }
 function enlargeFrame(){
  const f=activeArtifact?.frames?.[frameIndex];if(!f?.available)return;
  const dialog=$('#frame-dialog');dialog.querySelector('.frame-lightbox-media').innerHTML=f.media_type==='video'?`<video controls muted playsinline src="${h(f.url)}"></video>`:`<img src="${h(f.url)}" alt="${h(f.title)}">`;
  dialog.querySelector('#frame-dialog-title').textContent=`${frameIndex+1} / ${activeArtifact.frames.length} · ${f.title}`;
  dialog.querySelector('[data-lightbox-step="-1"]').disabled=frameIndex===0;dialog.querySelector('[data-lightbox-step="1"]').disabled=frameIndex===activeArtifact.frames.length-1;
  if(!dialog.open)dialog.showModal();
 }
 async function copy(text,button){
  try{await navigator.clipboard.writeText(text);const old=button.textContent;button.textContent='Copied ✓';setTimeout(()=>{if(button.isConnected)button.textContent=old;},2000);notify('Copied. Paste into your editing chat.');}
  catch{$('#link-text').value=text;$('#link-dialog').showModal();$('#link-text').focus();$('#link-text').select();}
 }
 $('#projects-page').addEventListener('click',e=>{
  const b=e.target.closest('[data-project-filter]');if(b){prefs.status=b.dataset.projectFilter;savePrefs();renderCards();return;}
  const chip=e.target.closest('[data-remove-project-filter]');if(chip){const group=chip.dataset.removeProjectFilter;prefs[group]=prefs[group].filter(v=>v!==chip.dataset.value);savePrefs();renderCards();return;}
  if(e.target.closest('[data-clear-project-filters]')){clearProjectFilters();return;}
  if(e.target.closest('[data-show-review]')){prefs={...ProjectFilterModel.defaults(),sort:prefs.sort,status:'review'};savePrefs();$('#project-search').value='';renderCards();$('.project-list')?.scrollIntoView({behavior:'smooth',block:'start'});}
 });
 $('#projects-page').addEventListener('input',e=>{if(e.target.id==='project-search'){prefs.search=e.target.value.slice(0,4000);savePrefs();renderCards();}});
 $('#projects-page').addEventListener('change',e=>{if(e.target.id==='project-sort'&&ProjectFilterModel.sorts.includes(e.target.value)){prefs.sort=e.target.value;savePrefs();renderCards();}});
 $('#project-page').addEventListener('click',e=>{
  const stage=e.target.closest('[data-stage]');if(stage){const rows=ReviewLayout.versions(activeProject,stage.dataset.stage),chosen=stageChoices.get(activeProject.id+'/'+stage.dataset.stage);return showArtifact(rows.find(a=>a.id===chosen)||rows[0]);}
  if(e.target.closest('[data-load-update]')){if(window.ProjectFeedback?.hasDraft()||window.ProjectScript?.hasDraft()){notify('Save your draft before loading updates.');return;}return route();}
  if(e.target.closest('[data-use-version]'))return copy(`Continue ${activeProject.title} from this saved version as the starting point: ${new URL(projectHash(activeProject,activeArtifact),location.href)}. Create a new revision and preserve approved files and history.`,e.target.closest('[data-use-version]'));
  if(e.target.closest('[data-enlarge-frame]'))return enlargeFrame();
  if(e.target.closest('[data-overview]')){const grid=$('.project-thumbs');grid.classList.toggle('is-overview');e.target.closest('[data-overview]').textContent=grid.classList.contains('is-overview')?'Back to filmstrip':`See all ${activeArtifact.frames.length} ${activeArtifact.type==='carousel'?'slides':'scenes'}`;if(!grid.classList.contains('is-overview'))ReviewLayout.revealFrame($('#project-artifact'));return;}
  const note=e.target.closest('[data-project-note]');if(note){const box=$('#readable-project-note'),p=activeProject;box.hidden=false;box.textContent='Loading…';fetch(p.source_notes[Number(note.dataset.projectNote)].url,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.text();}).then(t=>{if(activeProject===p)box.innerHTML=ReviewLayout.readable(t);}).catch(()=>box.textContent='This note could not load. The original files remain available below.');return;}

  const review=e.target.closest('[data-review-action]');if(review)return saveReview(review.dataset.reviewAction);const find=e.target.closest('[data-find-techniques]');if(find)return window.TechniqueUpkeep?.open(null,find.dataset.findTechniques);
  if(e.target.closest('[data-back-current]')){const a=activeProject.artifacts.find(a=>a.id===activeProject.primary_artifact);return showArtifact(a);}
  if(e.target.closest('[data-refresh-project]')){fetch('/projects.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{projects=data.projects;route();}).catch(()=>notify('The project could not refresh. Restart the local studio.'));return;}
  const copyButton=e.target.closest('[data-copy-project]');if(copyButton){
   const url=new URL(projectHash(activeProject,activeArtifact,activeArtifact?.frames?frameIndex:null),location.href),video=$('#project-artifact video');
   if(video&&activeArtifact?.type==='video'&&video.currentTime>0){const params=new URLSearchParams(url.hash.slice(1));params.set('time',String(Math.round(video.currentTime*1000)/1000));url.hash=params.toString();}
   return copy(url.href,copyButton);
  }
  const artifact=e.target.closest('[data-artifact]');if(artifact){const a=activeProject.artifacts.find(a=>a.id===artifact.dataset.artifact);if(a)showArtifact(a);return;}
  const frame=e.target.closest('[data-project-frame]'),step=e.target.closest('[data-frame-step]');
  if(frame)showArtifact(activeArtifact,Number(frame.dataset.projectFrame));else if(step)showArtifact(activeArtifact,frameIndex+Number(step.dataset.frameStep));
 });
 $('#header-version').textContent=document.querySelector('meta[name=studio-version]').content;
 $('#updates-page').addEventListener('click',async event=>{const button=event.target.closest('[data-copy-update]');if(!button)return;const field=$('#studio-update-request');try{await navigator.clipboard.writeText(field.value);button.textContent='✓ Request copied';$('.update-copy-status').textContent='Paste into your editing chat from your studio folder.';}catch{field.focus();field.select();$('.update-copy-status').textContent='Select and copy the request above, then paste into your editing chat.';}});
 function route(){
  const hash=location.hash.slice(1),params=new URLSearchParams(hash),id=params.get('project');
  const token=++routeRequest;
  if(id||!hash||hash==='projects'||hash.startsWith('how-it-works'))window.scrollTo(0,0);
  if(hash==='updates'){section('updates');const version=document.querySelector('meta[name=studio-version]').content;$('#installed-version').textContent=version;$('#studio-update-request').value=updateRequestBase+'\n\nMy installed version is '+version+'.';window.scrollTo(0,0);return true;}
  if(hash==='how-it-works-start'){history.replaceState(null,'','#projects');home();if(!loaded)loadProjects().then(()=>{if(token===routeRequest)refreshHome();}).catch(()=>{if(token===routeRequest){failed=true;refreshHome();}});requestAnimationFrame(()=>{if(token===routeRequest&&location.hash==='#projects')window.StudioStart?.open();});return true;}
  if(hash==='how-it-works'){guide();return true;}
  // A copied series link shows that whole series; the browser keeps the other filter choices apart.
  if(!id&&params.has('series')){
   prefs={...ProjectFilterModel.defaults(),sort:prefs.sort,series:[params.get('series').slice(0,200)]};savePrefs();
   history.replaceState(null,'','#projects');home();
   const show=()=>{if(token===routeRequest)$('.project-list')?.scrollIntoView({block:'start'});};
   if(!loaded)loadProjects().then(()=>{if(token===routeRequest){refreshHome();show();}}).catch(()=>{if(token===routeRequest){failed=true;refreshHome();}});else requestAnimationFrame(show);
   return true;
  }
  if(id){
   if(activeProject?.id!==id){window.ProjectFeedback?.retain();window.ProjectScript?.retain();section('project');$('#project-page').innerHTML='<p class="studio-loading">Opening the latest saved project information…</p>';}
   loadProjects().then(()=>{if(token!==routeRequest||location.hash.slice(1)!==hash)return;const p=projects.find(p=>p.id===id);if(p)projectPage(p,params.get('stage')==='script'||params.has('script')?'@script':params.get('artifact'),params.has('frame')?Number(params.get('frame'))-1:0);else{$('#project-page').innerHTML='<a href="#projects">← All projects</a><div class="empty"><h2>Project not found</h2><p>This project is not registered in this studio.</p></div>';}}).catch(()=>{if(token===routeRequest)$('#project-page').innerHTML='<p class="project-notice">This project could not refresh. Your files are still saved. Check the studio connection and try the link again.</p>';});
   return true;
  }
  if(!hash||hash==='projects'){home();if(!loaded)loadProjects().then(()=>{if(token===routeRequest)refreshHome();}).catch(()=>{failed=true;refreshHome();});return true;}
  section('library');window.scrollTo(0,0);return false;
 }
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href]');
  if(link){const url=new URL(link.href,location.href);if(url.origin===location.origin&&url.pathname===location.pathname&&url.hash===location.hash&&url.hash.startsWith('#project=')){event.preventDefault();route();return;}}
  const step=event.target.closest('[data-lightbox-step]');if(step){showArtifact(activeArtifact,frameIndex+Number(step.dataset.lightboxStep),true);enlargeFrame();}
 });
 $('#frame-dialog').addEventListener('close',()=>{$('#frame-dialog video')?.pause();});
 return {route,refresh:checkUpdates,get currentSection(){return currentSection;}};
})();
