/* ===== script block 3: (no id) ===== */
(function(){

/* =========================================================
   THEME TOGGLE (Light / Dark — site-wide)
========================================================= */

let currentLang = 'en';
const langBtn = document.getElementById('langBtn');
langBtn.addEventListener('click', ()=>{
  currentLang = currentLang==='en' ? 'ar' : 'en';
  langBtn.textContent = currentLang==='en' ? 'EN' : 'AR';
  document.querySelectorAll('[data-en]').forEach(el=>{
    el.textContent = currentLang==='en' ? el.dataset.en : el.dataset.ar;
  });
  const nav = document.querySelector('.sidebar nav');
  if(nav) nav.style.direction = currentLang==='ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('.nav-item').forEach(b=>{ b.style.textAlign = currentLang==='ar' ? 'right' : 'left'; });
});

const themeBtn = document.getElementById('themeBtn');
const savedTheme = localStorage.getItem('pulse-theme');
function applyTheme(isDark, save=true){
  document.body.classList.toggle('dark-mode', isDark);
  document.getElementById('themeIconSun').style.display = isDark ? 'none' : 'inline-block';
  document.getElementById('themeIconMoon').style.display = isDark ? 'inline-block' : 'none';
  themeBtn.setAttribute('aria-pressed', String(isDark));
  themeBtn.setAttribute('title', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
  themeBtn.setAttribute('aria-label', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
  if(save) localStorage.setItem('pulse-theme', isDark ? 'dark' : 'light');
}
applyTheme(savedTheme === 'dark', false);
themeBtn.addEventListener('click', ()=>applyTheme(!document.body.classList.contains('dark-mode')));


/* =========================================================
   DATA FLOW — SANKEY DIAGRAM
========================================================= */

const sankeyColumns = [
  { title:'Sources', nodes:[
      { id:'website',  label:'Website',  value:412 },
      { id:'app',       label:'App',       value:268 },
      { id:'crm',       label:'CRM',       value:155 },
      { id:'partners',  label:'Partners',  value:93  }
  ]},
  { title:'Analysis', nodes:[
      { id:'processing',   label:'Processing',   value:380 },
      { id:'refining',     label:'Refining',     value:277 },
      { id:'aggregation',  label:'Aggregation',  value:271 }
  ]},
  { title:'Transformation', nodes:[
      { id:'cleaning',     label:'Cleaning',     value:370 },
      { id:'enrichment',   label:'Enrichment',   value:280 },
      { id:'storage-t',    label:'Storage',      value:278 }
  ]},
  { title:'Storage', nodes:[
      { id:'datalake',   label:'Data Lake',   value:380 },
      { id:'warehouse',  label:'Warehouse',   value:278 },
      { id:'archive',    label:'Archive',     value:270 }
  ]},
  { title:'Destination', nodes:[
      { id:'reporting',   label:'Reporting',   value:380 },
      { id:'export',      label:'Export',      value:270 },
      { id:'platforma',   label:'Platform A',  value:140 },
      { id:'platformb',   label:'Platform B',  value:138 }
  ]}
];

const sankeyLinks = [
  { s:'website',  t:'processing',  v:230 },
  { s:'website',  t:'refining',    v:182 },
  { s:'app',      t:'processing',  v:150 },
  { s:'app',      t:'aggregation', v:118 },
  { s:'crm',      t:'refining',    v:95  },
  { s:'crm',      t:'aggregation', v:60  },
  { s:'partners', t:'aggregation', v:93  },

  { s:'processing',  t:'cleaning',    v:230 },
  { s:'processing',  t:'enrichment',  v:150 },
  { s:'refining',    t:'cleaning',    v:140 },
  { s:'refining',    t:'storage-t',   v:137 },
  { s:'aggregation', t:'enrichment',  v:130 },
  { s:'aggregation', t:'storage-t',   v:141 },

  { s:'cleaning',    t:'datalake',   v:230 },
  { s:'cleaning',    t:'warehouse',  v:140 },
  { s:'enrichment',  t:'datalake',   v:150 },
  { s:'enrichment',  t:'archive',    v:130 },
  { s:'storage-t',   t:'warehouse',  v:138 },
  { s:'storage-t',   t:'archive',    v:140 },

  { s:'datalake',   t:'reporting',   v:230 },
  { s:'datalake',   t:'export',      v:150 },
  { s:'warehouse',  t:'platforma',   v:140 },
  { s:'warehouse',  t:'platformb',   v:138 },
  { s:'archive',    t:'reporting',   v:150 },
  { s:'archive',    t:'export',      v:120 }
];

const sankeyNodeColor = {
  website:'#1F8A5F', app:'#2E7D52', crm:'#4F8F6B', partners:'#B87710',
  processing:'#4C7BEA', refining:'#9B6FE0', aggregation:'#E0A23B',
  cleaning:'#2E7D52', enrichment:'#C15FD8', 'storage-t':'#E0A23B',
  datalake:'#1F8A5F', warehouse:'#188A67', archive:'#B87710',
  reporting:'#188A67', export:'#1F8A5F', platforma:'#7A9E3B', platformb:'#4F8F6B'
};

const sankeyNodeIcon = {
  website:'🌐', app:'📱', crm:'🗂️', partners:'🤝',
  processing:'⚙️', refining:'🧪', aggregation:'📊',
  cleaning:'🧹', enrichment:'✨', 'storage-t':'🗄️',
  datalake:'💧', warehouse:'🏭', archive:'📦',
  reporting:'📈', export:'📤', platforma:'🔷', platformb:'🔶'
};

let sankeySelected = null; // node id currently picked

function buildSankeyLayout(width, height){
  const padTop = 44, padBottom = 10, nodeW = 104, nodeH = 34;
  const colCount = sankeyColumns.length;
  const colGap = (width - nodeW) / (colCount - 1);
  const usableH = height - padTop - padBottom;
  const maxNodesInCol = Math.max(...sankeyColumns.map(c=>c.nodes.length));
  const slotH = usableH / maxNodesInCol;

  const maxTotal = Math.max(...sankeyColumns.map(c=>c.nodes.reduce((a,n)=>a+n.value,0)));
  const thicknessScale = (usableH*0.8) / maxTotal;

  const byId = {};
  sankeyColumns.forEach((col,ci)=>{
    const n = col.nodes.length;
    const totalSlot = n*slotH;
    let cy = padTop + (usableH - totalSlot)/2 + slotH/2;
    col.nodes.forEach(node=>{
      byId[node.id] = {
        id:node.id, label:node.label, value:node.value, col:ci,
        cx: ci*colGap + nodeW/2, cy,
        x: ci*colGap, w:nodeW, h:nodeH
      };
      cy += slotH;
    });
  });

  return { byId, thicknessScale };
}

function ribbonPath(sx, sy0, sy1, tx, ty0, ty1){
  const mx = (sx+tx)/2;
  return `M${sx},${sy0} C${mx},${sy0} ${mx},${ty0} ${tx},${ty0} L${tx},${ty1} C${mx},${ty1} ${mx},${sy1} ${sx},${sy1} Z`;
}

function renderSankeyKpis(){
  const totalRecords = sankeyColumns[0].nodes.reduce((a,n)=>a+n.value,0);
  document.getElementById('sankeyKpis').innerHTML = `
    <div class="sankey-kpi"><div class="sankey-kpi-label">Records</div><div class="sankey-kpi-value">${totalRecords.toLocaleString()}</div></div>
    <div class="sankey-kpi"><div class="sankey-kpi-label">Active Flows</div><div class="sankey-kpi-value">${sankeyLinks.length}</div></div>
    <div class="sankey-kpi"><div class="sankey-kpi-label">Error Rate</div><div class="sankey-kpi-value">0.3%</div></div>
  `;
}

function nodeConnections(nodeId){
  const incoming = sankeyLinks.filter(l=>l.t===nodeId);
  const outgoing = sankeyLinks.filter(l=>l.s===nodeId);
  return { incoming, outgoing };
}

function labelFor(id){
  for(const c of sankeyColumns){ const n = c.nodes.find(x=>x.id===id); if(n) return n.label; }
  return id;
}

function renderSankeyDetail(nodeId){
  const detail = document.getElementById('sankeyDetail');
  if(!nodeId){
    detail.innerHTML = `<div class="sankey-detail-empty">Select a node to see its inbound and outbound flow breakdown.</div>`;
    return;
  }
  const node = window.__sankeyLayout.byId[nodeId];
  const { incoming, outgoing } = nodeConnections(nodeId);
  const color = sankeyNodeColor[nodeId] || 'var(--brand)';

  const inRows = incoming.length
    ? incoming.map(l=>`<div class="sankey-detail-row"><span>${labelFor(l.s)}</span><strong>${l.v}</strong></div>`).join('')
    : `<div class="sankey-detail-none">No inbound flow — origin node.</div>`;

  const outRows = outgoing.length
    ? outgoing.map(l=>`<div class="sankey-detail-row"><span>${labelFor(l.t)}</span><strong>${l.v}</strong></div>`).join('')
    : `<div class="sankey-detail-none">No outbound flow — endpoint node.</div>`;

  detail.innerHTML = `
    <div class="sankey-detail-head">
      <span class="sankey-detail-dot" style="background:${color}"></span>
      <span class="sankey-detail-title">${node.label}</span>
      <span class="sankey-detail-total">${node.value.toLocaleString()} total</span>
    </div>
    <div class="sankey-detail-grid">
      <div>
        <div class="sankey-detail-col-label">Inbound</div>
        ${inRows}
      </div>
      <div>
        <div class="sankey-detail-col-label">Outbound</div>
        ${outRows}
      </div>
    </div>
  `;
}

function renderSankey(){
  const wrap = document.getElementById('sankeyWrap');
  const width = Math.max(760, sankeyColumns.length*150);
  const height = 300;

  const { byId, thicknessScale } = buildSankeyLayout(width, height);
  window.__sankeyLayout = { byId, thicknessScale };

  const outTotals = {}, inTotals = {};
  sankeyLinks.forEach(l=>{
    outTotals[l.s] = (outTotals[l.s]||0) + l.v;
    inTotals[l.t]  = (inTotals[l.t]||0)  + l.v;
  });

  const outCursor = {}, inCursor = {};
  Object.values(byId).forEach(n=>{
    outCursor[n.id] = n.cy - ((outTotals[n.id]||0)*thicknessScale)/2;
    inCursor[n.id]  = n.cy - ((inTotals[n.id]||0)*thicknessScale)/2;
  });

  const ribbons = sankeyLinks.map(l=>{
    const s = byId[l.s], t = byId[l.t];
    const th = l.v * thicknessScale;
    const sy0 = outCursor[l.s], sy1 = sy0 + th;
    const ty0 = inCursor[l.t], ty1 = ty0 + th;
    outCursor[l.s] += th;
    inCursor[l.t]  += th;
    const color = sankeyNodeColor[l.s] || '#1F8A5F';
    const d = ribbonPath(s.x+s.w, sy0, sy1, t.x, ty0, ty1);
    return `<path class="sankey-ribbon" data-s="${l.s}" data-t="${l.t}" data-v="${l.v}" d="${d}" fill="${color}" fill-opacity="0.34"></path>`;
  }).join('');

  const colTotalById = {};
  sankeyColumns.forEach(col=>{
    const total = col.nodes.reduce((a,n)=>a+n.value,0);
    col.nodes.forEach(n=>{ colTotalById[n.id] = total; });
  });

  const cardsHtml = Object.values(byId).map(n=>{
    const color = sankeyNodeColor[n.id] || '#1F8A5F';
    const icon = sankeyNodeIcon[n.id] || '●';
    const pct = Math.round((n.value / colTotalById[n.id]) * 100);
    return `<div class="sankey-node-card" data-id="${n.id}" style="left:${n.x}px;top:${n.cy - n.h/2}px;width:${n.w}px;height:${n.h}px;">
      <span class="sankey-node-icon" style="background:${color}dd">${icon}</span>
      <div class="sankey-node-text">
        <div class="sankey-node-title">${n.label}</div>
        <div class="sankey-node-num">${n.value.toLocaleString()} · ${pct}%</div>
      </div>
    </div>`;
  }).join('');

  const colHeadsHtml = `<div class="sankey-cols" style="width:${width}px;grid-template-columns:repeat(${sankeyColumns.length},1fr);">${sankeyColumns.map(c=>`<div class="sankey-col-title">${escHtml(c.title)}</div>`).join('')}</div>`;

  wrap.innerHTML = `${colHeadsHtml}<div class="sankey-container" style="width:${width}px;height:${height}px;">
    <svg class="sankey-svg-layer" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${ribbons}</svg>
    ${cardsHtml}
  </div>`;

  let tip = document.getElementById('sankeyTip');
  if(!tip){
    tip = document.createElement('div');
    tip.className = 'sankey-tip';
    tip.id = 'sankeyTip';
    document.body.appendChild(tip);
  }

  let popup = document.getElementById('sankeyPopup');
  if(!popup){
    popup = document.createElement('div');
    popup.className = 'sankey-popup';
    popup.id = 'sankeyPopup';
    document.body.appendChild(popup);
  }

  function hidePopup(){ popup.style.display = 'none'; }

  function showPopup(nodeId, anchorEl){
    const node = window.__sankeyLayout.byId[nodeId];
    const { incoming, outgoing } = nodeConnections(nodeId);
    const color = sankeyNodeColor[nodeId] || '#1F8A5F';

    const rows = (list, other) => list.length
      ? list.map(l=>{
          const pct = Math.round((l.v / node.value) * 100);
          return `<div class="sankey-popup-row"><span>${labelFor(other(l))}</span><b>${l.v}</b><em>${pct}%</em></div>`;
        }).join('')
      : `<div class="sankey-popup-none">—</div>`;

    popup.innerHTML = `
      <button class="sankey-popup-close" id="sankeyPopupClose">×</button>
      <div class="sankey-popup-head">
        <span class="sankey-popup-dot" style="background:${color}"></span>
        <span class="sankey-popup-title">${node.label}</span>
        <span class="sankey-popup-total">${node.value.toLocaleString()}</span>
      </div>
      <div class="sankey-popup-label">Inbound</div>
      ${rows(incoming, l=>l.s)}
      <div class="sankey-popup-label">Outbound</div>
      ${rows(outgoing, l=>l.t)}
    `;

    const r = anchorEl.getBoundingClientRect();
    popup.style.display = 'block';
    const popupW = 216;
    let left = r.left + r.width/2 - popupW/2;
    left = Math.max(10, Math.min(left, window.innerWidth - popupW - 10));
    let top = r.bottom + 10;
    if(top + 260 > window.innerHeight) top = Math.max(10, r.top - 270);
    popup.style.left = left + 'px';
    popup.style.top = top + 'px';

    document.getElementById('sankeyPopupClose').addEventListener('click', (e)=>{
      e.stopPropagation();
      hidePopup();
      sankeySelected = null;
      setDim(null);
      renderSankeyDetail(null);
    });
  }

  function setDim(activeIds){
    wrap.querySelectorAll('.sankey-node-card').forEach(el=>{
      el.classList.toggle('dim', !!activeIds && !activeIds.has(el.dataset.id));
      el.classList.toggle('picked', sankeySelected === el.dataset.id);
    });
    wrap.querySelectorAll('.sankey-ribbon').forEach(el=>{
      const involved = !activeIds || activeIds.has(el.dataset.s) || activeIds.has(el.dataset.t);
      el.classList.toggle('dim', !!activeIds && !involved);
    });
  }

  wrap.querySelectorAll('.sankey-node-card').forEach(el=>{
    el.addEventListener('mouseenter', ()=>{
      if(sankeySelected) return;
      const id = el.dataset.id;
      const { incoming, outgoing } = nodeConnections(id);
      setDim(new Set([id, ...incoming.map(l=>l.s), ...outgoing.map(l=>l.t)]));
    });
    el.addEventListener('mouseleave', ()=>{ if(!sankeySelected) setDim(null); });
    el.addEventListener('click', (e)=>{
      e.stopPropagation();
      const id = el.dataset.id;
      sankeySelected = sankeySelected === id ? null : id;
      if(sankeySelected){
        const { incoming, outgoing } = nodeConnections(sankeySelected);
        setDim(new Set([sankeySelected, ...incoming.map(l=>l.s), ...outgoing.map(l=>l.t)]));
        showPopup(sankeySelected, el);
      } else {
        setDim(null);
        hidePopup();
      }
      renderSankeyDetail(sankeySelected);
    });
  });

  wrap.querySelectorAll('.sankey-ribbon').forEach(el=>{
    el.addEventListener('mousemove', (e)=>{
      tip.style.display = 'block';
      tip.style.left = (e.clientX + 14) + 'px';
      tip.style.top = (e.clientY + 14) + 'px';
      tip.innerHTML = `<strong>${labelFor(el.dataset.s)} → ${labelFor(el.dataset.t)}</strong><span>${el.dataset.v} records</span>`;
    });
    el.addEventListener('mouseleave', ()=>{ tip.style.display = 'none'; });
    el.addEventListener('click', (e)=>{
      e.stopPropagation();
      hidePopup();
      sankeySelected = null;
      setDim(new Set([el.dataset.s, el.dataset.t]));
      renderSankeyDetail(el.dataset.s);
    });
  });

  wrap.addEventListener('click', (e)=>{
    if(e.target === wrap || e.target.classList.contains('sankey-container')){
      sankeySelected = null;
      setDim(null);
      renderSankeyDetail(null);
      hidePopup();
    }
  });

  document.addEventListener('click', (e)=>{
    if(popup.style.display === 'block' && !popup.contains(e.target) && !e.target.closest('.sankey-node-card')){
      hidePopup();
    }
  });
}



/* =========================================================
   SKILLS RADAR (unused — kept for reference, not called)
========================================================= */

const skillsData = {
  frontend: {
    color:'#1F8A5F',
    axes:[
      { label:'JavaScript', value:85 },
      { label:'TypeScript', value:80 },
      { label:'React', value:92 },
      { label:'Node.js', value:76 },
      { label:'CSS/SCSS', value:88 },
      { label:'HTML', value:95 },
      { label:'GraphQL', value:58 },
      { label:'Testing', value:71 }
    ]
  },
  backend: {
    color:'#4F8F6B',
    axes:[
      { label:'Node.js', value:82 },
      { label:'Databases', value:88 },
      { label:'API Design', value:85 },
      { label:'Python', value:75 },
      { label:'Docker', value:70 },
      { label:'System Design', value:78 },
      { label:'Security', value:65 },
      { label:'Testing', value:80 }
    ]
  }
};

let skillsTrack = 'frontend';

function polarPoint(cx, cy, r, angleDeg){
  const rad = (Math.PI/180) * angleDeg;
  return { x: cx + r*Math.cos(rad), y: cy + r*Math.sin(rad) };
}

function renderRadar(track){
  const data = skillsData[track];
  const size = 300, cx = 150, cy = 158, radius = 100, labelR = radius + 26;
  const n = data.axes.length;
  const step = 360 / n;

  const rings = [0.25, 0.5, 0.75, 1].map(f=>{
    const pts = data.axes.map((a,i)=>{
      const p = polarPoint(cx, cy, radius*f, -90 + i*step);
      return `${p.x},${p.y}`;
    }).join(' ');
    return `<polygon class="radar-grid-ring" points="${pts}"></polygon>`;
  }).join('');

  const spokes = data.axes.map((a,i)=>{
    const p = polarPoint(cx, cy, radius, -90 + i*step);
    return `<line class="radar-spoke" x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}"></line>`;
  }).join('');

  const valuePts = data.axes.map((a,i)=>{
    const p = polarPoint(cx, cy, radius*(a.value/100), -90 + i*step);
    return { x:p.x, y:p.y, ...a };
  });
  const areaD = valuePts.map((p,i)=> (i===0?'M':'L') + p.x + ',' + p.y).join(' ') + ' Z';

  const dots = valuePts.map((p,i)=>
    `<circle class="radar-dot" cx="${p.x}" cy="${p.y}" r="4" fill="${data.color}" stroke="var(--surface)" stroke-width="1.5" data-label="${p.label}" data-value="${p.value}"></circle>`
  ).join('');

  const labels = data.axes.map((a,i)=>{
    const p = polarPoint(cx, cy, labelR, -90 + i*step);
    const anchor = Math.abs(p.x - cx) < 6 ? 'middle' : (p.x > cx ? 'start' : 'end');
    return `<text class="radar-axis-label" x="${p.x}" y="${p.y - 3}" text-anchor="${anchor}">${a.label}</text>
      <text class="radar-axis-value" x="${p.x}" y="${p.y + 9}" text-anchor="${anchor}">${a.value}</text>`;
  }).join('');

  document.getElementById('radarWrap').innerHTML = `
    <svg width="${size}" height="${size+16}" viewBox="0 0 ${size} ${size+16}">
      ${rings}
      ${spokes}
      <path class="radar-area" d="${areaD}" fill="${data.color}" fill-opacity="0.22" stroke="${data.color}" stroke-width="2" stroke-linejoin="round"></path>
      ${dots}
      ${labels}
    </svg>
  `;

  document.getElementById('radarLegend').innerHTML = data.axes.map(a=>`
    <div class="radar-legend-item">
      <span class="radar-legend-name"><span class="dot" style="background:${data.color}"></span>${a.label}</span>
      <strong>${a.value}</strong>
    </div>
  `).join('');

  const tip = document.getElementById('sankeyTip') || (()=>{
    const t = document.createElement('div');
    t.className = 'sankey-tip'; t.id = 'sankeyTip';
    document.body.appendChild(t);
    return t;
  })();

  document.querySelectorAll('#radarWrap .radar-dot').forEach(el=>{
    el.addEventListener('mousemove', (e)=>{
      tip.style.display = 'block';
      tip.style.left = (e.clientX + 14) + 'px';
      tip.style.top = (e.clientY + 14) + 'px';
      tip.innerHTML = `<strong>${el.dataset.label}</strong><span>${el.dataset.value} / 100</span>`;
    });
    el.addEventListener('mouseleave', ()=>{ tip.style.display = 'none'; });
  });
}

})();

;

