/* ===== script block 10: recruitment-documents-functionality ===== */
(function(){
 const $=id=>document.getElementById(id); const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const stages=['Applied','Interview','Assessment','Hired'];
 let candidates=[
  {name:'Maya Khalil',role:'Frontend Developer',stage:'Applied',date:'Nov 02',source:'LinkedIn'},
  {name:'Omar Nasser',role:'IT Support Specialist',stage:'Applied',date:'Nov 03',source:'Website'},
  {name:'Lina Haddad',role:'HR Coordinator',stage:'Interview',date:'Oct 30',source:'Referral'},
  {name:'Yazan Saleh',role:'Backend Developer',stage:'Interview',date:'Nov 01',source:'LinkedIn'},
  {name:'Sara Mahmoud',role:'QA Engineer',stage:'Assessment',date:'Oct 28',source:'Website'},
  {name:'Adam Qasem',role:'Data Analyst',stage:'Hired',date:'Oct 25',source:'Referral'}
 ];
 const renderCandidates=()=>{const q=($('candidateSearch')?.value||'').toLowerCase();$('recruitBoard').innerHTML=stages.map(stage=>{const list=candidates.filter(c=>c.stage===stage&&(`${c.name} ${c.role}`.toLowerCase().includes(q)));return `<section class="recruit-stage"><div class="recruit-stage-head"><strong>${stage}</strong><span>${list.length}</span></div>${list.map(c=>{const idx=candidates.indexOf(c), initials=c.name.split(' ').map(x=>x[0]).slice(0,2).join('');return `<article class="candidate-card"><div class="candidate-main"><div class="candidate-avatar">${esc(initials)}</div><div><strong>${esc(c.name)}</strong><small>${esc(c.role)}</small></div></div><div class="candidate-meta"><span>Added ${esc(c.date)}</span><span>${esc(c.source)}</span></div><div class="candidate-actions"><button data-candidate="${idx}" data-action="back" ${stage==='Applied'?'disabled':''}>← Back</button><button class="primary" data-candidate="${idx}" data-action="next">${stage==='Hired'?'✓ Hired':'Move forward →'}</button></div></article>`}).join('')||'<div style="padding:18px 6px;color:var(--ink-faint);font-size:10px">No candidates in this stage</div>'}</section>`}).join('');$('recruitKpis').innerHTML=[['Open roles','4','Across 3 departments'],['Candidates',String(candidates.length),'Active pipeline'],['Interviews',String(candidates.filter(c=>c.stage==='Interview').length),'Ready for review'],['Hired',String(candidates.filter(c=>c.stage==='Hired').length),'Successful placements']].map(x=>`<div class="recruit-kpi"><span>${x[0]}</span><strong>${x[1]}</strong><small>${x[2]}</small></div>`).join('')};
 $('recruitBoard')?.addEventListener('click',e=>{const b=e.target.closest('button[data-candidate]');if(!b)return;const i=Number(b.dataset.candidate),step=b.dataset.action==='next'?1:-1;candidates[i].stage=stages[Math.max(0,Math.min(3,stages.indexOf(candidates[i].stage)+step))];renderCandidates()});$('candidateSearch')?.addEventListener('input',renderCandidates);$('addCandidateBtn')?.addEventListener('click',()=>{const name=prompt('Candidate full name:');if(!name?.trim())return;const role=prompt('Role applied for:','Frontend Developer');if(!role?.trim())return;candidates.unshift({name:name.trim(),role:role.trim(),stage:'Applied',date:'Today',source:'Direct'});renderCandidates()});renderCandidates();
 /* ===== Documents: search, filters, sort, preview / download / remove ===== */
 const DOC_KEY='pules.docs.v1';
 const seedDocs=[
  {id:'d1',name:'Employment Agreement — Nour Zeidan.pdf',type:'Contract',employee:'Nour Zeidan',updated:'2026-11-02',expiry:'2026-12-31',status:'Expiring soon',demo:true},
  {id:'d2',name:'Frontend Development Certificate.pdf',type:'Certificate',employee:'Layla Haddad',updated:'2026-10-28',expiry:'',status:'Verified',demo:true},
  {id:'d3',name:'Workplace Code of Conduct.pdf',type:'Policy',employee:'All employees',updated:'2026-10-20',expiry:'',status:'Verified',demo:true},
  {id:'d4',name:'Employment Agreement — Omar Nasser.pdf',type:'Contract',employee:'Omar Nasser',updated:'2026-10-18',expiry:'2027-10-18',status:'Verified',demo:true},
  {id:'d5',name:'First Aid Training.pdf',type:'Certificate',employee:'Maya Khalil',updated:'2026-10-12',expiry:'2027-01-12',status:'Expiring soon',demo:true}
 ];
 let docs;try{const sv=JSON.parse(localStorage.getItem(DOC_KEY)||'null');docs=Array.isArray(sv)?sv:seedDocs.map(x=>({...x}));}catch(err){docs=seedDocs.map(x=>({...x}));}
 const saveDocs=()=>{try{localStorage.setItem(DOC_KEY,JSON.stringify(docs));}catch(err){}};
 let docFilter='all',docSort='recent';
 const memFiles={};
 /* uploaded files are kept in this browser (IndexedDB) so preview and download keep working after a refresh */
 const docDB=(()=>{let p=null;const open=()=>p||(p=new Promise((res,rej)=>{try{const r=indexedDB.open('pules-docs',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>res(r.result);r.onerror=()=>{p=null;rej(r.error)};}catch(err){p=null;rej(err)}}));
  const run=(mode,fn)=>open().then(db=>new Promise((res,rej)=>{const tx=db.transaction('files',mode);const rq=fn(tx.objectStore('files'));tx.oncomplete=()=>res(rq&&rq.result);tx.onerror=()=>rej(tx.error);}));
  return{put:(k,v)=>run('readwrite',st=>st.put(v,k)),get:k=>run('readonly',st=>st.get(k)),del:k=>run('readwrite',st=>st.delete(k))};})();
 const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const fmtDate=v=>{if(!v)return '';const t=new Date(v+'T00:00:00');return isNaN(t)?String(v):`${t.getDate()} ${MON[t.getMonth()]} ${t.getFullYear()}`};
 const todayISO=()=>{const t=new Date();return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`};
 const extOf=n=>((String(n).split('.').pop()||'file').slice(0,4)).toUpperCase();
 const guessType=n=>{n=String(n).toLowerCase();return /contract|agreement/.test(n)?'Contract':/certificate|training|diploma/.test(n)?'Certificate':/policy|conduct|handbook/.test(n)?'Policy':'Other'};
 const sortDocs=l=>{const f={recent:(x,y)=>String(y.updated).localeCompare(String(x.updated)),oldest:(x,y)=>String(x.updated).localeCompare(String(y.updated)),name:(x,y)=>String(x.name).localeCompare(String(y.name)),expiry:(x,y)=>(x.expiry||'9999').localeCompare(y.expiry||'9999')}[docSort];return l.slice().sort(f)};
 const renderDocs=()=>{const q=($('docsSearch')?.value||'').trim().toLowerCase();const list=sortDocs(docs.filter(d=>(docFilter==='all'||d.type===docFilter||(docFilter==='expiring'&&d.status==='Expiring soon'))&&(`${d.name} ${d.employee}`.toLowerCase().includes(q))));
  $('docsTableBody').innerHTML=list.map(d=>`<tr><td><div class="docs-file"><span class="docs-file-icon">${esc(extOf(d.name))}</span>${esc(d.name)}</div></td><td>${esc(d.type)}</td><td>${esc(d.employee)}</td><td>${esc(fmtDate(d.updated))}</td><td>${d.expiry?esc(fmtDate(d.expiry)):'No expiry'}</td><td><span class="doc-status ${d.status==='Expiring soon'?'warning':''}">${esc(d.status)}</span></td><td><div class="docs-actions"><button type="button" class="docs-act" data-act="preview" data-id="${esc(d.id)}" title="Preview" aria-label="Preview ${esc(d.name)}">↗</button><button type="button" class="docs-act" data-act="download" data-id="${esc(d.id)}" title="Download" aria-label="Download ${esc(d.name)}">↓</button><button type="button" class="docs-act" data-act="remove" data-id="${esc(d.id)}" title="Remove" aria-label="Remove ${esc(d.name)}">✕</button></div></td></tr>`).join('')||'<tr><td colspan="7" style="text-align:center;color:var(--ink-faint);padding:25px">No documents found</td></tr>';
  if($('docsCount'))$('docsCount').textContent=`Showing ${list.length} of ${docs.length} documents`+({Contract:' · Contracts',Certificate:' · Certificates',Policy:' · Policies',Other:' · Other',expiring:' · Needs attention'}[docFilter]||'');
  const expN=docs.filter(d=>d.status==='Expiring soon').length;$('docsSummary').innerHTML=[['Total documents',docs.length,'Across your workspace','▤','sage','all'],['Contracts',docs.filter(d=>d.type==='Contract').length,'Employee agreements','▣','sand','Contract'],['Certificates',docs.filter(d=>d.type==='Certificate').length,'Training & qualifications','✧','sky','Certificate'],['Needs attention',expN,'Expired or due within 60 days','◷','amber','expiring']].map(x=>`<div class="fc-stat${(x[5]==='all'?docFilter==='all':docFilter===x[5])?' is-active':''}" role="button" tabindex="0" data-stat="${x[5]}" aria-pressed="${x[5]===docFilter}" title="Show: ${x[0]}"><span class="fc-stat-ic ${x[4]}">${x[3]}</span><div><small>${x[0]}</small><strong>${x[1]}</strong><em>${x[2]}</em></div></div>`).join('');if($('docsExpiryText'))$('docsExpiryText').textContent=expN?`${expN} document${expN>1?'s':''} need review — check expiry dates and renew where needed.`:'All documents are up to date.'};
 const pickDocStat=el=>{const f=el&&el.dataset.stat;if(!f)return;docFilter=(docFilter===f&&f!=='all')?'all':f;$('docsTabs')?.querySelectorAll('button').forEach(x=>x.classList.toggle('active',docFilter!=='expiring'&&x.dataset.filter===docFilter));renderDocs();const t=document.querySelector('#page-documents .fc-all');if(t&&t.getBoundingClientRect().top>window.innerHeight*.62)t.scrollIntoView({behavior:'smooth',block:'start'})};
 $('docsSummary')?.addEventListener('click',e=>pickDocStat(e.target.closest('.fc-stat[data-stat]')));
 $('docsSummary')?.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest('.fc-stat[data-stat]');if(c){e.preventDefault();pickDocStat(c)}});
 $('docsTabs')?.addEventListener('click',e=>{const b=e.target.closest('button[data-filter]');if(!b)return;docFilter=b.dataset.filter;$('docsTabs').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));renderDocs()});
 $('docsSearch')?.addEventListener('input',renderDocs);
 $('docsSort')?.addEventListener('change',e=>{docSort=e.target.value;renderDocs()});
 $('workspaceDocUpload')?.addEventListener('change',async e=>{const files=[...e.target.files];e.target.value='';for(const f of files){const id='u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);memFiles[id]=f;try{await docDB.put(id,f)}catch(err){}docs.unshift({id,name:f.name,type:guessType(f.name),employee:'Workspace upload',updated:todayISO(),expiry:'',status:'Uploaded',demo:false});}saveDocs();renderDocs()});
 $('docsTableBody')?.addEventListener('click',async e=>{const b=e.target.closest('button[data-act]');if(!b)return;const d=docs.find(x=>x.id===b.dataset.id);if(!d)return;const act=b.dataset.act;
  if(act==='remove'){if(confirm(`Remove "${d.name}" from the documents list?`)){docs=docs.filter(x=>x!==d);delete memFiles[d.id];try{await docDB.del(d.id)}catch(err){}saveDocs();renderDocs()}return}
  if(d.demo){alert(`${d.name}\n\nDemo record\nCategory: ${d.type}\nEmployee: ${d.employee}\nUpdated: ${fmtDate(d.updated)}\nExpiry: ${d.expiry?fmtDate(d.expiry):'No expiry'}\n\nUpload the original file to enable preview and download.`);return}
  let blob=memFiles[d.id];if(!blob){try{blob=await docDB.get(d.id)}catch(err){}}
  if(!blob){alert(`${d.name}\n\nThe file is not stored on this device any more.\nUpload it again to enable preview and download.`);return}
  const url=URL.createObjectURL(blob);
  if(act==='download'){const a=document.createElement('a');a.href=url;a.download=d.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)}
  else{const w=window.open(url,'_blank');if(!w)alert('Your browser blocked the preview window. Use the download button instead.');setTimeout(()=>URL.revokeObjectURL(url),60000)}
 });
 $('docsViewExpiring')?.addEventListener('click',()=>{docFilter='expiring';$('docsTabs')?.querySelectorAll('button').forEach(x=>x.classList.remove('active'));renderDocs();document.querySelector('.fc-all')?.scrollIntoView({behavior:'smooth',block:'start'})});
 renderDocs();
})();

;

