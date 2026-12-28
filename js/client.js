// ============================================================
// Logic màn hình chủ nhà (client.html) — không đăng nhập, chỉ token.
// Toàn bộ dữ liệu đi qua RPC client_view() (đã lọc đúng 1 dự án, ẩn
// tên thầu phụ, chỉ ảnh đã duyệt). anon không có quyền SELECT trực
// tiếp trên bảng nào nên KHÔNG dùng được Realtime — thay bằng polling
// mỗi 45 giây, đủ nhanh cho nhu cầu xem tiến độ của chủ nhà.
// ============================================================
import { initSupabase } from './supabase.js';
import { escapeHtml, showScreen, setOnlineDots, daysUntil } from './ui.js';
import { mountQuickSettings } from './settings.js';
import { renderTimeline } from './timeline.js';

mountQuickSettings(document.getElementById('quickSettings'));

const { client: supabase, ready } = initSupabase();
const token = new URLSearchParams(location.search).get('t');
const STATUS_VI = { notStarted: 'Chưa bắt đầu', onTrack: 'Đúng tiến độ', delayed: 'Trễ tiến độ', ahead: 'Vượt tiến độ', done: 'Hoàn thành' };
const STATUS_CLASS = { notStarted: 'notStarted', onTrack: 'onTrack', delayed: 'delayed', ahead: 'ahead', done: 'ahead' };

let pollTimer = null;

async function boot() {
  if (!ready) { fail('Chưa cấu hình Supabase.'); return; }
  if (!token) { fail('Thiếu link — vui lòng dùng đúng link được gửi qua Zalo.'); return; }
  await refresh(true);
  pollTimer = setInterval(() => refresh(false), 45000);
}

function fail(msg) {
  showScreen('clientError');
  document.getElementById('clientErrorMsg').textContent = msg;
}

async function refresh(isFirst) {
  const { data, error } = await supabase.rpc('client_view', { p_token: token });
  if (error || !data) {
    if (isFirst) fail(/project_closed/.test(error?.message || '')
      ? 'Công trình đã bàn giao — link theo dõi tiến độ đã đóng. Cần xem lại, liên hệ Minh Đức.'
      : 'Link không hợp lệ hoặc đã hết hạn. Liên hệ Minh Đức để lấy link mới.');
    setOnlineDots(false, ['clientOnlineDot']);
    return;
  }
  setOnlineDots(true, ['clientOnlineDot']);
  render(data);
  if (isFirst) showScreen('clientMain');
}

function render(data) {
  document.getElementById('clientProjectName').textContent = data.project.name;
  document.getElementById('clientProjectAddr').textContent = data.project.address || '';

  const remain = daysUntil(data.project.end_date);
  const stages = data.stages || [];
  const avg = stages.length ? Math.round(stages.reduce((a, s) => a + (s.percent || 0), 0) / stages.length) : 0;
  const overall = stages.some(s => s.status === 'delayed') ? 'delayed'
    : (stages.length && stages.every(s => s.status === 'done' || s.status === 'ahead')) ? 'ahead' : 'onTrack';

  document.getElementById('clientStats').innerHTML = `
    <div class="stat-chip"><div class="k">CÒN LẠI</div><div class="v ${remain < 0 ? 'negative' : ''}">${remain < 0 ? Math.abs(remain) + ' ngày trễ' : remain + ' ngày'}</div></div>
    <div class="stat-chip"><div class="k">TRẠNG THÁI</div><div style="margin-top:2px;"><span class="badge ${STATUS_CLASS[overall]}">${STATUS_VI[overall]}</span></div></div>
    <div class="stat-chip"><div class="k">TIẾN ĐỘ TB</div><div class="v">${avg}<span style="font-size:12px;font-weight:500;">%</span></div></div>
  `;

  // Timeline cấp giai đoạn (hạng mục) — chỉ đọc, không có tên đội hay đầu việc
  document.getElementById('clientStageList').innerHTML = stages.length
    ? renderTimeline([{
        id: 'stages',
        title: '',
        rows: stages.map((s, i) => ({
          id: String(i), name: s.name, start: s.planned_start, end: s.planned_end,
          percent: s.percent, status: s.status
        }))
      }], { project: data.project, readOnly: true })
    : '<div class="empty-hint">Chưa có giai đoạn nào được cập nhật.</div>';

  renderPhotos(data.photos || []);
}

// get-photo-url nhận tối đa 60 ảnh / lần → album hiện từng đợt 60 ảnh, mới
// nhất trước. Link ảnh (hạn 1 giờ) được giữ lại giữa các lần tự làm mới:
// xin link mới mỗi 45 giây làm trình duyệt tải lại cả album.
const PHOTO_BATCH = 60;
const URL_TTL_MS = 50 * 60 * 1000;
const photoUrls = new Map();   // path → { url, at }
let photoLimit = PHOTO_BATCH;
let photoRun = 0;
let lastPhotos = [];
let drawnKey = null;

async function renderPhotos(photos) {
  const run = ++photoRun;
  lastPhotos = photos;
  const wrap = document.getElementById('clientPhotoAlbum');
  if (!photos.length) { wrap.innerHTML = '<div class="empty-hint">Chưa có ảnh nào.</div>'; drawnKey = null; return; }

  const shown = photos.slice(0, photoLimit);
  await signPhotos([...new Set(shown.map(p => p.path))]);
  if (run !== photoRun) return;   // đã có lần vẽ mới hơn

  const urls = shown.map(p => photoUrls.get(p.path)?.url).filter(Boolean);
  const rest = photos.length - shown.length;
  const key = urls.join('|') + '#' + rest;
  if (key === drawnKey) return;
  drawnKey = key;
  if (!urls.length) { wrap.innerHTML = '<div class="empty-hint">Chưa tải được ảnh — trang sẽ tự thử lại.</div>'; return; }

  wrap.innerHTML = urls.map(u => `<img src="${escapeHtml(u)}" loading="lazy" alt="Ảnh công trình">`).join('')
    + (rest > 0 ? `<button type="button" class="btn btn-ghost album-more" id="btnMorePhotos">Xem ảnh cũ hơn (${rest})</button>` : '');
  wrap.querySelectorAll('img').forEach(img => {
    img.onclick = () => {
      document.getElementById('lightboxImg').src = img.src;
      document.getElementById('lightbox').classList.add('show');
    };
  });
  const more = document.getElementById('btnMorePhotos');
  if (more) more.onclick = () => { more.disabled = true; photoLimit += PHOTO_BATCH; renderPhotos(lastPhotos); };
}

// Xin link cho ảnh chưa có link hoặc link sắp hết hạn
async function signPhotos(paths) {
  const now = Date.now();
  const need = paths.filter(p => !(now - photoUrls.get(p)?.at < URL_TTL_MS));
  for (let i = 0; i < need.length; i += PHOTO_BATCH) {
    const batch = need.slice(i, i + PHOTO_BATCH);
    const { data, error } = await supabase.functions.invoke('get-photo-url', { body: { kind: 'client', token, paths: batch } });
    if (error || !data?.urls) { console.error('[client] get-photo-url', error); continue; }
    batch.forEach((p, k) => { if (data.urls[k]) photoUrls.set(p, { url: data.urls[k], at: now }); });
  }
}

document.getElementById('lightbox').onclick = () => document.getElementById('lightbox').classList.remove('show');

window.addEventListener('online', () => refresh(false));

boot();
