const form = document.getElementById('studentForm');
const statusEl = document.getElementById('status');

const nameInput = document.getElementById('name');
const studentIdInput = document.getElementById('studentId');
const departmentInput = document.getElementById('department');

const previewName = document.getElementById('previewName');
const previewStudentId = document.getElementById('previewStudentId');
const previewDepartment = document.getElementById('previewDepartment');
const initialsEl = document.getElementById('initials');
const issuedDateEl = document.getElementById('issuedDate');

const barcodeSvg = document.getElementById('barcodeSvg');
const barcodeText = document.getElementById('barcodeText');

function safeText(value) {
  const str = (value ?? '').toString();
  return str.trim();
}

function computeInitials(name) {
  const cleaned = safeText(name);
  if (!cleaned) return '??';

  const parts = cleaned
    .replace(/\s+/g, ' ')
    .split(' ')
    .filter(Boolean);

  if (parts.length === 1) {
    const word = parts[0];
    const first = word[0] || '?';
    const second = word.length > 1 ? word[1] : '';
    return (first + second).toUpperCase();
  }

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function dateToday() {
  const d = new Date();
  // yyyy-mm-dd
  return d.toISOString().slice(0, 10);
}

// Create a simple deterministic “barcode-like” visualization from the student id.
// (Not a real symbology; purely for preview.)
function renderBarcode(value) {
  const raw = safeText(value);
  const v = raw || '—';
  barcodeText.textContent = v;

  while (barcodeSvg.firstChild) barcodeSvg.removeChild(barcodeSvg.firstChild);

  // Canvas area: 220 x 60
  const width = 220;
  const height = 60;
  const top = 6;
  const barAreaH = 44;

  // Map string to bits deterministically.
  // Convert to bytes, then derive bars.
  const bytes = new TextEncoder().encode(v);
  let sum = 0;
  for (const b of bytes) sum = (sum + b) % 65536;

  const bars = 64;
  const barW = width / bars;

  for (let i = 0; i < bars; i++) {
    // Create a pseudo-random but deterministic value per bar.
    const n = (sum + i * 73 + (bytes[i % bytes.length] || 0) * 17) % 997;
    const isDark = n % 3 !== 0; // density
    const h = isDark ? (top + (n % 17) + 20) : top;
    const actualH = isDark ? (barAreaH - (n % 10)) : 6;

    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x', (i * barW + 1).toFixed(2));
    rect.setAttribute('y', (height - actualH).toFixed(2));
    rect.setAttribute('width', (barW - 1).toFixed(2));
    rect.setAttribute('height', actualH.toFixed(2));
    rect.setAttribute('fill', isDark ? 'rgba(255,255,255,.92)' : 'rgba(255,255,255,.18)');
    barcodeSvg.appendChild(rect);
  }
}

function updatePreview() {
  const name = safeText(nameInput.value);
  const studentId = safeText(studentIdInput.value);
  const dept = safeText(departmentInput.value);

  previewName.textContent = name || '—';
  previewStudentId.textContent = studentId || '—';
  previewDepartment.textContent = dept || '—';
  initialsEl.textContent = computeInitials(name);
  issuedDateEl.textContent = dateToday();
  renderBarcode(studentId);
}

function markStatus(text, isOk) {
  statusEl.textContent = text;
  statusEl.style.color = isOk ? 'var(--ok)' : 'var(--danger)';
}

[nameInput, studentIdInput, departmentInput].forEach((el) => {
  el.addEventListener('input', () => {
    updatePreview();
    statusEl.textContent = '';
  });
  el.addEventListener('change', () => {
    updatePreview();
    statusEl.textContent = '';
  });
});

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = safeText(nameInput.value);
  const studentId = safeText(studentIdInput.value);
  const dept = safeText(departmentInput.value);

  if (!name || !studentId || !dept) {
    markStatus('Please fill out Name, Student ID, and Department.', false);
    return;
  }

  markStatus('Registration complete. Your ID card preview has been updated.', true);
});

// Initial render
updatePreview();

