(() => {
  const modal = document.getElementById('academicModal');
  const form = document.getElementById('academicForm');
  const title = document.getElementById('modalTitle');
  const saveBtn = document.getElementById('saveAcademicBtn');
  const sessionField = document.getElementById('sessionField');
  const itemNameField = document.getElementById('itemNameField');
  const itemDetailField = document.getElementById('itemDetailField');
  const feedback = document.getElementById('formFeedback');
  const toast = document.getElementById('academicToast');
  let mode = 'session';
  let editingCard = null;
  let toastTimer;

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
  };

  const openModal = (kind = 'session', editing = false) => {
    mode = kind;
    form.reset();
    feedback.textContent = '';
    sessionField.hidden = kind !== 'session';
    itemNameField.hidden = kind === 'session';
    itemDetailField.hidden = kind === 'session';
    document.getElementById('sessionName').required = kind === 'session';
    document.getElementById('startDate').required = kind === 'session' && !editing;
    document.getElementById('endDate').required = kind === 'session' && !editing;
    document.getElementById('itemName').required = kind !== 'session';
    title.textContent = kind === 'session' ? (editing ? 'Edit Academic Session' : 'Create Academic Session') : `Add ${kind === 'class' ? 'Class' : 'Subject'}`;
    saveBtn.textContent = kind === 'session' ? 'Save Session' : `Save ${kind === 'class' ? 'Class' : 'Subject'}`;
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    setTimeout(() => (kind === 'session' ? document.getElementById('sessionName') : document.getElementById('itemName')).focus(), 50);
  };
  const closeModal = () => { modal.classList.remove('show'); modal.setAttribute('aria-hidden', 'true'); editingCard = null; };

  document.querySelectorAll('.create-item').forEach(button => button.addEventListener('click', () => openModal(button.dataset.kind)));
  document.getElementById('closeAcademicModal').addEventListener('click', closeModal);
  document.getElementById('cancelAcademicModal').addEventListener('click', closeModal);
  modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && modal.classList.contains('show')) closeModal(); });

  document.querySelectorAll('.academic-tab').forEach(tab => tab.addEventListener('click', () => {
    document.querySelectorAll('.academic-tab').forEach(item => { item.classList.toggle('active', item === tab); item.setAttribute('aria-selected', String(item === tab)); });
    document.querySelectorAll('.tab-panel').forEach(panel => { panel.hidden = panel.id !== `${tab.dataset.tab}Panel`; });
    const action = document.getElementById('createPrimaryBtn');
    if (tab.dataset.tab === 'sessions') { action.innerHTML = '<i data-lucide="plus"></i><span>Create Session</span>'; action.onclick = () => openModal('session'); }
    else if (tab.dataset.tab === 'classes') { action.innerHTML = '<i data-lucide="plus"></i><span>Add Class</span>'; action.onclick = () => openModal('class'); }
    else { action.innerHTML = '<i data-lucide="plus"></i><span>Add Subject</span>'; action.onclick = () => openModal('subject'); }
    if (window.lucide) lucide.createIcons();
  }));

  document.getElementById('createPrimaryBtn').onclick = () => openModal('session');
  document.querySelectorAll('.edit-session').forEach(button => button.addEventListener('click', () => {
    const card = button.closest('.session-card');
    editingCard = card;
    openModal('session', true);
    document.getElementById('sessionName').value = card.dataset.session;
    showToast(`Editing ${card.dataset.session} session`);
  }));
  document.querySelectorAll('.set-current').forEach(button => button.addEventListener('click', () => {
    const card = button.closest('.session-card');
    document.querySelectorAll('.session-card').forEach(item => {
      item.classList.remove('current-session');
      const badge = item.querySelector('.session-card-top .status-pill');
      if (badge) { badge.textContent = 'Completed'; badge.className = 'status-pill completed'; }
      item.querySelector('.set-current')?.classList.remove('is-hidden');
    });
    card.classList.add('current-session');
    const badge = card.querySelector('.session-card-top .status-pill');
    if (badge) { badge.textContent = 'Current'; badge.className = 'status-pill current'; }
    button.remove();
    document.getElementById('currentSessionStat').textContent = card.dataset.session;
    showToast(`${card.dataset.session} is now the current session.`);
  }));

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (mode === 'session') {
      const name = document.getElementById('sessionName').value.trim();
      const start = document.getElementById('startDate').value;
      const end = document.getElementById('endDate').value;
      if (!name || (!editingCard && (!start || !end))) return;
      if (start && end && new Date(end) <= new Date(start)) { feedback.textContent = 'The end date must be after the start date.'; return; }
      const existing = [...document.querySelectorAll('.session-card')].some(card => card !== editingCard && card.dataset.session === name);
      if (existing) { feedback.textContent = 'This academic session already exists.'; return; }
      if (editingCard) {
        editingCard.dataset.session = name;
        const heading = editingCard.querySelector('.session-card-top h3');
        if (heading && heading.firstChild) heading.firstChild.textContent = `${name} Session `;
        closeModal(); showToast(`${name} session updated.`); return;
      }
      const dateText = value => new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      const card = document.createElement('article');
      card.className = 'session-card'; card.dataset.session = name;
      card.innerHTML = `<div class="session-card-top"><div><h3>${escapeHTML(name)} Session <span class="status-pill upcoming">Upcoming</span></h3><p>${dateText(start)} – ${dateText(end)} <b>•</b> 3 terms</p></div><div class="session-actions"><button class="outline-btn set-current" type="button">Set as Current</button></div></div><div class="term-grid"><div class="term-card"><div><h4>First Term</h4><span class="status-pill upcoming">Upcoming</span></div><p>Dates to be configured</p></div><div class="term-card"><div><h4>Second Term</h4><span class="status-pill upcoming">Upcoming</span></div><p>Dates to be configured</p></div><div class="term-card"><div><h4>Third Term</h4><span class="status-pill upcoming">Upcoming</span></div><p>Dates to be configured</p></div></div>`;
      document.getElementById('sessionList').prepend(card);
      card.querySelector('.set-current').addEventListener('click', () => {
        document.querySelectorAll('.session-card').forEach(item => { item.classList.remove('current-session'); const b = item.querySelector('.session-card-top .status-pill'); if (b) { b.textContent = 'Completed'; b.className = 'status-pill completed'; } });
        card.classList.add('current-session'); const b = card.querySelector('.session-card-top .status-pill'); b.textContent = 'Current'; b.className = 'status-pill current'; card.querySelector('.set-current')?.remove();
        document.getElementById('currentSessionStat').textContent = name; showToast(`${name} is now the current session.`);
      });
      document.getElementById('sessionCount').textContent = `${document.querySelectorAll('.session-card').length} sessions`;
      closeModal(); showToast(`${name} session created.`);
    } else {
      const name = document.getElementById('itemName').value.trim();
      const detail = document.getElementById('itemDetail').value.trim();
      if (!name) return;
      if (mode === 'class') {
        const row = document.createElement('tr');
        row.innerHTML = `<td><strong>${escapeHTML(name)}</strong></td><td>${escapeHTML(detail || 'Not specified')}</td><td>0</td><td>Not assigned</td><td><span class="status-pill current">Active</span></td><td><button class="table-edit" type="button">Edit</button></td>`;
        document.getElementById('classesTable').append(row);
      } else {
        const card = document.createElement('article'); card.className = 'subject-card'; card.dataset.department = detail || 'Other';
        card.innerHTML = `<div class="subject-icon"><i data-lucide="book-open"></i></div><div><h3>${escapeHTML(name)}</h3><p>${escapeHTML(detail || 'Department not assigned')}</p><small>Class levels to be assigned</small></div><button class="table-edit" type="button">Edit</button>`;
        document.getElementById('subjectGrid').append(card); if (window.lucide) lucide.createIcons();
      }
      closeModal(); showToast(`${name} added successfully.`);
    }
  });

  const search = document.getElementById('subjectSearch');
  const filter = document.getElementById('departmentFilter');
  const filterSubjects = () => document.querySelectorAll('.subject-card').forEach(card => {
    const matchesText = card.textContent.toLowerCase().includes((search.value || '').toLowerCase());
    const matchesDepartment = filter.value === 'all' || card.dataset.department === filter.value;
    card.hidden = !(matchesText && matchesDepartment);
  });
  search.addEventListener('input', filterSubjects); filter.addEventListener('change', filterSubjects);

  function escapeHTML(value) { return String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char])); }
})();
