/* Owner collection management. + and all edit-specific directions remain separate. */
window.LibraryCollections=(()=>{
 let state={collections:[],revision:null},pending=null,busy=false,members=[],run=0,undo=null,saveRevision=null,managerRevision=null,renderedCollections=[],openAfterCreate=false;
 const plural=(n,word)=>n+' '+word+(n===1?'':'s');
 // Collection windows share the Start a project and series frame: heading, scrolling body, tinted footer.
 const head=(id,title,leadId,lead,closeAttr)=>'<div class="series-dialog-head"><div><h2 id="'+id+'">'+title+'</h2><p class="series-dialog-lead" id="'+leadId+'">'+lead+'</p></div><button type="button" class="close-button" '+closeAttr+' aria-label="Close">×</button></div>';
 const saveDialog=document.createElement('dialog');saveDialog.id='save-collection-dialog';saveDialog.className='series-dialog collections-window';
 saveDialog.setAttribute('aria-labelledby','save-collection-title');
 saveDialog.innerHTML='<form id="save-collection-form" class="series-dialog-shell">'+head('save-collection-title','Save to a collection','collection-save-summary','','data-close-collection-save')+'<div class="series-dialog-body"><label class="collection-field">Collection<select id="collection-save-choice"></select></label><label id="collection-new-name-field" class="collection-field">Name<input id="collection-new-name" maxlength="80" autocomplete="off" placeholder="e.g. Hooks to try"></label><p class="series-field-hint" id="collection-save-hint"></p><p id="collection-save-error" class="series-error" role="alert"></p></div><div class="series-dialog-foot"><button type="button" class="text-button" data-close-collection-save>Cancel</button><button class="primary" id="collection-save-submit">Save</button></div></form>';
 const manageDialog=document.createElement('dialog');manageDialog.id='manage-collections-dialog';manageDialog.className='series-dialog collections-window';manageDialog.setAttribute('aria-labelledby','manage-collections-title');
 manageDialog.innerHTML='<div class="series-dialog-shell">'+head('manage-collections-title','Your collections','manage-collections-lead','Keep the examples and references you want to borrow from, across creators. Open a collection to add techniques, videos or carousels.','id="close-manage-collections"')+'<div class="series-dialog-body"><p id="collection-manage-status" class="series-manage-status" role="status"></p><div id="collection-manage-undo" class="series-undo" hidden><span>Removed from this collection.</span> <button class="text-button" id="undo-collection-member">Undo</button></div><div id="collection-manage-list"></div><details id="removed-collections"><summary>Removed collections</summary><div id="removed-collections-list"></div></details></div><div class="series-dialog-foot"><button id="new-empty-collection" class="primary">New collection</button></div></div>';
 // Add to a collection, from the collection itself: the same picker as Add existing projects.
 const addDialog=document.createElement('dialog');addDialog.id='collection-add-dialog';addDialog.className='series-dialog collections-window';addDialog.setAttribute('aria-labelledby','collection-add-title');
 addDialog.innerHTML='<form id="collection-add-form" class="series-dialog-shell">'+head('collection-add-title','Add to collection','collection-add-lead','','data-close-collection-add')+'<div class="series-dialog-body series-add-body"><div id="collection-add-source" class="collection-add-source" role="group" aria-label="Show from" hidden><button type="button" class="collection" data-add-source="mine" aria-pressed="false">My work <span></span></button><button type="button" class="collection" data-add-source="reference" aria-pressed="false">Other creators <span></span></button><button type="button" class="collection" data-add-source="all" aria-pressed="false">All</button></div><div class="series-search"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="collection-add-search" class="series-add-search" type="search" autocomplete="off"></div><div id="collection-add-list" class="series-add-list" role="group"></div><p id="collection-add-error" class="series-error" role="alert"></p></div><div class="series-dialog-foot"><span id="collection-add-count" class="series-add-count" aria-live="polite"></span><button type="button" class="text-button" data-close-collection-add>Cancel</button><button class="primary" id="collection-add-submit">Add</button></div></form>';
 document.body.append(saveDialog,manageDialog,addDialog);
 const reviewLatest=document.createElement('button');reviewLatest.type='button';reviewLatest.className='text-button';reviewLatest.textContent='Review latest collections';reviewLatest.hidden=true;
 $('#collection-save-error').after(reviewLatest);
 function memberFor(token){
  const pick=selectionItem(token);if(!pick)return null;
  const {entry:e,x,slide,moment}=pick;
  if(moment)return {kind:'moment',reference_id:e.id,time:moment.time,source:CollectionModel.snapshot(e)};
  if(x)return {kind:'example',technique_id:e.id,example_id:x.id,source:CollectionModel.snapshot(source(x.style_id),x)};
  if(slide)return {kind:'slide',reference_id:e.id,slide,source:CollectionModel.snapshot(e,null,slide)};
  return {kind:'reference',reference_id:e.id,source:CollectionModel.snapshot(e)};
 }
 function currentMember(){return active?memberFor(activeSelectionToken()):null;}
 function adopt(data){state=data;savedCollections=data.collections;updateControls();render();}
 async function reply(response){
  if(!response.headers.get('Content-Type')?.includes('application/json'))throw Error('Collections are unavailable. Restart this studio and try again.');
  const data=await response.json();if(!response.ok)throw Error(data.error||'Couldn’t save the collection.');return data;
 }
 async function refresh(){
  if(pending)return pending;
  pending=(async()=>{const data=await reply(await fetch('/collections',{cache:'no-store'}));adopt(data);return data;})().finally(()=>pending=null);return pending;
 }
 async function change(action,values,expected=state.revision){
  if(busy)throw Error('Wait for the current save to finish.');busy=true;
  const body={action,...values,revision:expected,request_id:crypto.randomUUID()};
  try{const data=await reply(await fetch('/collections',{method:'POST',headers:{'Content-Type':'application/json','X-Studio-Action':'collections'},body:JSON.stringify(body)}));adopt(data);return data;}
  catch(error){try{await refresh();}catch{}throw error;}
  finally{busy=false;}
 }
 function sourceOf(m){
  if(m.kind==='example'){const t=item(m.technique_id),x=t?.examples.find(x=>x.id===m.example_id);return x&&CollectionModel.exampleMember({members:[m]},t,x,entries)?source(x.style_id):null;}
  return entries.find(e=>(e.id===m.reference_id||e.archived_from===m.reference_id)&&(m.kind!=='slide'||e.slides?.[m.slide-1])&&CollectionModel.sameSource(m.source,CollectionModel.snapshot(e,null,m.kind==='slide'?m.slide:null)));
 }
 function title(m){
  const e=sourceOf(m),t=m.kind==='example'?item(m.technique_id):null,x=t?.examples.find(x=>x.id===m.example_id);
  return x?.label||(m.kind==='slide'?'Slide '+m.slide+' · ':m.kind==='moment'?'Moment at '+exact(m.time)+' · ':'')+(e?.title||'Unavailable saved reference');
 }
 function position(m){return m.kind==='example'?(item(m.technique_id)?.title||'Technique'):m.kind==='slide'?'Carousel slide':m.kind==='moment'?'Timestamped moment':'Full reference';}
 const realPoster=src=>src&&src!=='assets/link-reference.svg'?src:'';
 // The picture a member shows in the library: its example frame, slide or reference poster.
 function poster(m){
  const e=sourceOf(m);if(!e)return '';
  if(m.kind==='example')return item(m.technique_id)?.examples.find(x=>x.id===m.example_id)?.poster||'';
  if(m.kind==='slide')return realPoster(e.slides?.[m.slide-1]?.poster)||realPoster(e.poster);
  return realPoster(e.poster);
 }
 const thumb=(src,size='')=>'<span class="series-thumb'+(size?' series-thumb-'+size:'')+'" aria-hidden="true">'+(src?'<img src="'+esc(src)+'" alt="" loading="lazy">':'<span class="series-thumb-empty">↗</span>')+'</span>';
 const firstPoster=c=>c.members.map(poster).find(Boolean)||'';
 function chooseMode(){
  const fresh=$('#collection-save-choice').value==='new';$('#collection-new-name-field').hidden=!fresh;
  $('#collection-new-name').required=fresh;$('#collection-save-submit').textContent=fresh?'Create collection':'Save';
 }
 function choices(){
  const personal=state.collections.filter(c=>!c.deleted_at&&c.kind==='personal');
  return personal.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join('')+'<option value="new">New collection…</option>';
 }
 // With nothing chosen this is New collection; afterwards the new collection opens, ready for Add.
 async function openSave(chosen,{name='',open=false}={}){
  const ticket=++run;members=chosen.filter(Boolean);openAfterCreate=open||!members.length;
  pausePreview();reviewLatest.hidden=true;$('#collection-new-name').value=String(name||'').slice(0,80);$('#collection-save-error').textContent='Loading collections…';
  $('#save-collection-title').textContent=members.length?'Save to a collection':'New collection';
  $('#collection-save-hint').textContent=members.length?'Your selection and directions for this edit stay as they are.':'Then add techniques, videos or carousels. Nothing moves; your library stays as it is.';
  $('#collection-save-submit').disabled=true;$('#collection-save-summary').textContent=members.length?(members.length===1?title(members[0]):members.length+' items to save: '+members.slice(0,3).map(title).join(' · ')+(members.length>3?'…':'')):'Keep the examples and references you want to borrow from, across creators.';
  if(!saveDialog.open)saveDialog.showModal();
  try{
   await refresh();if(ticket!==run||!saveDialog.open)return;saveRevision=state.revision;
   const personal=state.collections.filter(c=>!c.deleted_at&&c.kind==='personal');
   $('#collection-save-choice').innerHTML=choices();
   $('#collection-save-choice').value=personal.length&&members.length?personal[0].id:'new';
   $('#collection-save-choice').parentElement.hidden=!members.length;chooseMode();$('#collection-save-error').textContent='';$('#collection-save-submit').disabled=false;
   if($('#collection-save-choice').value==='new')$('#collection-new-name').focus();
  }catch(error){if(ticket===run&&saveDialog.open)$('#collection-save-error').textContent=error.message;}
 }
 async function create(name=''){return openSave([],{name,open:true});}
 async function manage(){
  pausePreview();$('#collection-manage-status').textContent='Loading collections…';
  if(!manageDialog.open)manageDialog.showModal();
  try{await refresh();renderManager();$('#collection-manage-status').textContent='';}catch(error){$('#collection-manage-status').textContent=error.message;}
 }
 function openCollection(id){
  libraryFilters.saved=[id];rememberFilters();updateControls();render();manageDialog.close();
  if($('#style-dialog').open)closeStyle();if($('#brief-dialog').open)$('#brief-dialog').close();
  history.replaceState(null,'',viewHash());
 }
 function renderManager(){
  managerRevision=state.revision;renderedCollections=state.collections.map(c=>({...c,members:[...c.members]}));
  const rows=renderedCollections.filter(c=>!c.deleted_at);
  $('#collection-manage-list').innerHTML=rows.map(c=>'<section class="collection-manage-row series-manage-row" data-collection-row="'+esc(c.id)+'"><div class="collection-manage-heading">'+thumb(firstPoster(c),'small')+'<div><strong>'+esc(c.name)+'</strong><small>'+plural(c.members.length,'item')+(c.kind==='pack'?' · Creator pack':'')+'</small></div><button class="secondary" data-open-collection="'+esc(c.id)+'">Open</button><details class="reference-menu"><summary aria-label="Options for '+esc(c.name)+'">•••</summary><div class="reference-menu-items">'+(c.kind==='personal'?'<button data-rename-collection="'+esc(c.id)+'">Rename</button>':'')+'<button data-delete-collection="'+esc(c.id)+'">Remove collection</button></div></details></div><div data-rename-slot="'+esc(c.id)+'"></div><details class="collection-contents"><summary>View contents</summary><ul>'+c.members.map((m,i)=>'<li><span class="series-project-row">'+thumb(poster(m),'small')+'<span class="series-project-copy"><strong>'+esc(title(m))+'</strong><small>'+esc(position(m))+'</small></span></span>'+(c.kind==='personal'?'<button class="text-button" data-remove-member="'+esc(c.id)+'" data-member-index="'+i+'">Remove</button>':'')+'</li>').join('')+(!c.members.length?'<li>Open the collection and use Add techniques, Add videos or Add carousels.</li>':'')+'</ul></details></section>').join('')||'<div class="series-empty"><div class="series-empty-art" aria-hidden="true"><span></span><span></span><span></span></div><strong>No collections yet</strong><p>Make one for hooks to try, a client’s look or a launch, then add the techniques and references that belong in it.</p></div>';
  const removed=state.collections.filter(c=>c.deleted_at);$('#removed-collections').hidden=!removed.length;
  $('#removed-collections-list').innerHTML=removed.map(c=>'<div class="removed-collection-row"><span>'+esc(c.name)+'</span><button class="text-button" data-restore-collection="'+esc(c.id)+'">Restore</button></div>').join('');
 }
 // The one collection chosen in the Collections menu, if any.
 function single(){return libraryFilters.saved.length===1?state.collections.find(c=>c.id===libraryFilters.saved[0]&&!c.deleted_at)||null:null;}
 const addNoun=()=>view==='techniques'?'technique':view==='carousels'?'carousel':'video';
 function header(){
  const c=single();if(!c)return '';
  const personal=c.kind==='personal',covers=c.members.map(poster).filter(Boolean).slice(0,3),noun=addNoun();
  return '<section class="series-header collection-header'+(covers.length?' has-covers':'')+'" aria-label="Collection">'+(covers.length?'<div class="series-cover-stack" aria-hidden="true">'+covers.map(src=>thumb(src,'stack')).join('')+'</div>':'')+'<div class="series-header-copy"><p class="eyebrow">'+(personal?'COLLECTION':'CREATOR PACK')+'</p><h2>'+esc(c.name)+'</h2><p>'+plural(c.members.length,'saved item')+'</p></div><div class="series-header-actions">'+(personal?'<button type="button" class="primary" data-collection-add="'+esc(c.id)+'">Add '+noun+'s</button>':'')+'<button type="button" class="secondary" data-collection-manage>Manage collections</button></div></section>';
 }
 // An empty personal collection offers Add instead of Clear filters.
 function empty(count,noun){
  const button=$('#empty-collection-add');if(!button)return;
  const c=single(),plain=!!c&&c.kind==='personal'&&!count&&activeLibraryFilters().length===1&&!$('#search').value.trim();
  button.hidden=!plain;if(!plain)return;
  button.dataset.collectionAdd=c.id;button.textContent='Add '+noun+'s';
  $('#empty em').textContent='No '+noun+'s in this collection yet.';
  $('#empty p').textContent='Add '+noun+'s from your library. They stay where they are; the collection keeps them together.';
  $('#reset').hidden=true;
 }
 let adding=null,addKind='videos',addSource='all',addRows=[],chosen=new Map();
 const date=e=>{const v=Date.parse(e.created_at||e.added_at||e.added_on||'');return Number.isFinite(v)?v:-Infinity;};
 // A technique offers the example its card shows; Save to collection on a technique keeps any other one.
 const featured=t=>{const shown=browseExamples(t),x=example(t,false);return shown.includes(x)?x:shown[0];};
 function candidates(c){
  const items=addKind==='techniques'?browseTechniques().slice().sort((a,b)=>a.title.localeCompare(b.title)):browseEntries().filter(e=>isCarousel(e)===(addKind==='carousels')).sort((a,b)=>date(b)-date(a));
  return CollectionModel.addable(c,addKind,items,entries,techniques,featured);
 }
 function addRowHtml(r){
  const e=r.entry,x=r.example,count=x?browseExamples(r.item).length:0;
  const sub=x?x.label:[e.creator_name||e.creator,addKind==='carousels'?(e.slides?.length?plural(e.slides.length,'slide'):'Carousel'):e.duration?stamp(e.duration):''].filter(Boolean).join(' · ');
  return '<label class="series-add-option"><input type="checkbox" value="'+esc(r.id)+'"'+(chosen.has(r.id)?' checked':'')+'>'+thumb(x?.poster||realPoster(e.poster))+'<span class="series-project-copy"><strong>'+esc(r.item.title)+'</strong><small>'+esc(sub)+'</small>'+(count>1?'<span class="collection-add-note">Adds this example · '+count+' in this technique</span>':'')+'</span></label>';
 }
 function renderAddRows(){
  // Videos and carousels can be narrowed to your work or other creators, like the library page.
  const p=CollectionModel.pick(addRows,$('#collection-add-search').value,addKind==='techniques'?'all':addSource),noun=addNoun();
  const bar=$('#collection-add-source');bar.hidden=addKind==='techniques'||!p.both;
  bar.querySelectorAll('[data-add-source]').forEach(b=>{const k=b.dataset.addSource,on=k===p.source;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));const n=b.querySelector('span');if(n)n.textContent=p.counts[k];});
  const where=p.source==='mine'?'your work':'other creators',other=p.source==='mine'?'Other creators':'My work';
  const none=!addRows.length?'Every '+noun+' in your library is already in this collection.':!p.available?(p.source==='mine'?'All of your '+noun+'s are':'Every '+noun+' from other creators is')+' already in this collection. Try '+other+'.':p.source!=='all'&&p.counts.all?'Nothing from '+where+' matches. Try '+other+'.':'Nothing matches. Try another name or creator.';
  $('#collection-add-list').innerHTML=p.shown.map(addRowHtml).join('')||'<p class="collection-empty">'+none+'</p>';
  addState();
 }
 function addState(){
  const n=chosen.size,noun=addKind==='techniques'?'technique':addKind==='carousels'?'carousel':'video';
  $('#collection-add-count').textContent=n?plural(n,noun)+' selected':'';
  $('#collection-add-submit').textContent=n?'Add '+plural(n,noun):'Add '+noun+'s';$('#collection-add-submit').disabled=!n;
 }
 async function openAdd(id){
  pausePreview();
  try{await refresh();}catch(error){notify(error.message);return;}
  const c=state.collections.find(c=>c.id===id&&!c.deleted_at&&c.kind==='personal');if(!c)return;
  adding=id;addKind=view;addSource=collection;chosen=new Map();addRows=candidates(c);saveRevision=state.revision;
  const noun=addNoun();
  $('#collection-add-title').textContent='Add to '+c.name;
  $('#collection-add-lead').textContent=addKind==='techniques'?'Each technique adds the example its card shows. To keep a different example, open the technique and choose Save to collection.':'Choose '+noun+'s from your library. They stay where they are; the collection keeps them together.';
  $('#collection-add-search').value='';$('#collection-add-search').placeholder='Find a '+noun+'…';$('#collection-add-search').setAttribute('aria-label','Find a '+noun+' to add');
  $('#collection-add-list').setAttribute('aria-label',noun[0].toUpperCase()+noun.slice(1)+'s you can add');$('#collection-add-error').textContent='';
  renderAddRows();if(!addDialog.open)addDialog.showModal();$('#collection-add-search').focus();
 }
 $('#collection-add-search').addEventListener('input',renderAddRows);
 $('#collection-add-source').addEventListener('click',event=>{const b=event.target.closest('[data-add-source]');if(!b)return;addSource=b.dataset.addSource;renderAddRows();});
 $('#collection-add-list').addEventListener('change',event=>{
  const box=event.target.closest('input[type=checkbox]');if(!box)return;const row=addRows.find(r=>r.id===box.value);
  if(box.checked&&row)chosen.set(row.id,row);else chosen.delete(box.value);addState();
 });
 addDialog.querySelectorAll('[data-close-collection-add]').forEach(b=>b.onclick=()=>addDialog.close());
 $('#collection-add-form').onsubmit=async event=>{
  event.preventDefault();if(!adding||!chosen.size||busy)return;
  const c=state.collections.find(c=>c.id===adding),total=chosen.size,noun=addKind==='techniques'?'technique':addKind==='carousels'?'carousel':'video';
  $('#collection-add-submit').disabled=true;$('#collection-add-error').textContent='Saving…';
  try{await change('add',{id:adding,members:[...chosen.values()].map(r=>r.member)},saveRevision);addDialog.close();notify('Added '+plural(total,noun)+' to “'+c.name+'”.');}
  catch(error){
   // Show what is current now, keeping the choices that can still be added.
   const latest=state.collections.find(c=>c.id===adding&&!c.deleted_at);saveRevision=state.revision;
   if(latest){addRows=candidates(latest);chosen=new Map([...chosen].filter(([id])=>addRows.some(r=>r.id===id)).map(([id])=>[id,addRows.find(r=>r.id===id)]));renderAddRows();}
   $('#collection-add-error').textContent=error.message;$('#collection-add-submit').disabled=!chosen.size;
  }
 };
 $('#collection-save-choice').onchange=chooseMode;
 reviewLatest.onclick=async()=>{
  const choice=$('#collection-save-choice').value;reviewLatest.disabled=true;
  try{await refresh();saveRevision=state.revision;
   const personal=state.collections.filter(c=>!c.deleted_at&&c.kind==='personal');
   $('#collection-save-choice').innerHTML=choices();
   $('#collection-save-choice').value=personal.some(c=>c.id===choice)?choice:'new';chooseMode();
   $('#collection-save-error').textContent='Latest collections loaded. Review your choice, then save.';reviewLatest.hidden=true;
  }catch(error){$('#collection-save-error').textContent=error.message;}finally{reviewLatest.disabled=false;}
 };
 saveDialog.querySelectorAll('[data-close-collection-save]').forEach(b=>b.onclick=()=>saveDialog.close());
 saveDialog.addEventListener('close',()=>run++);
 $('#save-collection-form').onsubmit=async event=>{
  event.preventDefault();if(busy)return;const ticket=run;$('#collection-save-submit').disabled=true;$('#collection-save-error').textContent='';
  try{
   const id=$('#collection-save-choice').value;
   const response=await change(id==='new'?'create':'add',id==='new'?{name:$('#collection-new-name').value,members}:{id,members},saveRevision);
   if(ticket===run&&saveDialog.open){
    saveDialog.close();
    if(id==='new'&&openAfterCreate&&response.collection_id){openCollection(response.collection_id);notify('Collection created. Add '+addNoun()+'s whenever you’re ready.');}
    else notify('Saved to your collection. Your editing selection is kept.');
   }
   if(manageDialog.open)renderManager();
  }catch(error){if(ticket===run&&saveDialog.open){$('#collection-save-error').textContent=error.message;reviewLatest.hidden=false;}}
  finally{if(ticket===run)$('#collection-save-submit').disabled=false;}
 };
 $('#manage-collections').onclick=manage;$('#close-manage-collections').onclick=()=>manageDialog.close();
 $('#new-empty-collection').onclick=()=>openSave([],{open:true});
 $('#save-reference-collection').onclick=event=>{event.currentTarget.closest('details').open=false;openSave([currentMember()]);};
 $('#save-example-collection').onclick=()=>openSave([currentMember()]);
 $('#save-selection-collection').onclick=event=>{event.currentTarget.closest('details').open=false;openSave(briefIds.map(memberFor));};
 document.addEventListener('click',event=>{
  const add=event.target.closest('[data-collection-add]');if(add){openAdd(add.dataset.collectionAdd);return;}
  if(event.target.closest('[data-collection-manage]'))manage();
 });
 manageDialog.addEventListener('click',async event=>{
  const open=event.target.closest('[data-open-collection]');if(open)return openCollection(open.dataset.openCollection);
  const rename=event.target.closest('[data-rename-collection]');
  if(rename){
   rename.closest('details').open=false;
   const c=renderedCollections.find(c=>c.id===rename.dataset.renameCollection),slot=manageDialog.querySelector('[data-rename-slot="'+c.id+'"]');
   slot.innerHTML='<form class="collection-rename"><input aria-label="Rename collection" maxlength="80" value="'+esc(c.name)+'"><button class="secondary">Save</button><button type="button" class="text-button" data-cancel-rename>Cancel</button></form>';
   slot.querySelector('[data-cancel-rename]').onclick=()=>slot.replaceChildren();slot.querySelector('input').focus();
   slot.querySelector('form').onsubmit=async e=>{e.preventDefault();try{await change('rename',{id:c.id,name:slot.querySelector('input').value},managerRevision);renderManager();}catch(error){$('#collection-manage-status').textContent=error.message;}};
   return;
  }
  const remove=event.target.closest('[data-remove-member]'),del=event.target.closest('[data-delete-collection]'),restore=event.target.closest('[data-restore-collection]');
  if(!remove&&!del&&!restore||busy)return;
  try{
   const id=remove?.dataset.removeMember||del?.dataset.deleteCollection||restore.dataset.restoreCollection;
   const c=renderedCollections.find(c=>c.id===id);
   const response=await change(remove?'remove':del?'delete':'restore',remove?{id,members:[c.members[Number(remove.dataset.memberIndex)]]}:{id},managerRevision);
   if(remove){const saved=response.collections.find(c=>c.id===id);undo={id,index:saved.history.length-1};$('#collection-manage-undo').hidden=false;}
   else $('#collection-manage-status').textContent=del?'Collection removed. Its library items are kept. Restore it below whenever you want.':'Collection restored.';
   renderManager();
  }catch(error){$('#collection-manage-status').textContent=error.message;}
 });
 $('#undo-collection-member').onclick=async()=>{if(!undo)return;try{await change('undo_remove',undo);undo=null;$('#collection-manage-undo').hidden=true;renderManager();}catch(error){$('#collection-manage-status').textContent=error.message;}};
 window.addEventListener('focus',()=>refresh().catch(()=>{}));
 function details(){
  const member=currentMember(),label=member?.kind==='example'?'Save this example to collection…':member?.kind==='slide'?'Save this slide to collection…':member?.kind==='moment'?'Save this moment to collection…':'Save full reference to collection…';
  $('#save-reference-collection').textContent=label;$('#save-example-collection').setAttribute('aria-label',label);
 }
 return {refresh,openSave,create,manage,openAdd,header,empty,memberFor,details,get loaded(){return state.revision!==null;}};
})();
