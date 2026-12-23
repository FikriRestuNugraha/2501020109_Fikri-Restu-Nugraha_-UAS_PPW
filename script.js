'use strict';

const activities = [
  { id: 'career', title: 'Seminar karier', category: 'Pengembangan diri', description: 'Dapatkan wawasan karier dan persiapan memasuki dunia kerja.', time: '09.00', location: 'Aula FTTK', keywords: 'karier pekerjaan dunia kerja pengembangan diri seminar' },
  { id: 'portfolio', title: 'Workshop portofolio', category: 'Akademik', description: 'Susun karya dan portofolio melalui kegiatan praktik.', time: '13.00', location: 'Lab Komputer', keywords: 'karya portofolio praktik akademik workshop komputer' },
  { id: 'coast', title: 'Aksi bersih pesisir', category: 'Sosial', description: 'Ikut menjaga kebersihan lingkungan pesisir.', time: '08.00', location: 'Titik kumpul kampus', keywords: 'lingkungan pantai pesisir sosial bersih gotong royong' }
];

const searchInput = document.querySelector('#search-input');
const filterButtons = [...document.querySelectorAll('.filter-chip')];
const eventGrid = document.querySelector('#event-grid');
const resultCount = document.querySelector('#result-count');
const emptyState = document.querySelector('#empty-state');
const scheduleRows = [...document.querySelectorAll('[data-schedule]')];
const form = document.querySelector('#interest-form');
const feedback = document.querySelector('#form-feedback');
const messageInput = document.querySelector('#message');
let activeCategory = 'Semua';

function getVisibleActivities() {
  const query = searchInput.value.trim().toLocaleLowerCase('id');
  return activities.filter((activity) => {
    const matchesCategory = activeCategory === 'Semua' || activity.category === activeCategory;
    const searchable = `${activity.title} ${activity.category} ${activity.description} ${activity.location} ${activity.keywords}`.toLocaleLowerCase('id');
    return matchesCategory && (!query || searchable.includes(query));
  });
}

function renderActivities() {
  const visibleIds = new Set(getVisibleActivities().map((item) => item.id));
  document.querySelectorAll('.event-card').forEach((card) => {
    card.hidden = !visibleIds.has(card.dataset.event);
  });
  scheduleRows.forEach((row) => {
    row.hidden = !visibleIds.has(row.dataset.schedule);
  });
  const count = visibleIds.size;
  resultCount.textContent = String(count);
  emptyState.hidden = count !== 0;
  eventGrid.hidden = count === 0;
  scheduleRows.forEach((row) => {
    row.setAttribute('aria-hidden', String(row.hidden));
  });
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activeCategory = button.dataset.category;
    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    renderActivities();
  });
});

searchInput.addEventListener('input', renderActivities);
document.querySelector('#reset-filter').addEventListener('click', () => {
  searchInput.value = '';
  activeCategory = 'Semua';
  filterButtons.forEach((button) => {
    const active = button.dataset.category === 'Semua';
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  renderActivities();
  searchInput.focus();
});

function selectActivity(activityId) {
  const activity = activities.find((item) => item.id === activityId);
  if (!activity) return;
  const message = document.querySelector('#message');
  const topic = document.querySelector('#topic');
  topic.value = 'pendaftaran';
  message.value = `Saya tertarik untuk mengikuti kegiatan ${activity.title}. Mohon informasi lebih lanjut mengenai pendaftaran.`;
  document.querySelector('#message-count').textContent = `${message.value.length}/500`;
  document.querySelector('#minat').scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.querySelector('#name').focus({ preventScroll: true });
}

document.querySelectorAll('[data-interest]').forEach((button) => {
  button.addEventListener('click', () => selectActivity(button.dataset.interest));
});

messageInput.addEventListener('input', () => {
  if (messageInput.value.length > 500) messageInput.value = messageInput.value.slice(0, 500);
  document.querySelector('#message-count').textContent = `${messageInput.value.length}/500`;
  clearError('message');
});

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function setError(field, message) {
  const input = document.querySelector(`#${field}`);
  const error = document.querySelector(`#${field}-error`);
  if (input) input.setAttribute('aria-invalid', 'true');
  if (error) error.textContent = message;
}
function clearError(field) {
  const input = document.querySelector(`#${field}`);
  const error = document.querySelector(`#${field}-error`);
  if (input) input.removeAttribute('aria-invalid');
  if (error) error.textContent = '';
}
function validateForm() {
  ['name', 'email', 'topic', 'message', 'consent'].forEach(clearError);
  const name = document.querySelector('#name').value.trim();
  const email = document.querySelector('#email').value.trim();
  const topic = document.querySelector('#topic').value;
  const message = document.querySelector('#message').value.trim();
  const consent = document.querySelector('#consent').checked;
  let valid = true;

  if (name.length < 3) { setError('name', 'Nama minimal terdiri dari 3 karakter.'); valid = false; }
  if (!emailPattern.test(email)) { setError('email', 'Masukkan alamat email yang valid.'); valid = false; }
  if (!topic) { setError('topic', 'Silakan pilih salah satu topik.'); valid = false; }
  if (message.length < 10) { setError('message', 'Pesan minimal terdiri dari 10 karakter.'); valid = false; }
  if (message.length > 500) { setError('message', 'Pesan tidak boleh lebih dari 500 karakter.'); valid = false; }
  if (!consent) { setError('consent', 'Persetujuan diperlukan sebelum formulir dikirim.'); valid = false; }
  return valid;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  feedback.className = 'form-feedback';
  feedback.textContent = '';
  if (!validateForm()) {
    feedback.classList.add('error');
    feedback.textContent = 'Periksa kembali kolom yang ditandai sebelum mengirim formulir.';
    const firstInvalid = form.querySelector('[aria-invalid="true"]') || document.querySelector('#consent');
    firstInvalid.focus();
    return;
  }

  const formData = {
    name: document.querySelector('#name').value.trim(),
    email: document.querySelector('#email').value.trim(),
    topic: document.querySelector('#topic').value,
    message: document.querySelector('#message').value.trim(),
    submittedAt: new Date().toISOString()
  };

  // Demo front-end: simpan di browser. Hubungkan endpoint/backend untuk pengiriman nyata.
  try {
    const stored = JSON.parse(localStorage.getItem('ruangKampusInterestSubmissions') || '[]');
    stored.push(formData);
    localStorage.setItem('ruangKampusInterestSubmissions', JSON.stringify(stored));
    feedback.classList.add('success');
    feedback.textContent = `Terima kasih, ${formData.name}. Minatmu berhasil dicatat di browser ini.`;
    form.reset();
    document.querySelector('#message-count').textContent = '0/500';
  } catch (error) {
    feedback.classList.add('error');
    feedback.textContent = 'Browser tidak dapat menyimpan data. Coba kembali atau gunakan browser lain.';
  }
});

renderActivities();
