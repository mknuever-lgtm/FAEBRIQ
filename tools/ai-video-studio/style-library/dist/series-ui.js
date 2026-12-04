/* Owner series of projects. One series per project; the editing chat keeps each series' notes. */
window.ProjectSeries=(()=>{
 let state={series:[],revision:null},loaded=false,failed=false,pending=null,busy=false,undo=null,dialogs=null;
 let hooks={projects:()=>[],changed:()=>{}};
 const h=value=>esc(String(value??''));
 const byName=(a,b)=>a.name.localeCompare(b.name,undefined,{sensitivity:'base',numeric:true});
 const live=()=>state.series.filter(s=>!s.deleted_at);
 const list=()=>live().sort(byName);
 const byId=id=>state.series.find(s=>s.id===id)||null;
 const of=projectId=>live().find(s=>s.projects.includes(projectId))||null;
 const recent=()=>live().sort((a,b)=>String(b.updated_at||b.created_at||'').localeCompare(String(a.updated_at||a.created_at||'')))[0]||null;
 const link=id=>new URL('#'+new URLSearchParams({series:id}),location.href).href;
 const plural=(n,word)=>n+' '+word+(n===1?'':'s');
 const project=id=>hooks.projects().find(p=>p.id===id)||null;
 const projectTitle=id=>project(id)?.title||'A project that is no longer registered';
 const details=p=>p&&hooks.meta?hooks.meta(p):'';
 // The project's card picture; a video shows an early frame. Nothing is generated or saved.
 const thumb=(p,size='')=>'<span class="series-thumb'+(size?' series-thumb-'+size:'')+'" aria-hidden="true">'+(p?.cover?'<img src="'+h(p.cover)+'" alt="" loading="lazy" decoding="async">':p?.cover_video?'<video class="project-cover-frame" src="'+h(p.cover_video)+'#t=1" muted playsinline preload="metadata" disablepictureinpicture tabindex="-1"></video><span class="series-thumb-empty" hidden>↗</span>':'<span class="series-thumb-empty">↗</span>')+'</span>';
 const members=s=>ProjectFilterModel.sort(hooks.projects().filter(p=>s.projects.includes(p.id)),'newest');
 const count=s=>s.projects.filter(id=>hooks.projects().some(p=>p.id===id)).length;
 function init(options){hooks={...hooks,...options};}
 async function refresh(){
  if(pending)return pending;
  pending=(async()=>{
   const response=await fetch('/series',{cache:'no-store'}),data=await response.json().catch(()=>({}));
   if(!response.ok)throw Error(data.error||'Series could not load. Your projects are unchanged.');
   state=data;loaded=true;failed=false;return state;
  })();
  try{return await pending;}catch(error){failed=true;throw error;}finally{pending=null;}
 }
 async function change(body){
  if(busy)throw Error('Still saving. Try again in a moment.');
  busy=true;
  try{
   const response=await fetch('/series',{method:'POST',headers:{'Content-Type':'application/json','X-Studio-Action':'series'},body:JSON.stringify({...body,revision:state.revision,request_id:crypto.randomUUID()})});
   const data=await response.json().catch(()=>({error:'The series could not be saved. Refresh and try again.'}));
   if(!response.ok){await refresh().then(()=>hooks.changed()).catch(()=>{});throw Error(data.error||'The series could not be saved.');}
   state=data;loaded=true;failed=false;hooks.changed();return data;
  }finally{busy=false;}
 }
 async function copyText(text,button){
  try{await navigator.clipboard.writeText(text);if(button){const old=button.textContent;button.textContent='Copied ✓';setTimeout(()=>{if(button.isConnected)button.textContent=old;},2000);}notify('Copied. Paste into your editing chat.');}
  catch{$('#link-text').value=text;$('#link-dialog').showModal();$('#link-text').focus();$('#link-text').select();}
 }
 function chatRequest(s){return 'Use my series “'+s.name+'” for this: '+link(s.id)+'\nRead its notes and recent projects, keep its recurring look and structure, and add any new project you register to this series. My request for this video comes first.';}
 function dialog(id,label,html){
  const d=document.createElement('dialog');d.id=id;d.className='series-dialog';d.setAttribute('aria-labelledby',label);d.innerHTML=html;
  d.addEventListener('click',event=>{if(event.target.closest('[data-close-series-dialog]'))d.close();});
  document.body.append(d);return d;
 }
function mount(){
  if(dialogs)return dialogs;
  // Same frame as Start a project: heading, scrolling body, tinted footer.
  const head=(id,title,lead='')=>'<div class="series-dialog-head"><div><h2 id="'+id+'">'+title+'</h2>'+(lead?'<p class="series-dialog-lead" id="'+id+'-lead">'+lead+'</p>':'')+'</div><button type="button" class="close-button" data-close-series-dialog aria-label="Close">×</button></div>';
  const foot=(submit,id,extra='')=>'<div class="series-dialog-foot">'+extra+'<button type="button" class="text-button" data-close-series-dialog>Cancel</button><button class="primary" id="'+id+'">'+submit+'</button></div>';
  const shell=(tag,id,inner)=>'<'+tag+' class="series-dialog-shell"'+(id?' id="'+id+'"':'')+'>'+inner+'</'+tag+'>';
  const search='<div class="series-search"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="series-add-search" class="series-add-search" type="search" placeholder="Find a project…" aria-label="Find a project to add" autocomplete="off"></div>';
  dialogs={
   name:dialog('series-name-dialog','series-name-title',shell('form','series-name-form',head('series-name-title','New series','Group projects that share a show, a launch or a brand.')+'<div class="series-dialog-body"><label class="collection-field">Name<input id="series-name-input" maxlength="80" autocomplete="off" placeholder="e.g. Weekly AI news" required></label><p class="series-field-hint" id="series-name-hint">Your editing chat keeps its look and structure for every new episode.</p><p id="series-name-error" class="series-error" role="alert"></p></div>'+foot('Create series','series-name-submit'))),
   assign:dialog('series-assign-dialog','series-assign-title',shell('form','series-assign-form',head('series-assign-title','Add to a series','A project belongs to one series. Your editing chat reuses its look and structure.')+'<div class="series-dialog-body"><div id="series-assign-summary" class="series-project-row"></div><label class="collection-field">Series<select id="series-assign-choice"></select></label><label id="series-assign-new-field" class="collection-field">Name of the new series<input id="series-assign-name" maxlength="80" autocomplete="off" placeholder="e.g. Weekly AI news"></label><p id="series-assign-note" class="series-field-hint" aria-live="polite"></p><p id="series-assign-error" class="series-error" role="alert"></p></div>'+foot('Save','series-assign-submit'))),
   add:dialog('series-add-dialog','series-add-title',shell('form','series-add-form',head('series-add-title','Add projects','Choose projects you’ve already made. One from another series moves here.')+'<div class="series-dialog-body series-add-body">'+search+'<div id="series-add-list" class="series-add-list" role="group" aria-label="Projects you can add"></div><p id="series-add-error" class="series-error" role="alert"></p></div>'+foot('Add projects','series-add-submit','<span id="series-add-count" class="series-add-count" aria-live="polite"></span>'))),
   manage:dialog('series-manage-dialog','series-manage-title',shell('div','',head('series-manage-title','Your series','Group projects that share a show, a launch or a brand. Open a series to add projects, start a new episode or copy it for chat.')+'<div class="series-dialog-body"><p id="series-manage-status" class="series-manage-status" role="status"></p><div id="series-manage-undo" class="series-undo" hidden><span>Removed from this series.</span> <button type="button" class="text-button" id="series-undo">Undo</button></div><div id="series-manage-list"></div><details id="series-removed" hidden><summary>Removed series</summary><div id="series-removed-list"></div></details></div><div class="series-dialog-foot"><button type="button" id="series-new" class="primary">New series</button></div>'))
  };
  let nameMode=null;
  dialogs.openName=(mode)=>{
   nameMode=mode;const renaming=mode.action==='rename';
   $('#series-name-title').textContent=renaming?'Rename series':'New series';$('#series-name-title-lead').hidden=renaming;$('#series-name-hint').hidden=renaming;
   $('#series-name-input').value=renaming?byId(mode.id)?.name||'':mode.name||'';$('#series-name-error').textContent='';$('#series-name-submit').textContent=renaming?'Save name':'Create series';$('#series-name-submit').disabled=false;
   dialogs.name.showModal();$('#series-name-input').focus();
  };
  $('#series-name-form').addEventListener('submit',async event=>{
   event.preventDefault();const value=$('#series-name-input').value.trim();if(!value||!nameMode)return;
   $('#series-name-submit').disabled=true;$('#series-name-error').textContent='Saving…';
   try{
    const result=await change(nameMode.action==='rename'?{action:'rename',id:nameMode.id,name:value}:{action:'create',name:value,projects:[],move:false});
    dialogs.name.close();renderManager();
    if(nameMode.action==='rename')notify('Renamed to “'+value+'”.');
    else{notify('Created “'+value+'”. Add projects to it next.');if(dialogs.manage.open)dialogs.manage.close();open(result.series_id);}
   }catch(error){$('#series-name-error').textContent=error.message;$('#series-name-submit').disabled=false;}
  });
  // Add to a series, from a project.
  let assigning=null;
  const assignNote=()=>{
   const choice=$('#series-assign-choice').value,currentSeries=of(assigning),chosen=byId(choice);
   $('#series-assign-new-field').hidden=choice!=='new';$('#series-assign-name').required=choice==='new';
   $('#series-assign-note').textContent=choice==='none'&&currentSeries?'Removes it from “'+currentSeries.name+'”. The project itself is unchanged.':currentSeries&&choice!==currentSeries.id&&choice!=='none'?'Moves it out of “'+currentSeries.name+'”.':chosen&&currentSeries?.id===chosen.id?'Already in this series.':'';
   $('#series-assign-submit').textContent=choice==='new'?'Create series':'Save';
  };
  dialogs.openAssign=projectId=>{
   assigning=projectId;const currentSeries=of(projectId),others=list();
   $('#series-assign-title').textContent=currentSeries?'Change series':'Add to a series';const p=project(projectId);$('#series-assign-summary').innerHTML=thumb(p)+'<span class="series-project-copy"><strong>'+h(projectTitle(projectId))+'</strong><small>'+h(details(p))+'</small></span>';
   $('#series-assign-choice').innerHTML=others.map(s=>'<option value="'+h(s.id)+'">'+h(s.name)+'</option>').join('')+'<option value="new">Create a series…</option>'+(currentSeries?'<option value="none">Not in a series</option>':'');
   // Default to where the project is now, else the series you used last, never an arbitrary first entry.
   $('#series-assign-choice').value=currentSeries?.id||recent()?.id||'new';
   $('#series-assign-name').value='';$('#series-assign-error').textContent='';$('#series-assign-submit').disabled=false;assignNote();
   dialogs.assign.showModal();$('#series-assign-choice').focus();
  };
  $('#series-assign-choice').addEventListener('change',assignNote);
  $('#series-assign-form').addEventListener('submit',async event=>{
   event.preventDefault();if(!assigning)return;
   const choice=$('#series-assign-choice').value,currentSeries=of(assigning),title=projectTitle(assigning);
   if(choice===currentSeries?.id){dialogs.assign.close();return;}
   $('#series-assign-submit').disabled=true;$('#series-assign-error').textContent='Saving…';
   try{
    if(choice==='none')await change({action:'remove',id:currentSeries.id,projects:[assigning]});
    else if(choice==='new')await change({action:'create',name:$('#series-assign-name').value.trim(),projects:[assigning],move:true});
    else await change({action:'add',id:choice,projects:[assigning],move:true});
    dialogs.assign.close();
    notify(choice==='none'?'Removed “'+title+'” from “'+currentSeries.name+'”.':'Added “'+title+'” to “'+of(assigning)?.name+'”.');
   }catch(error){$('#series-assign-error').textContent=error.message;$('#series-assign-submit').disabled=false;}
  });
  // Add projects, from a series.
  let adding=null,chosen=new Set();
  const addRows=()=>{
   const s=byId(adding),query=$('#series-add-search').value.trim().toLowerCase();
   const rows=ProjectFilterModel.sort(hooks.projects().filter(p=>!s.projects.includes(p.id)),'newest');
   const shown=rows.filter(p=>!query||[p.title,p.subtitle,of(p.id)?.name].filter(Boolean).join(' ').toLowerCase().includes(query));
   $('#series-add-list').innerHTML=shown.map(p=>{const other=of(p.id);return '<label class="series-add-option"><input type="checkbox" value="'+h(p.id)+'"'+(chosen.has(p.id)?' checked':'')+'>'+thumb(p)+'<span class="series-project-copy"><strong>'+h(p.title)+'</strong><small>'+h(details(p))+'</small>'+(other?'<span class="series-add-move">In “'+h(other.name)+'” · moves here</span>':'')+'</span></label>';}).join('')||'<p class="collection-empty">'+(rows.length?'No projects match. Try another name.':'Every project is already in this series.')+'</p>';
   addState();
  };
  const addState=()=>{const n=chosen.size;$('#series-add-count').textContent=n?plural(n,'project')+' selected':'';$('#series-add-submit').textContent=n?'Add '+plural(n,'project'):'Add projects';$('#series-add-submit').disabled=!n;};
  dialogs.openAdd=seriesId=>{
   const s=byId(seriesId);if(!s||s.deleted_at)return;adding=seriesId;chosen=new Set();
   $('#series-add-title').textContent='Add to '+s.name;
   $('#series-add-search').value='';$('#series-add-error').textContent='';addRows();dialogs.add.showModal();$('#series-add-search').focus();
  };
  $('#series-add-search').addEventListener('input',addRows);
  $('#series-add-list').addEventListener('change',event=>{const box=event.target.closest('input[type=checkbox]');if(!box)return;if(box.checked)chosen.add(box.value);else chosen.delete(box.value);addState();});
  $('#series-add-form').addEventListener('submit',async event=>{
   event.preventDefault();if(!adding||!chosen.size)return;const name=byId(adding)?.name,total=chosen.size;
   $('#series-add-submit').disabled=true;$('#series-add-error').textContent='Saving…';
   try{await change({action:'add',id:adding,projects:[...chosen],move:true});dialogs.add.close();notify('Added '+plural(total,'project')+' to “'+name+'”.');}
   catch(error){$('#series-add-error').textContent=error.message;$('#series-add-submit').disabled=false;}
  });
  // Manage.
  $('#series-new').addEventListener('click',()=>dialogs.openName({action:'create'}));
  $('#series-undo').addEventListener('click',async()=>{if(!undo)return;try{await change({action:'undo_remove',id:undo.id,index:undo.index});undo=null;renderManager();}catch(error){$('#series-manage-status').textContent=error.message;}});
  dialogs.manage.addEventListener('click',async event=>{
   const opened=event.target.closest('[data-open-series]');if(opened){dialogs.manage.close();open(opened.dataset.openSeries);return;}
   const rename=event.target.closest('[data-rename-series]');if(rename){rename.closest('details').open=false;dialogs.openName({action:'rename',id:rename.dataset.renameSeries});return;}
   const remove=event.target.closest('[data-delete-series]'),restore=event.target.closest('[data-restore-series]'),member=event.target.closest('[data-remove-series-project]');
   try{
    if(remove){remove.closest('details').open=false;const s=byId(remove.dataset.deleteSeries);await change({action:'delete',id:s.id});undo=null;$('#series-manage-status').textContent='Removed “'+s.name+'”. Its projects are unchanged. Restore it from Removed series.';}
    else if(restore){const result=await change({action:'restore',id:restore.dataset.restoreSeries});$('#series-manage-status').textContent=result.moved?.length?'Restored. '+plural(result.moved.length,'project')+' stayed in the series it moved to since.':'Restored.';}
    else if(member){const s=byId(member.dataset.removeSeriesProject);await change({action:'remove',id:s.id,projects:[member.dataset.project]});const updated=byId(s.id);undo={id:s.id,index:(updated.history||[]).length-1};$('#series-manage-status').textContent='';}
    else return;
    renderManager();
   }catch(error){$('#series-manage-status').textContent=error.message;}
  });
  return dialogs;
 }
 function renderManager(){
  if(!dialogs?.manage.open)return;
  const rows=list();
  $('#series-manage-undo').hidden=!undo;
  $('#series-manage-list').innerHTML=rows.map(s=>'<section class="collection-manage-row series-manage-row"><div class="collection-manage-heading">'+thumb(members(s)[0],'small')+'<div><strong>'+h(s.name)+'</strong><small>'+plural(count(s),'project')+'</small></div><button type="button" class="secondary" data-open-series="'+h(s.id)+'">Open</button><details class="reference-menu"><summary aria-label="Options for '+h(s.name)+'">•••</summary><div class="reference-menu-items"><button type="button" data-rename-series="'+h(s.id)+'">Rename</button><button type="button" data-delete-series="'+h(s.id)+'">Remove series</button></div></details></div><details class="collection-contents"><summary>View projects</summary><ul>'+s.projects.map(id=>'<li><span class="series-project-row">'+thumb(project(id),'small')+'<span class="series-project-copy"><strong>'+h(projectTitle(id))+'</strong><small>'+h(details(project(id)))+'</small></span></span><button type="button" class="text-button" data-remove-series-project="'+h(s.id)+'" data-project="'+h(id)+'">Remove</button></li>').join('')+(!s.projects.length?'<li>Open the series and use Add existing projects.</li>':'')+'</ul></details></section>').join('')||'<div class="series-empty"><div class="series-empty-art" aria-hidden="true"><span></span><span></span><span></span></div><strong>No series yet</strong><p>Make one for a recurring show, a launch or a brand, then add the projects that belong to it.</p></div>';
  const removed=state.series.filter(s=>s.deleted_at);
  $('#series-removed').hidden=!removed.length;
  $('#series-removed-list').innerHTML=removed.map(s=>'<div class="removed-collection-row"><span>'+h(s.name)+'</span><button type="button" class="text-button" data-restore-series="'+h(s.id)+'">Restore</button></div>').join('');
 }
 async function manage(){
  mount();$('#series-manage-status').textContent='Loading series…';undo=null;
  if(!dialogs.manage.open)dialogs.manage.showModal();
  try{await refresh();$('#series-manage-status').textContent='';}catch(error){$('#series-manage-status').textContent=error.message;}
  renderManager();
 }
 async function create(name=''){
  mount();
  try{if(!loaded)await refresh();}catch(error){notify(error.message);return;}
  dialogs.openName({action:'create',name:String(name||'').slice(0,80)});
 }
 function open(id){location.hash=new URLSearchParams({series:id}).toString();}
 function notesHtml(s){
  if(!s.notes)return '<p class="series-notes-empty">Your editing chat writes these notes when you make a project in this series: its recurring look, structure, sound and sign-off. They appear here once saved.</p>';
  return '<div class="series-notes-text">'+(window.ReviewLayout?.readable?ReviewLayout.readable(s.notes):h(s.notes))+'</div>';
 }
 function header(id){
  const s=byId(id);if(!s)return '';
  if(s.deleted_at)return '<section class="series-header" aria-label="Series"><div class="series-header-copy"><p class="eyebrow">REMOVED SERIES</p><h2>'+h(s.name)+'</h2><p>This series was removed. Its projects are unchanged.</p></div><div class="series-header-actions"><button type="button" class="secondary" data-restore-series-header="'+h(s.id)+'">Restore series</button></div></section>';
  const covers=members(s).slice(0,3),stack=covers.length?'<div class="series-cover-stack" aria-hidden="true">'+covers.map(p=>thumb(p,'stack')).join('')+'</div>':'';
  const n=count(s),noted=s.notes_updated_at?' · Notes updated '+new Date(s.notes_updated_at).toLocaleDateString(undefined,{month:'short',day:'numeric'}):'';
  return '<section class="series-header'+(covers.length?' has-covers':'')+'" aria-label="Series">'+stack+'<div class="series-header-copy"><p class="eyebrow">SERIES</p><h2>'+h(s.name)+'</h2><p>'+plural(n,'project')+noted+'</p></div><div class="series-header-actions"><button type="button" class="primary" data-series-episode="'+h(s.id)+'">New episode</button><button type="button" class="secondary" data-series-add="'+h(s.id)+'">Add existing projects</button><button type="button" class="secondary" data-series-copy="'+h(s.id)+'">Copy series for chat</button><details class="reference-menu series-menu"><summary aria-label="Options for '+h(s.name)+'">•••</summary><div class="reference-menu-items"><button type="button" data-series-rename="'+h(s.id)+'">Rename</button><button type="button" data-series-manage>Manage series</button><button type="button" data-series-remove="'+h(s.id)+'">Remove series</button></div></details></div><details class="series-notes"'+(s.notes?'':' open')+'><summary>Series notes</summary>'+notesHtml(s)+'</details></section>';
 }
 document.addEventListener('click',async event=>{
  const target=event.target.closest('[data-series-episode],[data-series-add],[data-series-copy],[data-series-rename],[data-series-remove],[data-series-manage],[data-series-assign],[data-restore-series-header],[data-series-open]');
  if(!target)return;
  event.preventDefault();target.closest('details')?.removeAttribute('open');
  if(target.dataset.seriesManage!==undefined)return manage();
  if(target.dataset.seriesOpen)return open(target.dataset.seriesOpen);
  mount();
  try{
   if(!loaded)await refresh();
   if(target.dataset.seriesEpisode)return window.StudioStart?.open(target,{series:target.dataset.seriesEpisode});
   if(target.dataset.seriesAdd)return dialogs.openAdd(target.dataset.seriesAdd);
   if(target.dataset.seriesCopy){const s=byId(target.dataset.seriesCopy);if(s)return copyText(chatRequest(s),target);return;}
   if(target.dataset.seriesRename)return dialogs.openName({action:'rename',id:target.dataset.seriesRename});
   if(target.dataset.seriesAssign)return dialogs.openAssign(target.dataset.seriesAssign);
   if(target.dataset.seriesRemove){const s=byId(target.dataset.seriesRemove);await change({action:'delete',id:s.id});notify('Removed “'+s.name+'”. Its projects are unchanged. Restore it from Manage series.');return;}
   if(target.dataset.restoreSeriesHeader){const result=await change({action:'restore',id:target.dataset.restoreSeriesHeader});notify(result.moved?.length?'Restored. '+plural(result.moved.length,'project')+' stayed in the series it moved to since.':'Series restored.');}
  }catch(error){notify(error.message);}
 });
 return {init,refresh,list,byId,of,link,header,manage,create,open,chatRequest,get loaded(){return loaded;},get failed(){return failed;},get revision(){return state.revision;}};
})();
