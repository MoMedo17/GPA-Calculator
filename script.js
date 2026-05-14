/**
 * AcademiCalc v3 — GPA & CGPA Calculator
 * FoE · MTE Program
 *
 * Full dynamic semester system:
 *  - Custom course addition with modal
 *  - Course import from any semester
 *  - Summer semester support
 *  - Dynamic semester add / rename / delete
 *  - Full localStorage persistence
 *  - JSON export / import
 */

'use strict';

/* ============================================================
   1. GRADE MAP
   ============================================================ */
const GRADE_POINTS = {
  'A+': 4.0, 'A': 3.7, 'B+': 3.3, 'B': 3.0,
  'C+': 2.7, 'C': 2.3, 'D+': 2.0, 'D': 1.7,
  'F': 1.0, 'WF': 1.0, 'IF': 1.0,
};
const GRADE_OPTIONS = ['A+','A','B+','B','C+','C','D+','D','F','WF'];

/* ============================================================
   2. BUILT-IN STUDY PLAN — now seeded into dynamic state
   ============================================================ */
const BUILTIN_PLAN = [
  { id: 'sem-1', label: 'Semester 1', type: 'regular', order: 1, courses: [
    { id: 'c-lra101', code:'LRA 101', name:'Japanese Culture', credits:2 },
    { id: 'c-lra405', code:'LRA 405', name:'Key Skills Seminar (1)', credits:2 },
    { id: 'c-lra401', code:'LRA 401', name:'Japanese Language (1)', credits:1 },
    { id: 'c-mth111', code:'MTH 111', name:'Mathematics (1) (Calculus + Linear Algebra)', credits:3 },
    { id: 'c-phy111', code:'PHY 111', name:'Physics (1)', credits:3 },
    { id: 'c-chm111', code:'CHM 111', name:'Chemistry (1)', credits:2 },
    { id: 'c-phy112', code:'PHY 112', name:'Basic Sciences Lab-1 (Physics (1))', credits:1 },
    { id: 'c-chm112', code:'CHM 112', name:'Basic Sciences Lab-2 (Chemistry (1))', credits:1 },
    { id: 'c-mce111', code:'MCE 111', name:'Mechanics (Statics + Dynamics)', credits:3 },
    { id: 'c-ime111', code:'IME 111', name:'Safety and Risk Management', credits:2 },
  ]},
  { id: 'sem-2', label: 'Semester 2', type: 'regular', order: 2, courses: [
    { id: 'c-lra402', code:'LRA 402', name:'Japanese Language (2)', credits:1 },
    { id: 'c-lra406', code:'LRA 406', name:'Key Skills Seminar (2)', credits:2 },
    { id: 'c-mth121', code:'MTH 121', name:'Mathematics (2) (Calculus + Linear Algebra)', credits:3 },
    { id: 'c-phy121', code:'PHY 121', name:'Physics (2)', credits:3 },
    { id: 'c-chm121', code:'CHM 121', name:'Chemistry (2)', credits:2 },
    { id: 'c-phy122', code:'PHY 122', name:'Basic Science Lab-3 (Physics (2))', credits:1 },
    { id: 'c-chm122', code:'CHM 122', name:'Basic Science Lab-4 (Chemistry (2))', credits:1 },
    { id: 'c-epe121', code:'EPE 121', name:'Electrical Engineering (Circuits + Machines)', credits:3 },
    { id: 'c-epe122', code:'EPE 122', name:'Electrical Engineering Lab (Circuits + Machines)', credits:1 },
    { id: 'c-ime121', code:'IME 121', name:'Engineering Drawing', credits:3 },
  ]},
  { id: 'sem-3', label: 'Semester 3', type: 'regular', order: 3, courses: [
    { id: 'c-lra301', code:'LRA 301', name:'Environment and Earth Science', credits:2 },
    { id: 'c-mth211', code:'MTH 211', name:'Probability and Statistics', credits:2 },
    { id: 'c-cse211', code:'CSE 211', name:'Computer Programming', credits:2 },
    { id: 'c-cse212', code:'CSE 212', name:'Computer Programming Lab', credits:1 },
    { id: 'c-ece211', code:'ECE 211', name:'Introduction to Electronics Engineering', credits:2 },
    { id: 'c-ece212', code:'ECE 212', name:'Electronics Engineering Lab', credits:1 },
    { id: 'c-cpe211', code:'CPE 211', name:'Introduction to Energy, Environmental and Chemical Engineering', credits:2 },
    { id: 'c-cpe212', code:'CPE 212', name:'Introduction to Energy, Environmental and Chem. Eng. Lab', credits:1 },
    { id: 'c-mse221', code:'MSE 221', name:'Fundamentals of Materials Science', credits:2 },
    { id: 'c-mse222', code:'MSE 222', name:'Materials Science Lab', credits:1 },
    { id: 'c-ime211', code:'IME 211', name:'Introduction to Manufacturing Processes', credits:2 },
    { id: 'c-ime212', code:'IME 212', name:'Manufacturing Processes Laboratory', credits:1 },
  ]},
  { id: 'sem-4', label: 'Semester 4', type: 'regular', order: 4, courses: [
    { id: 'c-lra202', code:'LRA 202', name:'Peace Studies', credits:2 },
    { id: 'c-lra103', code:'LRA 103', name:'Fine Arts Appreciation, Drawing, and Painting', credits:2 },
    { id: 'c-lraxx4', code:'LRA xxx', name:'UR Elective 1', credits:2 },
    { id: 'c-bio121', code:'BIO 121', name:'Fundamental of Life Science', credits:2 },
    { id: 'c-epe221', code:'EPE 221', name:'Measurements and Instrumentations', credits:2 },
    { id: 'c-epe222', code:'EPE 222', name:'Measurements and Instrumentations Lab', credits:1 },
    { id: 'c-mte211', code:'MTE 211', name:'Theory of Machines', credits:3 },
    { id: 'c-ime221', code:'IME 221', name:'Project Management', credits:2 },
    { id: 'c-ere221', code:'ERE 221', name:'Thermo-Fluids', credits:2 },
    { id: 'c-ere222', code:'ERE 222', name:'Thermo-Fluids Lab', credits:1 },
  ]},
  { id: 'sem-5', label: 'Semester 5', type: 'regular', order: 5, courses: [
    { id: 'c-lraxx5', code:'LRA xxx', name:'UR Elective 2', credits:2 },
    { id: 'c-mte311', code:'MTE 311', name:'Seminar on MTE', credits:2 },
    { id: 'c-mte312', code:'MTE 312', name:'Applied Numerical Analysis', credits:3 },
    { id: 'c-mte313', code:'MTE 313', name:'Strength of Materials', credits:3 },
    { id: 'c-mte314', code:'MTE 314', name:'Mechanical Vibrations', credits:2 },
    { id: 'c-mte315', code:'MTE 315', name:'Mechanical Vibrations Lab', credits:1 },
    { id: 'c-ece221', code:'ECE 221', name:'Digital Logic Design', credits:2 },
    { id: 'c-ece222', code:'ECE 222', name:'Digital Logic Design Lab', credits:1 },
  ]},
  { id: 'sem-6', label: 'Semester 6', type: 'regular', order: 6, courses: [
    { id: 'c-lra102', code:'LRA 102', name:'Introduction to Philosophy', credits:2 },
    { id: 'c-lraxx6', code:'LRA xxx', name:'UR Elective 2', credits:2 },
    { id: 'c-mte321', code:'MTE 321', name:'Project Based Learning on MTE', credits:2 },
    { id: 'c-mte322', code:'MTE 322', name:'Mechanical Design (1)', credits:3 },
    { id: 'c-mte323', code:'MTE 323', name:'Embedded Systems', credits:3 },
    { id: 'c-mte324', code:'MTE 324', name:'Automatic Control (1)', credits:2 },
    { id: 'c-mte325', code:'MTE 325', name:'Automatic Control (1) Lab', credits:1 },
    { id: 'c-ece322', code:'ECE 322', name:'Electronic Circuits', credits:2 },
    { id: 'c-ece323', code:'ECE 323', name:'Electronic Circuits Lab', credits:1 },
  ]},
  { id: 'sem-7', label: 'Semester 7', type: 'regular', order: 7, courses: [
    { id: 'c-lraxx7', code:'LRA xxx', name:'UR Elective 3', credits:2 },
    { id: 'c-mte411', code:'MTE 411', name:'Introduction to Mechatronics', credits:2 },
    { id: 'c-mte412', code:'MTE 412', name:'Mechatronics Lab', credits:1 },
    { id: 'c-mte414', code:'MTE 414', name:'Robotics', credits:2 },
    { id: 'c-mte415', code:'MTE 415', name:'Robotics Lab', credits:1 },
    { id: 'c-mte413', code:'MTE 413', name:'Mechanical Design (2)', credits:3 },
    { id: 'c-mte4x1', code:'MTE 4XX', name:'Elective 1', credits:3 },
    { id: 'c-mte4x2', code:'MTE 4XX', name:'Elective 2', credits:3 },
    { id: 'c-mte4x3', code:'MTE 4XX', name:'Elective 3', credits:3 },
  ]},
  { id: 'sem-8', label: 'Semester 8', type: 'regular', order: 8, courses: [
    { id: 'c-lra201', code:'LRA 201', name:'Introduction to Economics and Sustainable Development', credits:2 },
    { id: 'c-mte421', code:'MTE 421', name:'Mechatronics Systems Design', credits:3 },
    { id: 'c-mte422', code:'MTE 422', name:'Pneumatic and Hydraulic Systems', credits:3 },
    { id: 'c-mte4x4', code:'MTE 4XX', name:'Elective 4', credits:3 },
    { id: 'c-mte4x5', code:'MTE 4XX', name:'Elective 5', credits:3 },
    { id: 'c-mte420', code:'MTE 420', name:'Graduation Project (1)', credits:3 },
  ]},
  { id: 'sem-9', label: 'Semester 9', type: 'regular', order: 9, courses: [
    { id: 'c-mte500', code:'MTE 500', name:'Graduation Project (2)', credits:7 },
    { id: 'c-mte599', code:'MTE 599', name:'Industrial Training (2 Modules)', credits:4 },
  ]},
];

/* ============================================================
   3. STATE
   semesters: array of { id, label, type('regular'|'summer'), order, courses: [{id,code,name,credits,grade?}] }
   history:   array of { semId, label, semGPA, courses:[{...+grade}], totalSemCredits, earnedCredits }
   currentSemId: string
   ============================================================ */
let state = {
  semesters: [],   // dynamic semester list
  history: [],
  currentSemId: null,
};

let cgpaChart = null;
let _pendingResult = null;

/* ============================================================
   4. LOCAL STORAGE
   ============================================================ */
function saveState() {
  localStorage.setItem('academiCalc_v3', JSON.stringify(state));
}

function loadState() {
  const raw = localStorage.getItem('academiCalc_v3');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      state = parsed;
      return;
    } catch(e) {}
  }
  // Seed from builtin plan
  state = {
    semesters: BUILTIN_PLAN.map(sp => ({
      id: sp.id,
      label: sp.label,
      type: sp.type || 'regular',
      order: sp.order,
      courses: sp.courses.map(c => ({ ...c, grade: null })),
    })),
    history: [],
    currentSemId: null,
  };
  saveState();
}

/* ============================================================
   5. GPA CALCULATIONS
   ============================================================ */
function calcSemGPA(courses) {
  let qualityPoints = 0, totalCredits = 0;
  courses.forEach(c => {
    const gp = GRADE_POINTS[c.grade];
    if (gp !== undefined) { qualityPoints += c.credits * gp; totalCredits += c.credits; }
  });
  if (totalCredits === 0) return { gpa: 0, totalCredits: 0, qualityPoints: 0 };
  return { gpa: qualityPoints / totalCredits, totalCredits, qualityPoints };
}

function calcCGPA(history) {
  let totalQP = 0, totalCredits = 0;
  history.forEach(sem => {
    sem.courses.forEach(c => {
      const gp = GRADE_POINTS[c.grade];
      if (gp !== undefined) { totalQP += c.credits * gp; totalCredits += c.credits; }
    });
  });
  if (totalCredits === 0) return { cgpa: 0, totalCredits: 0, totalQP: 0 };
  return { cgpa: totalQP / totalCredits, totalCredits, totalQP };
}

function earnedCredits(courses) {
  return courses.filter(c => !['F','WF','IF'].includes(c.grade)).reduce((s, c) => s + c.credits, 0);
}

function gpaStatus(gpa) {
  if (gpa >= 3.7) return { label: 'Excellent',    cls: 'excellent' };
  if (gpa >= 3.0) return { label: 'Very Good',    cls: 'vg' };
  if (gpa >= 2.3) return { label: 'Good',         cls: 'good' };
  if (gpa >= 1.7) return { label: 'Warning',      cls: 'warning' };
  return              { label: 'Danger Zone',  cls: 'danger' };
}

/* ============================================================
   6. UNIQUE ID
   ============================================================ */
function uid() {
  return 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
}

/* ============================================================
   7. RENDER SEMESTER LIST (sidebar)
   ============================================================ */
function renderSemesterList() {
  const container = document.getElementById('semesterList');
  container.innerHTML = '';

  const doneSemIds = new Set(state.history.map(h => h.semId));
  const sorted = [...state.semesters].sort((a, b) => a.order - b.order);

  sorted.forEach(sem => {
    const totalCr = sem.courses.reduce((s, c) => s + c.credits, 0);
    const isDone  = doneSemIds.has(sem.id);
    const isActive = state.currentSemId === sem.id;
    const isSummer = sem.type === 'summer';

    const div = document.createElement('div');
    div.className = 'sem-item' +
      (isActive   ? ' active'  : '') +
      (isDone     ? ' done'    : '') +
      (isSummer   ? ' summer'  : '');
    div.onclick = () => selectSemester(sem.id);

    div.innerHTML = `
      <div class="sem-num">${isSummer ? '☀ Summer' : 'Semester'}</div>
      <div class="sem-label">${sem.label}</div>
      <div class="sem-credits">${totalCr} credits</div>
    `;
    container.appendChild(div);
  });
}

/* ============================================================
   8. SELECT SEMESTER → RENDER COURSE TABLE
   ============================================================ */
function selectSemester(semId) {
  state.currentSemId = semId;
  saveState();
  renderSemesterList();

  const sem = state.semesters.find(s => s.id === semId);
  if (!sem) return;

  const saved = state.history.find(h => h.semId === semId);

  const card  = document.getElementById('courseCard');
  const title = document.getElementById('courseCardTitle');
  const body  = document.getElementById('courseBody');

  card.style.display = '';
  title.textContent  = `${sem.label}${sem.type === 'summer' ? ' ☀' : ''} — Courses`;
  body.innerHTML     = '';
  document.getElementById('resultCard').style.display = 'none';

  renderCourseRows(sem, saved);
  document.getElementById('selectAll').checked = true;
}

function renderCourseRows(sem, saved) {
  const body = document.getElementById('courseBody');
  body.innerHTML = '';

  if (sem.courses.length === 0) {
    body.innerHTML = `<tr><td colspan="6"><div class="empty-semester"><h3>No courses yet</h3><p>Click "+ Add Course" to add courses to this semester.</p></div></td></tr>`;
    return;
  }

  sem.courses.forEach((course, idx) => {
    const savedCourse = saved ? saved.courses.find(c => c.id === course.id) : null;
    const savedGrade  = savedCourse ? savedCourse.grade : (course.grade || 'B');

    const tr = document.createElement('tr');
    tr.dataset.courseId = course.id;

    tr.innerHTML = `
      <td><input type="checkbox" class="row-checkbox" data-course-id="${course.id}" checked onchange="toggleRow(this)" /></td>
      <td><span class="course-code">${course.code || '—'}</span></td>
      <td class="course-name-cell">${course.name}</td>
      <td><span class="credit-badge">${course.credits}</span></td>
      <td>
        <select class="grade-select" data-course-id="${course.id}">
          ${GRADE_OPTIONS.map(g => `<option value="${g}" ${g === savedGrade ? 'selected' : ''}>${g}</option>`).join('')}
        </select>
      </td>
      <td>
        <button class="remove-course-btn" onclick="removeCourseFromSem('${sem.id}','${course.id}')" title="Remove course">✕</button>
      </td>
    `;
    body.appendChild(tr);
  });
}

/* ============================================================
   9. TOGGLE ROW
   ============================================================ */
function toggleRow(checkbox) {
  const row = checkbox.closest('tr');
  const select = row.querySelector('.grade-select');
  if (checkbox.checked) { row.classList.remove('disabled'); select.disabled = false; }
  else                  { row.classList.add('disabled');    select.disabled = true;  }
}

function toggleSelectAll(master) {
  document.querySelectorAll('#courseBody .row-checkbox').forEach(cb => {
    cb.checked = master.checked;
    toggleRow(cb);
  });
}

/* ============================================================
   10. CALCULATE GPA
   ============================================================ */
function calculateGPA() {
  const sem = state.semesters.find(s => s.id === state.currentSemId);
  if (!sem) return showToast('Please select a semester first.', 'error');

  const rows = document.querySelectorAll('#courseBody tr');
  const selectedCourses = [];

  rows.forEach(tr => {
    const cb = tr.querySelector('.row-checkbox');
    if (!cb || !cb.checked) return;
    const courseId = tr.dataset.courseId;
    const course   = sem.courses.find(c => c.id === courseId);
    if (!course) return;
    const grade = tr.querySelector('.grade-select').value;
    selectedCourses.push({ ...course, grade });
  });

  if (selectedCourses.length === 0) return showToast('Please select at least one course.', 'error');

  const { gpa, totalCredits } = calcSemGPA(selectedCourses);
  const earned = earnedCredits(selectedCourses);

  const tempHistory = state.history
    .filter(h => h.semId !== sem.id)
    .concat([{ semId: sem.id, label: sem.label, semGPA: gpa, courses: selectedCourses, totalSemCredits: totalCredits, earnedCredits: earned }])
    .sort((a, b) => {
      const oa = state.semesters.find(s => s.id === a.semId)?.order ?? 999;
      const ob = state.semesters.find(s => s.id === b.semId)?.order ?? 999;
      return oa - ob;
    });

  const { cgpa, totalCredits: cgpaCreds } = calcCGPA(tempHistory);

  const resultCard = document.getElementById('resultCard');
  resultCard.style.display = '';
  document.getElementById('res-semgpa').textContent    = gpa.toFixed(2);
  document.getElementById('res-cgpa').textContent      = cgpa.toFixed(2);
  document.getElementById('res-earned').textContent    = `${earned} credits`;
  document.getElementById('res-attempted').textContent = `${totalCredits} credits`;

  const status = gpaStatus(gpa);
  const bar = document.getElementById('gpaStatusBar');
  bar.textContent  = `Semester Status: ${status.label}`;
  bar.className    = `gpa-status-bar stat-badge ${status.cls}`;
  bar.style.cssText = 'width:100%;border-radius:0;padding:14px 20px;font-size:14px;display:block;';
  resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  _pendingResult = { semId: sem.id, label: sem.label, semGPA: gpa, courses: selectedCourses, totalSemCredits: totalCredits, earnedCredits: earned };
  updateStats(cgpa, cgpaCreds, tempHistory);
}

/* ============================================================
   11. SAVE & CONTINUE
   ============================================================ */
function saveAndContinue() {
  if (!_pendingResult) return showToast('Calculate first.', 'error');
  const idx = state.history.findIndex(h => h.semId === _pendingResult.semId);
  if (idx >= 0) state.history[idx] = _pendingResult;
  else          state.history.push(_pendingResult);
  state.history.sort((a, b) => {
    const oa = state.semesters.find(s => s.id === a.semId)?.order ?? 999;
    const ob = state.semesters.find(s => s.id === b.semId)?.order ?? 999;
    return oa - ob;
  });
  saveState();
  renderAll();
  showToast(`${_pendingResult.label} saved!`, 'success');
  _pendingResult = null;
}

/* ============================================================
   12. STATS STRIP
   ============================================================ */
function updateStats(cgpa, totalCreds, history) {
  if (history.length === 0) {
    document.getElementById('stat-cgpa').textContent    = '—';
    document.getElementById('stat-sems').textContent    = '0';
    document.getElementById('stat-credits').textContent = '0';
    document.getElementById('stat-last').textContent    = '—';
    document.getElementById('stat-badge').textContent   = 'No Data';
    document.getElementById('stat-badge').className     = 'stat-badge neutral';
    document.getElementById('progressFill').style.width = '0%';
    document.getElementById('progress-val').textContent = '0 / 4.0';
    return;
  }
  const status = gpaStatus(cgpa);
  const lastSem = history[history.length - 1];
  const totalEarned = history.reduce((s, h) => s + h.earnedCredits, 0);
  document.getElementById('stat-cgpa').textContent    = cgpa.toFixed(2);
  document.getElementById('stat-sems').textContent    = history.length;
  document.getElementById('stat-credits').textContent = totalEarned;
  document.getElementById('stat-last').textContent    = lastSem.semGPA.toFixed(2);
  document.getElementById('stat-badge').textContent   = status.label;
  document.getElementById('stat-badge').className     = `stat-badge ${status.cls}`;
  document.getElementById('progressFill').style.width = `${(cgpa / 4.0) * 100}%`;
  document.getElementById('progress-val').textContent = `${cgpa.toFixed(2)} / 4.0`;
}

/* ============================================================
   13. CHART
   ============================================================ */
function renderChart() {
  if (state.history.length === 0) { document.getElementById('chartCard').style.display = 'none'; return; }
  document.getElementById('chartCard').style.display = '';
  const sortedHistory = [...state.history].sort((a, b) => {
    const oa = state.semesters.find(s => s.id === a.semId)?.order ?? 999;
    const ob = state.semesters.find(s => s.id === b.semId)?.order ?? 999;
    return oa - ob;
  });
  const labels  = sortedHistory.map(h => h.label);
  const semGPAs = sortedHistory.map(h => parseFloat(h.semGPA.toFixed(2)));
  let rQP = 0, rCr = 0;
  const runningCGPAs = sortedHistory.map(h => {
    h.courses.forEach(c => { const gp = GRADE_POINTS[c.grade]; if (gp !== undefined) { rQP += c.credits * gp; rCr += c.credits; } });
    return rCr > 0 ? parseFloat((rQP / rCr).toFixed(2)) : 0;
  });
  const isDark = document.body.classList.contains('dark-mode');
  const gridColor = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';
  const textColor = isDark ? '#8b92a5' : '#6b7280';
  if (cgpaChart) {
    cgpaChart.data.labels = labels;
    cgpaChart.data.datasets[0].data = semGPAs;
    cgpaChart.data.datasets[1].data = runningCGPAs;
    cgpaChart.options.scales.y.grid.color = gridColor;
    cgpaChart.options.scales.y.ticks.color = textColor;
    cgpaChart.options.scales.x.ticks.color = textColor;
    cgpaChart.update(); return;
  }
  const ctx = document.getElementById('cgpaChart').getContext('2d');
  cgpaChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label:'Semester GPA', data:semGPAs, borderColor:'#2563eb', backgroundColor:'rgba(37,99,235,0.08)', borderWidth:2.5, pointBackgroundColor:'#2563eb', pointRadius:5, pointHoverRadius:7, tension:0.4, fill:true },
        { label:'Cumulative CGPA', data:runningCGPAs, borderColor:'#7c3aed', backgroundColor:'transparent', borderWidth:2, borderDash:[6,3], pointBackgroundColor:'#7c3aed', pointRadius:4, pointHoverRadius:6, tension:0.4, fill:false }
      ]
    },
    options: {
      responsive:true, maintainAspectRatio:false,
      plugins: {
        legend: { position:'top', labels:{ color:textColor, font:{family:'Sora',size:12}, usePointStyle:true, padding:16 }},
        tooltip: { backgroundColor:isDark?'#1a1d27':'#fff', borderColor:isDark?'#2a2f45':'#e2e6ef', borderWidth:1, titleColor:isDark?'#e8eaf0':'#1a1e2e', bodyColor:textColor, padding:12, callbacks:{ label:ctx=>` ${ctx.dataset.label}: ${ctx.parsed.y.toFixed(2)}` }}
      },
      scales: {
        y: { min:0, max:4.0, grid:{color:gridColor}, ticks:{color:textColor, font:{family:'JetBrains Mono',size:11}, stepSize:0.5}},
        x: { grid:{color:'transparent'}, ticks:{color:textColor, font:{family:'Sora',size:11}}}
      }
    }
  });
}

/* ============================================================
   14. HISTORY TAB
   ============================================================ */
function renderHistory() {
  const container = document.getElementById('historyContent');
  if (state.history.length === 0) {
    container.innerHTML = '<div class="empty-state">No semesters saved yet. Calculate a semester first.</div>';
    return;
  }
  const sortedHistory = [...state.history].sort((a, b) => {
    const oa = state.semesters.find(s => s.id === a.semId)?.order ?? 999;
    const ob = state.semesters.find(s => s.id === b.semId)?.order ?? 999;
    return oa - ob;
  });
  let html = '';
  sortedHistory.forEach(h => {
    const status = gpaStatus(h.semGPA);
    const sem = state.semesters.find(s => s.id === h.semId);
    const isSummer = sem?.type === 'summer';
    html += `
      <div class="history-sem-block">
        <div class="history-sem-header">
          <div>
            <div class="history-sem-title">${h.label}${isSummer?' ☀':''}</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:2px">
              Attempted: ${h.totalSemCredits} cr &nbsp;·&nbsp; Earned: ${h.earnedCredits} cr
            </div>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <span class="stat-badge ${status.cls}">${status.label}</span>
            <span class="history-gpa-chip">${h.semGPA.toFixed(2)}</span>
          </div>
        </div>
        <div class="history-course-grid">
          ${h.courses.map(c => `
            <div class="hcg-item">
              <div class="hcg-code">${c.code || '—'}</div>
              <div class="hcg-name">${c.name}</div>
              <div class="hcg-meta">${c.credits} cr &nbsp;·&nbsp; Grade: <strong>${c.grade}</strong> (${GRADE_POINTS[c.grade]?.toFixed(1) ?? '—'})</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  });
  container.innerHTML = html;
}

/* ============================================================
   15. RENDER ALL
   ============================================================ */
function renderAll() {
  const { cgpa, totalCredits } = calcCGPA(state.history);
  updateStats(cgpa, totalCredits, state.history);
  renderHistory();
  renderSemesterList();
  renderChart();
}

/* ============================================================
   16. ADD CUSTOM COURSE
   ============================================================ */
function openAddCourseModal() {
  if (!state.currentSemId) return showToast('Select a semester first.', 'error');
  document.getElementById('new-course-code').value    = '';
  document.getElementById('new-course-name').value    = '';
  document.getElementById('new-course-credits').value = '3';
  document.getElementById('new-course-grade').value   = 'B';
  switchModalTab('custom');
  openModal('addCourseModal');
}

function addCustomCourse() {
  const sem  = state.semesters.find(s => s.id === state.currentSemId);
  if (!sem) return;
  const code    = document.getElementById('new-course-code').value.trim();
  const name    = document.getElementById('new-course-name').value.trim();
  const credits = parseInt(document.getElementById('new-course-credits').value);
  const grade   = document.getElementById('new-course-grade').value;
  if (!name) return showToast('Course name is required.', 'error');
  if (!credits || credits < 1 || credits > 10) return showToast('Enter valid credit hours (1-10).', 'error');
  const newCourse = { id: uid(), code: code || 'CUSTOM', name, credits, grade: null };
  sem.courses.push(newCourse);
  saveState();
  closeModal('addCourseModal');
  const saved = state.history.find(h => h.semId === sem.id);
  renderCourseRows(sem, saved);
  showToast(`"${name}" added!`, 'success');
}

/* ============================================================
   17. IMPORT COURSE FROM ANOTHER SEMESTER
   ============================================================ */
function switchModalTab(tab) {
  document.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.modal-tab-panel').forEach(p => p.classList.remove('active'));
  document.getElementById(`modal-${tab}`).classList.add('active');
  document.querySelectorAll('.modal-tab').forEach(t => {
    if (t.getAttribute('onclick').includes(`'${tab}'`)) t.classList.add('active');
  });
  if (tab === 'import') renderImportList();
}

function renderImportList() {
  const container = document.getElementById('importCourseList');
  container.innerHTML = '';
  const currentSem = state.semesters.find(s => s.id === state.currentSemId);
  const currentIds = new Set(currentSem?.courses.map(c => c.id) || []);

  const otherSems = state.semesters.filter(s => s.id !== state.currentSemId);
  if (otherSems.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted);font-size:13px;text-align:center;padding:20px">No other semesters available.</p>';
    return;
  }

  otherSems.forEach(sem => {
    if (sem.courses.length === 0) return;
    const header = document.createElement('div');
    header.className = 'import-sem-header';
    header.textContent = sem.label;
    container.appendChild(header);

    sem.courses.forEach(course => {
      const alreadyIn = currentIds.has(course.id);
      const row = document.createElement('label');
      row.className = 'import-course-row' + (alreadyIn ? ' already-in' : '');
      row.innerHTML = `
        <input type="checkbox" data-course-sem="${sem.id}" data-course-id="${course.id}" ${alreadyIn ? 'disabled checked' : ''} />
        <div class="import-course-info">
          <span class="course-code">${course.code || '—'}</span>
          <span class="import-course-name">${course.name}</span>
          <span class="credit-badge">${course.credits}cr</span>
          ${alreadyIn ? '<span class="import-already-badge">Already added</span>' : ''}
        </div>
      `;
      container.appendChild(row);
    });
  });
}

function importSelectedCourses() {
  const sem = state.semesters.find(s => s.id === state.currentSemId);
  if (!sem) return;
  const checkboxes = document.querySelectorAll('#importCourseList input[type=checkbox]:checked:not(:disabled)');
  if (checkboxes.length === 0) return showToast('Select at least one course to import.', 'error');

  let added = 0;
  checkboxes.forEach(cb => {
    const sourceSemId = cb.dataset.courseSem;
    const courseId    = cb.dataset.courseId;
    const sourceSem   = state.semesters.find(s => s.id === sourceSemId);
    const course      = sourceSem?.courses.find(c => c.id === courseId);
    if (!course) return;
    // Clone with new id so it's independent
    sem.courses.push({ ...course, id: uid(), grade: null });
    added++;
  });

  saveState();
  closeModal('addCourseModal');
  const saved = state.history.find(h => h.semId === sem.id);
  renderCourseRows(sem, saved);
  showToast(`${added} course(s) imported!`, 'success');
}

/* ============================================================
   18. REMOVE COURSE FROM SEMESTER
   ============================================================ */
function removeCourseFromSem(semId, courseId) {
  const sem = state.semesters.find(s => s.id === semId);
  if (!sem) return;
  sem.courses = sem.courses.filter(c => c.id !== courseId);
  // Also remove from saved history if present
  const histIdx = state.history.findIndex(h => h.semId === semId);
  if (histIdx >= 0) state.history[histIdx].courses = state.history[histIdx].courses.filter(c => c.id !== courseId);
  saveState();
  const saved = state.history.find(h => h.semId === semId);
  renderCourseRows(sem, saved);
  renderSemesterList();
  showToast('Course removed.', 'success');
}

/* ============================================================
   19. ADD SUMMER SEMESTER
   ============================================================ */
function openAddSummerModal() {
  document.getElementById('summer-name').value = '';
  openModal('addSummerModal');
  setTimeout(() => document.getElementById('summer-name').focus(), 100);
}

function addSummerSemester() {
  const name = document.getElementById('summer-name').value.trim();
  if (!name) return showToast('Please enter a semester name.', 'error');
  const maxOrder = Math.max(0, ...state.semesters.map(s => s.order));
  const newSem = { id: uid(), label: name, type: 'summer', order: maxOrder + 1, courses: [] };
  state.semesters.push(newSem);
  saveState();
  closeModal('addSummerModal');
  renderSemesterList();
  selectSemester(newSem.id);
  showToast(`"${name}" created!`, 'success');
}

/* ============================================================
   20. ADD REGULAR SEMESTER
   ============================================================ */
function openAddRegularModal() {
  const nextNum = state.semesters.filter(s => s.type === 'regular').length + 1;
  document.getElementById('regular-name').value = `Semester ${nextNum}`;
  openModal('addRegularModal');
  setTimeout(() => { const el = document.getElementById('regular-name'); el.focus(); el.select(); }, 100);
}

function addRegularSemester() {
  const name = document.getElementById('regular-name').value.trim();
  if (!name) return showToast('Please enter a semester name.', 'error');
  const maxOrder = Math.max(0, ...state.semesters.map(s => s.order));
  const newSem = { id: uid(), label: name, type: 'regular', order: maxOrder + 1, courses: [] };
  state.semesters.push(newSem);
  saveState();
  closeModal('addRegularModal');
  renderSemesterList();
  selectSemester(newSem.id);
  showToast(`"${name}" created!`, 'success');
}

/* ============================================================
   21. RENAME SEMESTER
   ============================================================ */
function openRenameSemModal() {
  if (!state.currentSemId) return;
  const sem = state.semesters.find(s => s.id === state.currentSemId);
  if (!sem) return;
  document.getElementById('rename-sem-input').value = sem.label;
  openModal('renameSemModal');
  setTimeout(() => { const el = document.getElementById('rename-sem-input'); el.focus(); el.select(); }, 100);
}

function renameSemester() {
  const name = document.getElementById('rename-sem-input').value.trim();
  if (!name) return showToast('Name cannot be empty.', 'error');
  const sem = state.semesters.find(s => s.id === state.currentSemId);
  if (!sem) return;
  sem.label = name;
  // Also update in history
  const hist = state.history.find(h => h.semId === sem.id);
  if (hist) hist.label = name;
  saveState();
  closeModal('renameSemModal');
  renderAll();
  document.getElementById('courseCardTitle').textContent = `${name}${sem.type === 'summer' ? ' ☀' : ''} — Courses`;
  showToast(`Renamed to "${name}".`, 'success');
}

/* ============================================================
   22. DELETE SEMESTER
   ============================================================ */
function confirmDeleteSem() {
  if (!state.currentSemId) return;
  const sem = state.semesters.find(s => s.id === state.currentSemId);
  if (!sem) return;
  document.getElementById('deleteSemMsg').textContent =
    `This will permanently remove "${sem.label}" and all its courses and saved grades. This cannot be undone.`;
  openModal('deleteSemModal');
}

function deleteSemester() {
  const semId = state.currentSemId;
  state.semesters = state.semesters.filter(s => s.id !== semId);
  state.history   = state.history.filter(h => h.semId !== semId);
  state.currentSemId = null;
  _pendingResult = null;
  saveState();
  closeModal('deleteSemModal');
  document.getElementById('courseCard').style.display  = 'none';
  document.getElementById('resultCard').style.display  = 'none';
  renderAll();
  showToast('Semester deleted.', 'success');
}

/* ============================================================
   23. MODAL HELPERS
   ============================================================ */
function openModal(id) {
  document.getElementById(id).style.display = 'flex';
}

function closeModal(id) {
  document.getElementById(id).style.display = 'none';
}

// Legacy alias
function confirmReset() { openModal('resetModal'); }

/* ============================================================
   24. TAB SWITCHER
   ============================================================ */
function switchTab(tab) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`tab-${tab}`).classList.add('active');
  document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
}

/* ============================================================
   25. DARK MODE
   ============================================================ */
function toggleDark() {
  const body = document.body;
  const isDark = body.classList.toggle('dark-mode');
  body.classList.toggle('light-mode', !isDark);
  document.getElementById('darkToggle').textContent = isDark ? '☾' : '☀';
  localStorage.setItem('academiCalc_dark', isDark ? '1' : '0');
  if (cgpaChart) { cgpaChart.destroy(); cgpaChart = null; }
  renderChart();
}

/* ============================================================
   26. RESET ALL
   ============================================================ */
function resetAll() {
  state = {
    semesters: BUILTIN_PLAN.map(sp => ({
      id: sp.id, label: sp.label, type: sp.type || 'regular', order: sp.order,
      courses: sp.courses.map(c => ({ ...c, grade: null })),
    })),
    history: [],
    currentSemId: null,
  };
  saveState();
  _pendingResult = null;
  if (cgpaChart) { cgpaChart.destroy(); cgpaChart = null; }
  document.getElementById('courseCard').style.display  = 'none';
  document.getElementById('resultCard').style.display  = 'none';
  document.getElementById('chartCard').style.display   = 'none';
  document.getElementById('predictResult').style.display = 'none';
  closeModal('resetModal');
  renderAll();
  showToast('All data reset.', 'success');
}

/* ============================================================
   27. CGPA PREDICTOR
   ============================================================ */
function predictCGPA() {
  const credits = parseInt(document.getElementById('pred-credits').value);
  const gpa     = parseFloat(document.getElementById('pred-gpa').value);
  if (!credits || credits <= 0 || credits > 30) return showToast('Enter valid expected credits (1–30).', 'error');
  const { totalQP, totalCredits } = calcCGPA(state.history);
  const predicted = (totalQP + credits * gpa) / (totalCredits + credits);
  const resultBox = document.getElementById('predictResult');
  resultBox.style.display = '';
  document.getElementById('pred-res-val').textContent = predicted.toFixed(2);
  const status = gpaStatus(predicted);
  const statusEl = document.getElementById('pred-res-status');
  statusEl.textContent = `Predicted Status: ${status.label}`;
}

/* ============================================================
   28. JSON EXPORT / IMPORT
   ============================================================ */
function exportJSON() {
  const data = JSON.stringify(state, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = `AcademiCalc_backup_${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('JSON backup exported!', 'success');
}

function triggerImportJSON() {
  document.getElementById('jsonFileInput').click();
}

function importJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!parsed.semesters || !Array.isArray(parsed.semesters)) throw new Error('Invalid format');
      state = parsed;
      saveState();
      _pendingResult = null;
      if (cgpaChart) { cgpaChart.destroy(); cgpaChart = null; }
      document.getElementById('courseCard').style.display  = 'none';
      document.getElementById('resultCard').style.display  = 'none';
      renderAll();
      showToast('Data imported successfully!', 'success');
    } catch(err) {
      showToast('Invalid JSON file. Import failed.', 'error');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

/* ============================================================
   29. PDF EXPORT
   ============================================================ */
function exportPDF() {
  if (state.history.length === 0) return showToast('No data to export. Save a semester first.', 'error');
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('AcademiCalc — GPA & CGPA Report', 14, 12);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`FoE · MTE Program   |   Generated: ${new Date().toLocaleDateString()}`, 14, 21);
  let y = 36;
  const { cgpa, totalCredits } = calcCGPA(state.history);
  const totalEarned = state.history.reduce((s, h) => s + h.earnedCredits, 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(30, 30, 50);
  doc.text('Cumulative Summary', 14, y); y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 100);
  doc.text(`CGPA: ${cgpa.toFixed(2)}   |   Completed Semesters: ${state.history.length}   |   Credits Earned: ${totalEarned}   |   Attempted: ${totalCredits}`, 14, y);
  y += 10;

  const sortedHistory = [...state.history].sort((a, b) => {
    const oa = state.semesters.find(s => s.id === a.semId)?.order ?? 999;
    const ob = state.semesters.find(s => s.id === b.semId)?.order ?? 999;
    return oa - ob;
  });

  sortedHistory.forEach(h => {
    if (y > 240) { doc.addPage(); y = 16; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 30, 50);
    doc.text(`${h.label}  —  GPA: ${h.semGPA.toFixed(2)}  (${gpaStatus(h.semGPA).label})`, 14, y);
    y += 3;
    doc.autoTable({
      startY: y,
      head: [['Code', 'Course Name', 'Credits', 'Grade', 'Grade Points']],
      body: h.courses.map(c => [c.code || '—', c.name, c.credits, c.grade, GRADE_POINTS[c.grade]?.toFixed(1) ?? '—']),
      styles: { fontSize: 8.5, cellPadding: 2.5, font: 'helvetica' },
      headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [245, 247, 252] },
      columnStyles: { 1: { cellWidth: 80 } },
      margin: { left: 14, right: 14 },
    });
    y = doc.lastAutoTable.finalY + 10;
  });
  doc.save('GPA_Report_MTE.pdf');
  showToast('PDF exported!', 'success');
}

/* ============================================================
   30. TOAST
   ============================================================ */
function showToast(msg, type = 'success') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

/* ============================================================
   31. INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  loadState();

  // Restore dark mode
  if (localStorage.getItem('academiCalc_dark') === '1') {
    document.body.classList.add('dark-mode');
    document.body.classList.remove('light-mode');
    document.getElementById('darkToggle').textContent = '☾';
  }

  renderAll();

  if (state.currentSemId && state.semesters.find(s => s.id === state.currentSemId)) {
    selectSemester(state.currentSemId);
  }

  // Enter key in modals
  ['summer-name','regular-name','rename-sem-input'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      if (id === 'summer-name')       addSummerSemester();
      else if (id === 'regular-name') addRegularSemester();
      else if (id === 'rename-sem-input') renameSemester();
    });
  });

  document.getElementById('new-course-name').addEventListener('keydown', e => {
    if (e.key === 'Enter') addCustomCourse();
  });
});
