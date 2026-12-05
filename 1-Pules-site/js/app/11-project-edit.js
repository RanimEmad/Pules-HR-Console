/* ===== script block 11: project-edit-feature ===== */
/* Project details: "Edit project" button -> opens a pre-filled form and saves the changes. */
(function(){
  if (typeof fillProjectDetail !== 'function' || typeof openQuickModal !== 'function') return;
  var _fill = fillProjectDetail;
  var currentId = null;
  fillProjectDetail = function(p){ currentId = p.id; return _fill(p); };

  var btn = document.getElementById('pdEditBtn');
  if (!btn) return;
  btn.addEventListener('click', function(){
    var p = projects.find(function(x){ return x.id === currentId; });
    if (!p) return;
    var o = projOwner(p);
    openQuickModal({
      title: 'Edit Project',
      fields: [
        { key:'name',     label:'Project name', type:'text' },
        { key:'client',   label:'Client', type:'text' },
        { key:'deadline', label:'Deadline', type:'text', placeholder:'e.g. Dec 15, 2026' },
        { key:'status',   label:'Status', type:'select', options:['Planning','In Progress','Needs Review','Completed'] },
        { key:'priority', label:'Priority', type:'select', options:['Low','Medium','High'] },
        { key:'owner',    label:'Project owner', type:'text', placeholder:'Employee name' },
        { key:'budget',   label:'Budget', type:'text', placeholder:'e.g. 15000' },
        { key:'desc',     label:'Description', type:'textarea' }
      ],
      submitLabel: 'Save changes',
      onSubmit: function(v){
        var oldStatus = p.status;
        if (v.name) p.name = v.name;
        p.client = v.client || p.client || 'Internal';
        p.deadline = v.deadline || p.deadline || 'TBD';
        p.status = v.status || p.status;
        p.priority = v.priority || p.priority || 'Medium';
        if (p.status === 'Completed') p.progress = 100;
        else if (oldStatus === 'Completed' && p.progress === 100) p.progress = 90;
        if (v.owner) {
          var emp = employees.find(function(e){ return e.name.toLowerCase() === v.owner.toLowerCase(); });
          if (emp) { p.owner = emp.id; p.ownerName = emp.name; p.team = p.team || []; if (p.team.indexOf(emp.id) < 0) p.team.unshift(emp.id); }
          else { p.owner = null; p.ownerName = v.owner; }
        }
        var b = (v.budget || '').replace(/[^\d.]/g, '');
        p.budget = b ? Number(b) : 0;
        p.desc = v.desc;
        fillProjectDetail(p);
        renderProjects();
        if (typeof renderActionCenter === 'function') renderActionCenter();
        logActivity('✏️', 'Project "' + p.name + '" was updated');
        if (typeof window.showUrgentToast === 'function') window.showUrgentToast(p.name + ' updated');
      }
    });
    // pre-fill the form with the current values
    var set = function(k, val){ var el = document.getElementById('qmf_' + k); if (el) el.value = val == null ? '' : val; };
    set('name', p.name); set('client', p.client); set('deadline', p.deadline);
    set('status', p.status); set('priority', p.priority || 'Medium');
    set('owner', o ? o.name : (p.ownerName || ''));
    set('budget', p.budget != null ? p.budget : ((typeof PROJ_META !== 'undefined' && PROJ_META[p.id] && PROJ_META[p.id].budget) || ''));
    set('desc', p.desc || '');
    // employee-name suggestions for the owner field
    var ownerEl = document.getElementById('qmf_owner');
    if (ownerEl) {
      var dl = document.getElementById('qmOwnerList');
      if (!dl) { dl = document.createElement('datalist'); dl.id = 'qmOwnerList'; document.body.appendChild(dl); }
      dl.innerHTML = employees.map(function(e){ return '<option value="' + escHtml(e.name) + '"></option>'; }).join('');
      ownerEl.setAttribute('list', 'qmOwnerList');
    }
  });
})();

;

