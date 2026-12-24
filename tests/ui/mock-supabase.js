// Giả lập supabase-js cho kiểm thử giao diện (không mạng, không đụng DB thật).
// tests/ui/smoke.mjs thay vendor/supabase-js bằng file này khi chạy.
(function () {
  const today = new Date().toISOString().slice(0, 10);
  const d = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  const P1 = 'p1', P2 = 'p2';
  // Giai đoạn của P1: mặc định 'survey' (khảo sát); ?p1=construction để chạy các luồng thi công cũ
  const P1_PHASE = new URLSearchParams(location.search).get('p1') || 'survey';
  // Mẫu checklist khảo sát — giống seed trong schema.sql
  const SC = (seq, section, label, kind, unit, required, photo_required, hint) => ({ id: 'sc' + seq, seq, section, label, kind, unit, required, photo_required, hint, active: true });
  const items = [
    { id: 'i1', work_package_id: 'wp1', name: 'Lắp đá mặt bếp', seq: 1, unit: 'm2', qty_plan: 12, qty_done: 5, percent: 42, status: 'delayed', planned_start: d(-5), planned_end: d(2) },
    { id: 'i2', work_package_id: 'wp1', name: 'Mài, đánh bóng', seq: 2, unit: 'm2', qty_plan: 12, qty_done: 0, percent: 0, status: 'notStarted', planned_start: d(3), planned_end: d(5) },
    { id: 'i3', work_package_id: 'wp2', name: 'Kéo dây, đấu hộp', seq: 1, unit: 'diem', qty_plan: 40, qty_done: 40, percent: 100, status: 'done', planned_start: d(-10), planned_end: d(-3) },
    { id: 'i4', work_package_id: 'wp1', name: 'Nghiệm thu', seq: 3, unit: 'tron_goi', qty_plan: null, qty_done: 0, percent: 0, status: 'notStarted', planned_start: d(6), planned_end: d(6) },
  ];
  const tables = {
    staff: [{ id: 'u1', full_name: 'Quang (Quản trị)', role: 'admin' }, { id: 'u2', full_name: 'KTS Lan', role: 'kts', phone: '0912345678' }],
    project_members: [{ project_id: P1, staff_id: 'u2' }],
    projects: [
      { id: P1, name: 'Nhà anh Minh — Ocean Park', client_name: 'Anh Minh', start_date: d(-20), end_date: d(25), status: 'active', phase: P1_PHASE, created_at: '2026-09-01' },
      { id: P2, name: 'Căn hộ chị Hoa', client_name: 'Chị Hoa', start_date: d(-40), end_date: d(-2), status: 'active', phase: 'construction', created_at: '2026-08-01' },
      { id: 'p4', name: 'Nhà cũ đã bàn giao', client_name: 'Anh Bình', start_date: d(-90), end_date: d(-30), status: 'done', phase: 'construction', created_at: '2026-06-01' }],
    survey_checklist_items: [
      SC(10, 'Kết cấu', 'Chiều cao trần thô', 'number', 'mm', true, false, 'Từ sàn thô tới đáy sàn trên, đo ở 2–3 điểm, ghi số nhỏ nhất'),
      SC(20, 'Kết cấu', 'Cốt sàn (thô so với hoàn thiện / mốc chuẩn)', 'number', 'mm', true, false, 'Chênh cốt so với mốc <b>ghi trên tường</b>'),
      SC(30, 'Kết cấu', 'Vị trí & kích thước dầm bê tông', 'text', null, true, true, 'Dầm nào, rộng × cao, cao độ đáy dầm so với sàn'),
      SC(40, 'Kết cấu', 'Độ nghiêng tường', 'number', 'mm/2m', true, false, 'Thước nhôm 2m hoặc laser — ghi bức tường nghiêng nhất'),
      SC(50, 'Cửa', 'Cửa thang máy (rộng × cao)', 'size', 'mm', true, true, 'Lọt lòng — quyết định kích thước tấm đá/tủ đưa lên được'),
      SC(60, 'Cửa', 'Cửa chính (rộng × cao)', 'size', 'mm', false, false, 'Lọt lòng'),
      SC(70, 'Kỹ thuật', 'Vị trí cấp / thoát nước', 'text', null, false, true, 'Chấm điểm trên ảnh, ghi cao độ'),
      SC(80, 'Kỹ thuật', 'Vị trí tủ điện, ổ cắm hiện có', 'text', null, false, true, 'Chấm điểm trên ảnh, ghi cao độ'),
      { ...SC(90, 'Cũ', 'Mục đã tắt', 'number', 'mm', true, false, ''), active: false }],
    survey_answers: [], survey_photos: [], survey_files: [],
    subcontractors: [{ id: 's1', name: 'Đội đá Sơn', trade: 'da', active: true }, { id: 's2', name: 'Điện Hùng', trade: 'dien', active: true }],
    work_package_templates: [{ id: 't1', trade: 'da', name: 'Thi công đá — mẫu chuẩn' }],
    work_package_template_items: [
      { id: 'ti1', template_id: 't1', name: 'Khảo sát', seq: 1, unit: 'm2', default_duration_days: 1 },
      { id: 'ti1b', template_id: 't1', name: 'Khảo sát', seq: 1, unit: 'm2', default_duration_days: 1 }, // mẫu bị seed 2 lần
      { id: 'ti2', template_id: 't1', name: 'Lắp đặt', seq: 2, unit: 'm2', default_duration_days: 3 },
      { id: 'ti2b', template_id: 't1', name: 'Lắp đặt', seq: 2, unit: 'm2', default_duration_days: 3 }],
    work_packages: [
      { id: 'wp1', project_id: P1, subcontractor_id: 's1', trade: 'da', name: 'Đá bếp', unit: 'm2', contract_qty: 12, planned_start: d(-5), planned_end: d(5), status: 'delayed', created_at: '1', subcontractors: { id: 's1', name: 'Đội đá Sơn', trade: 'da' }, work_items: [items[0], items[1], items[3]] },
      { id: 'wp2', project_id: P1, subcontractor_id: 's2', trade: 'dien', name: 'Điện', unit: 'diem', contract_qty: 40, planned_start: d(-10), planned_end: d(-3), status: 'done', created_at: '2', subcontractors: { id: 's2', name: 'Điện Hùng', trade: 'dien' }, work_items: [items[2]] }],
    progress_reports: [
      { id: 'r1', work_item_id: 'i1', report_date: today, reporter_name: 'anh Sơn', qty_delta: 2, crew_size: 3, note: 'Lắp xong khu bếp chính', photos: [{ path: 'p1/s1/a.jpg' }, { path: 'p1/s1/b.jpg' }], status: 'pending', created_at: new Date(Date.now() - 3 * 3600e3).toISOString(),
        work_items: { id: 'i1', name: 'Lắp đá mặt bếp', unit: 'm2', qty_plan: 12, qty_done: 5, work_package_id: 'wp1', work_packages: { project_id: P1, name: 'Đá bếp', subcontractor_id: 's1', subcontractors: { name: 'Đội đá Sơn' }, projects: { name: 'Nhà anh Minh — Ocean Park' } } } },
      { id: 'r2', work_item_id: 'i1', report_date: today, reporter_name: 'Tuấn', qty_delta: 1.5, crew_size: 2, note: 'Cắt đá đảo bếp', photos: [{ path: 'p1/s1/c.jpg' }], status: 'pending', created_at: new Date(Date.now() - 2 * 3600e3).toISOString(),
        work_items: { id: 'i1', name: 'Lắp đá mặt bếp', unit: 'm2', qty_plan: 12, qty_done: 5, work_package_id: 'wp1', work_packages: { project_id: P1, name: 'Đá bếp', subcontractor_id: 's1', subcontractors: { name: 'Đội đá Sơn' }, projects: { name: 'Nhà anh Minh — Ocean Park' } } } },
      // Thêm nhóm 4 ảnh và 6 ảnh để kiểm bố cục khung ảnh (lưới 2×2 / slide)
      { id: 'r3', work_item_id: 'i2', report_date: today, reporter_name: 'anh Sơn', qty_delta: 3, crew_size: 2, note: 'Mài thô xong khu bếp', photos: ['d', 'e', 'f', 'g'].map(n => ({ path: `p1/s1/${n}.jpg` })), status: 'pending', created_at: new Date(Date.now() - 1 * 3600e3).toISOString(),
        work_items: { id: 'i2', name: 'Mài, đánh bóng', unit: 'm2', qty_plan: 12, qty_done: 0, work_package_id: 'wp1', work_packages: { project_id: P1, name: 'Đá bếp', subcontractor_id: 's1', subcontractors: { name: 'Đội đá Sơn' }, projects: { name: 'Nhà anh Minh — Ocean Park' } } } },
      { id: 'r4', work_item_id: 'i3', report_date: today, reporter_name: 'Điện Hùng', qty_delta: 4, crew_size: 2, note: 'Đấu hộp tầng 2', photos: ['h', 'i', 'j', 'k', 'l', 'm'].map(n => ({ path: `p1/s2/${n}.jpg` })), status: 'pending', created_at: new Date(Date.now() - 0.5 * 3600e3).toISOString(),
        work_items: { id: 'i3', name: 'Kéo dây, đấu hộp', unit: 'diem', qty_plan: 40, qty_done: 36, work_package_id: 'wp2', work_packages: { project_id: P1, name: 'Điện', subcontractor_id: 's2', subcontractors: { name: 'Điện Hùng' }, projects: { name: 'Nhà anh Minh — Ocean Park' } } } }],
    issues: [{ id: 'is1', project_id: P1, kind: 'material', description: 'Thiếu keo dán đá, cần gấp', photos: [{ path: 'p1/s1/x.jpg' }], is_blocking: true, status: 'open', raised_by_name: 'anh Sơn', created_at: new Date(Date.now() - 26 * 3600e3).toISOString(), projects: { name: 'Nhà anh Minh — Ocean Park' }, work_items: { name: 'Lắp đá mặt bếp' } }],
    alerts: [{ id: 'a1', project_id: P2, severity: 'critical', kind: 'forecast_delay', message: '"Ốp đá lavabo" đã quá hạn 2 ngày', created_at: new Date().toISOString(), projects: { name: 'Căn hộ chị Hoa' } }],
    crew_links: [{ id: 'cl1', token: 'abc', project_id: P1, subcontractor_id: 's1', person_name: 'anh Sơn', role: 'manager', created_at: '2026-09-10T00:00:00Z', last_used_at: new Date().toISOString() }],
    client_links: [], dependencies: [], photo_archive: [],
    // Trò chuyện theo đầu việc
    work_items: items.map(it => ({ ...it, work_packages: it.work_package_id === 'wp1'
      ? { project_id: P1, subcontractor_id: 's1', name: 'Đá bếp', subcontractors: { name: 'Đội đá Sơn' }, projects: { name: 'Nhà anh Minh — Ocean Park' } }
      : { project_id: P1, subcontractor_id: 's2', name: 'Điện', subcontractors: { name: 'Điện Hùng' }, projects: { name: 'Nhà anh Minh — Ocean Park' } } })),
    item_messages: [
      { id: 'm1', work_item_id: 'i1', project_id: P1, author_kind: 'staff', staff_id: 'u2', author_name: 'KTS Lan', body: 'Mai đá về chưa anh?', photos: [], created_at: new Date(Date.now() - 5 * 3600e3).toISOString() },
      { id: 'm2', work_item_id: 'i1', project_id: P1, author_kind: 'crew', staff_id: null, author_name: 'anh Sơn', body: 'Chiều nay về anh ơi, <b>khu đảo</b> thiếu 1 tấm', photos: [], created_at: new Date(Date.now() - 2 * 3600e3).toISOString() },
      { id: 'm3', work_item_id: 'i1', project_id: P1, author_kind: 'crew', staff_id: null, author_name: 'anh Sơn', body: '', photos: [{ path: 'p1/s1/chat1.jpg', thumb_path: 'p1/s1/chat1-thumb.jpg' }], created_at: new Date(Date.now() - 1 * 3600e3).toISOString() }]
  };
  // Tin của thợ trên máy chủ giả — crew_send_message ghi thêm vào đây
  const crewMsgs = [
    { id: 'cm1', author_kind: 'staff', author_name: 'KTS Lan', body: 'Mai đá về chưa anh?', photos: [], created_at: new Date(Date.now() - 5 * 3600e3).toISOString(), mine: false },
    { id: 'cm2', author_kind: 'crew', author_name: 'anh Sơn', body: 'Chiều nay về', photos: [{ path: 'p1/s1/chat1.jpg', thumb_path: 'p1/s1/chat1-thumb.jpg' }], created_at: new Date(Date.now() - 2 * 3600e3).toISOString(), mine: true }];
  const act = Array.from({ length: 14 }, (_, i) => ({ d: d(i - 13), submitted: [2, 3, 0, 5, 4, 6, 1, 0, 3, 4, 7, 5, 2, 3][i], approved: [2, 2, 0, 4, 4, 5, 1, 0, 3, 3, 6, 4, 1, 0][i] }));
  // survey_missing giả — CÙNG quy tắc với SQL (schema.sql survey_missing)
  function surveyMissing(projectId) {
    const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
    return tables.survey_checklist_items.filter(c => c.active && c.required).sort((a, b) => a.seq - b.seq).map(c => {
      const a = tables.survey_answers.find(x => x.project_id === projectId && x.item_id === c.id);
      let reason = null;
      if (!a) reason = 'value';
      else if (!a.na) {
        const v = a.value || {};
        const ok = c.kind === 'number' ? isNum(v.n) : c.kind === 'size' ? isNum(v.w) && isNum(v.h) && v.w > 0 && v.h > 0 : typeof v.t === 'string' && v.t.trim() !== '';
        if (!ok) reason = 'value';
        else if (c.photo_required && !tables.survey_photos.some(ph => ph.project_id === projectId && ph.item_id === c.id)) reason = 'photo';
      }
      return reason && { id: c.id, label: c.label, reason };
    }).filter(Boolean);
  }
  const dash = { today, projects: [
      { id: P1, name: 'Nhà anh Minh — Ocean Park', client_name: 'Anh Minh', end_date: d(25), days_left: 25, is_mine: true, actual_pct: 48, planned_pct: 62, gap: 14, item_count: 3, done_items: 1, delayed_items: 1, pending_reports: 2, open_issues: 1, blocking_issues: 1, critical_alerts: 0, warning_alerts: 1, last_report_date: today,
        packages: [{ id: 'wp1', name: 'Đá bếp', trade: 'da', sub_name: 'Đội đá Sơn', actual_pct: 21, planned_pct: 60, delayed_items: 1, top_alert: 'plan_deviation' }, { id: 'wp2', name: 'Điện', trade: 'dien', sub_name: 'Điện Hùng', actual_pct: 100, planned_pct: 100, delayed_items: 0 }] },
      { id: P2, name: 'Căn hộ chị Hoa', client_name: 'Chị Hoa', end_date: d(-2), days_left: -2, is_mine: false, actual_pct: 91, planned_pct: 100, gap: 9, item_count: 8, done_items: 7, delayed_items: 1, pending_reports: 0, open_issues: 0, blocking_issues: 0, critical_alerts: 1, warning_alerts: 0, last_report_date: d(-4), packages: [] },
      // Xong hết đầu việc nhưng quá ngày bàn giao + còn cảnh báo cũ → vẫn phải là "Đã xong"
      { id: 'p3', name: 'Nhà xong hết', client_name: 'Anh Tú', end_date: d(-11), days_left: -11, is_mine: false, actual_pct: 100, planned_pct: 100, gap: 0, item_count: 14, done_items: 14, delayed_items: 0, pending_reports: 0, open_issues: 0, blocking_issues: 0, critical_alerts: 2, warning_alerts: 0, last_report_date: d(-51),
        packages: [{ id: 'wp9', name: 'Đá', trade: 'da', sub_name: 'Đội đá X', status: 'done', actual_pct: 100, planned_pct: 100, delayed_items: 0, top_alert: 'forecast_delay' }] }],
      subcontractors: [{ id: 's1', name: 'Đội đá Sơn', trade: 'da', projects: 2, delayed_items: 2, idle_items: 1, reports_30d: 14, rejected_30d: 2 }], activity: act };
  dash.projects.forEach(p => { p.phase = 'construction'; });
  const rpcs = {
    // Giai đoạn P1 trên Tổng quan luôn khớp bảng projects (đổi ở tab Công việc → Tổng quan đổi theo)
    dashboard_summary: () => { dash.projects[0].phase = tables.projects[0].phase; return dash; },
    survey_missing: (a) => surveyMissing(a.p_project_id),
    crew_bootstrap: { crew_link_id: 'cl1', project: { id: P1, name: 'Nhà anh Minh — Ocean Park' }, subcontractor: { id: 's1', name: 'Đội đá Sơn', trade: 'da' }, person_name: 'anh Sơn', role: 'manager', work_items: items.map(i => ({ ...i, last_message_at: i.id === 'i1' ? new Date(Date.now() - 3600e3).toISOString() : null })) },
    crew_my_reports: [{ id: 'r9', work_item_id: 'i1', work_item_name: 'Lắp đá mặt bếp', report_date: d(-1), qty_delta: 2, crew_size: 3, note: 'lắp mặt bếp', photos: [], status: 'rejected', reject_reason: 'Ảnh không rõ', created_at: new Date().toISOString() }],
    approve_report_group: 3.5, compute_alerts: 0, crew_submit: 'new-report-id',
    chat_inbox: [
      { work_item_id: 'i1', item_name: 'Lắp đá mặt bếp', project_id: P1, project_name: 'Nhà anh Minh — Ocean Park', subcontractor_id: 's1', sub_name: 'Đội đá Sơn', last_body: '', last_author: 'anh Sơn', last_author_kind: 'crew', last_has_photos: true, last_at: new Date(Date.now() - 3600e3).toISOString(), unread: 2, total: 3 },
      { work_item_id: 'i3', item_name: 'Kéo dây, đấu hộp', project_id: P1, project_name: 'Nhà anh Minh — Ocean Park', subcontractor_id: 's2', sub_name: 'Điện Hùng', last_body: 'Ok anh <script>', last_author: 'KTS Lan', last_author_kind: 'staff', last_has_photos: false, last_at: new Date(Date.now() - 26 * 3600e3).toISOString(), unread: 0, total: 4 }],
    client_view: { project: { id: P1, name: 'Nhà anh Minh — Ocean Park', address: 'Ocean Park', start_date: d(-20), end_date: d(25), status: 'active' },
      stages: [
        { name: 'Đá bếp', planned_start: d(-10), planned_end: d(5), status: 'delayed', percent: 21 },
        { name: 'Điện', planned_start: d(-20), planned_end: d(-5), status: 'done', percent: 100 },
        { name: 'Sơn hoàn thiện', planned_start: null, planned_end: null, status: 'notStarted', percent: 0 }],
      photos: [] },
    chat_mark_read: null,
    crew_messages: (a) => crewMsgs.filter(m => !a.p_since || m.created_at > a.p_since),
    crew_send_message: (a) => {
      const old = crewMsgs.find(m => m.client_ref && m.client_ref === a.p_client_ref);
      if (old) return old.id;
      const m = { id: 'cm' + (crewMsgs.length + 1), author_kind: 'crew', author_name: 'anh Sơn', body: a.p_body, photos: a.p_photos || [], created_at: new Date().toISOString(), client_ref: a.p_client_ref, mine: true };
      crewMsgs.push(m); return m.id;
    }
  };
  window.__calls = [];
  window.__mock = { tables };
  window.__realtime = (table) => (window.__rt || []).filter(x => x[0] === table).forEach(x => x[1]({ eventType: 'UPDATE', new: {} }));
  function builder(table) {
    let rows = (tables[table] || []).slice(); let op = 'select'; let payload = null; let single = false; let head = false;
    const b = {
      select(_c, opts) { if (opts?.head) head = true; return b; },
      eq(col, v) { if (!col.includes('.')) rows = rows.filter(r => !(col in r) || r[col] === v); return b; },
      is(col, v) { rows = rows.filter(r => (r[col] ?? null) === v); return b; },
      in(col, vs) { rows = rows.filter(r => !(col in r) || vs.includes(r[col])); return b; },
      gte() { return b; }, lte() { return b; }, limit() { return b; },
      order(col, o) {
        if (table === 'item_messages') rows.sort((x, y) => (x[col] < y[col] ? -1 : x[col] > y[col] ? 1 : 0) * (o?.ascending === false ? -1 : 1));
        return b;
      },
      maybeSingle() { single = true; return b; }, single() { single = true; return b; },
      insert(p) { op = 'insert'; payload = p; window.__calls.push(['insert', table, p]); return b; },
      update(p) { op = 'update'; payload = p; window.__calls.push(['update', table, p]); return b; },
      delete() { op = 'delete'; window.__calls.push(['delete', table]); return b; },
      upsert(p, opts) { op = 'upsert'; payload = p; window.__calls.push(['upsert', table, p, opts]); return b; },
      then(res, rej) {
        // __saveDelay (ms): lưu khảo sát chậm như mạng công trường — máy chủ chỉ có số sau khi hết trễ
        if (op === 'upsert' && window.__saveDelay && !b.waited) {
          b.waited = true;
          return new Promise(ok => setTimeout(ok, window.__saveDelay)).then(() => new Promise((a, c) => b.then(a, c))).then(res, rej);
        }
        let data = rows;
        if (op === 'insert') data = (Array.isArray(payload) ? payload : [payload]).map(p => ({ id: 'new-' + Math.random().toString(36).slice(2, 7), token: 'tok' + Math.random().toString(36).slice(2, 8), created_at: new Date().toISOString(), ...p }));
        if (op === 'insert' && ['item_messages', 'projects', 'survey_checklist_items'].includes(table)) tables[table].push(...data);
        // Ghi thật vào bảng giả những gì giao diện khảo sát đọc lại (các bảng khác giữ như cũ)
        if (op === 'update' && table === 'projects' && 'phase' in payload) rows.forEach(r => { r.phase = payload.phase; });
        if (op === 'update' && table === 'survey_checklist_items') rows.forEach(r => Object.assign(r, payload));
        if (op === 'upsert' && table === 'survey_answers') {
          (Array.isArray(payload) ? payload : [payload]).forEach(p => {
            const old = tables.survey_answers.find(x => x.project_id === p.project_id && x.item_id === p.item_id);
            if (old) Object.assign(old, p); else tables.survey_answers.push({ ...p });
          });
          data = [];
        }
        if (table === 'projects') data = data.map(x => ({ ...x }));   // như thật: mỗi lần tải là object mới
        if (single) data = data[0] || null;
        return Promise.resolve({ data: head ? null : data, error: null, count: rows.length }).then(res, rej);
      }
    };
    return b;
  }
  window.supabase = { createClient() { return {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'u1', email: 'quang@x.vn' } } } }), signOut: async () => ({}) },
    from: builder,
    rpc: async (name, args) => {
      window.__calls.push(['rpc', name, args]);
      // Link thợ của công trình đã đóng (crew.html?t=closed)
      if (args?.p_token === 'closed') return { data: null, error: { message: 'project_closed' } };
      // Chủ nhà có 75 ảnh đã duyệt (client.html?t=many)
      if (name === 'client_view' && args?.p_token === 'many') return { data: { ...rpcs.client_view, photos: Array.from({ length: 75 }, (_, i) => ({ path: `p1/s1/${i}.jpg` })) }, error: null };
      const r = rpcs[name];
      return { data: (typeof r === 'function' ? r(args || {}) : r) ?? null, error: null };
    },
    // __realtime('work_items'): giả lập máy chủ báo bảng vừa đổi
    channel() { const c = { on(_e, f, cb) { (window.__rt = window.__rt || []).push([f?.table, cb]); return c; }, subscribe(cb) { cb && cb('SUBSCRIBED'); return c; } }; return c; },
    storage: { from() { return {
      // Mỗi path một màu + chữ riêng để nhìn ra ảnh nào đang hiện trong slide/lightbox
      createSignedUrl: async (path) => {
        const n = path.split('/').pop().replace('.jpg', ''); const hue = [...n].reduce((a, c) => a + c.charCodeAt(0) * 47, 0) % 360;
        return { data: { signedUrl: 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="hsl(${hue} 35% 62%)"/><text x="200" y="170" font-size="64" text-anchor="middle" fill="#fff" font-family="sans-serif">${n}</text></svg>`) }, error: null };
      },
      uploadToSignedUrl: async () => ({ error: null }), upload: async () => ({ error: null }) }; } },
    functions: { invoke: async (n, opts) => {
      // Như bản thật: quá 60 ảnh / lần là lỗi 400
      if (n === 'get-photo-url') { (window.__signCalls = window.__signCalls || []).push(opts?.body?.paths?.length); if (opts?.body?.paths?.length > 60) return { data: null, error: { message: 'invalid_request' } }; }
      if (n === 'get-photo-url') return { data: { urls: (opts?.body?.paths || []).map(() => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="hsl(200 35% 62%)"/></svg>')) }, error: null };
      return { data: { paths: ['p1/s1/x.jpg', 'p1/s1/x-thumb.jpg'], tokens: ['a', 'b'] }, error: null };
    } }
  }; } };
})();
