# 013 — Sổ dự án: brief khách, ghi chú, yêu cầu, việc nội bộ

**Trạng thái:** Sẵn sàng (người dùng duyệt 2026-12-24; chờ PR #39, #37 merge) · **Nhánh:** 5 nhánh, xem [Thứ tự làm](#thứ-tự-làm-5-pr-merge-lần-lượt) · **Người code:** Antigravity · **Review:** Claude Code

> Đọc [AGENTS.md](../AGENTS.md) (nhất là mục 0, 2, 3, 4) trước khi code. Mọi bất biến ở đó vẫn áp dụng.
> **Chưa bắt đầu** khi PR #39 (bản vá 012) và PR #37 (plan 011, PR 2) chưa merge: plan này dùng `projects.phase`, thanh giai đoạn và cách ẩn/hiện view của PR đó.

## Bối cảnh

App hiện chỉ quản lý **thi công của thầu phụ**. Phần còn lại của một dự án nội thất nằm rải rác trong Zalo và trí nhớ: khách muốn gì, đã đổi ý những gì, phát sinh bao nhiêu, ai đang phải làm gì trước khi vào thi công. Hệ thống Notion + Telegram cũ có đủ mục nhưng ít người cập nhật vì phải mở thêm một nơi và điền nhiều ô.

Kết quả mong muốn — mỗi công trình có một **Sổ dự án** ngay trong app:

1. **Ghi nhanh**: dán tin Zalo của khách vào một ô, bấm một nút là lưu. Ghi chú thường ≤ 3 chạm.
2. **Không sót việc**: mở app là thấy "Việc của tôi" — việc trễ lên đầu; sáng nào có việc tới hạn thì điện thoại báo.
3. **Có bằng chứng khi khách đổi ý**: brief có từng bản, bản nào khách chốt lúc nào; yêu cầu phát sinh ghi rõ thêm bao nhiêu tiền, bao nhiêu ngày, khách đồng ý chưa; ai sửa gì đều còn lịch sử.

## Quyết định đã chốt (không được đổi khi code)

Mục có ★ là đề xuất của Claude, **người dùng đã duyệt ngày 2026-12-24**.

| Chủ đề | Quyết định |
|---|---|
| Nơi đặt | View thứ tư **📒 Sổ** trong tab Công việc (theo công trình) + khối **Việc của tôi** ở đầu tab Tổng quan. Không thêm tab ở menu dưới. |
| Ba loại mục | `note` Ghi chú · `request` Khách yêu cầu · `task` Việc nội bộ. **Một bảng** `project_entries`. Ghi chú đổi được thành yêu cầu / việc; không đổi ngược lại. |
| Trạng thái ★ | Chỉ 4: Chưa xong · Chờ khách · Xong · Huỷ. Một cờ **Gấp**, không chia nhiều mức ưu tiên (Notion cũ chia 4 mức, dùng lẫn lộn). |
| Không xoá | Không có nút xoá, DB không cấp quyền delete. Bỏ thì chuyển **Huỷ** (ghi chú: **Ẩn**). Mọi lần sửa tự ghi vào lịch sử. |
| Ai thấy ★ | Nhân viên phụ trách công trình + quản lý, **gồm cả ngân sách và tiền phát sinh**. Thợ không thấy gì. Chủ nhà chỉ thấy bản brief đã gửi cho họ. |
| Khách chốt brief ★ | Bấm trong link chủ nhà sẵn có, gõ tên, không OTP. Đây là **ghi nhận đồng thuận**, không phải chữ ký điện tử — hợp đồng vẫn ký như cũ. Khách không dùng link thì nhân viên bấm "Khách đã chốt trực tiếp". |
| Sửa brief sau khi gửi / chốt | Bản cũ khoá cứng; sửa là tạo **bản mới** chép từ bản cũ. |
| Phát sinh tiền / ngày ★ | Nhân viên nhập và tự đánh dấu khách đồng ý chưa. Khách chưa duyệt phát sinh qua link ở plan này. |
| Việc mẫu | Vào giai đoạn nào thì tự tạo việc mẫu giai đoạn đó. **Không** thêm giai đoạn Concept/2D/3D vào `projects.phase` — đó là việc, không phải giai đoạn. |
| Ngành thợ ★ | Thêm Mộc, Trần thạch cao, Sơn, Nước bên cạnh Đá, Điện, Khác. |

## Thứ tự làm (5 PR, merge lần lượt)

Mỗi phần một nhánh tạo từ `main` **mới nhất**, một PR riêng, một migration riêng. Mọi migration ở đây **tương thích ngược với code cũ → chạy trên Supabase TRƯỚC khi merge PR** (ghi câu này vào mô tả từng PR).

| # | Nhánh | Làm mục nào | Migration | Deploy thêm |
|---|---|---|---|---|
| 1 | `013-1-them-nganh-tho` | A | `013_them_nganh.sql` | — |
| 2 | `013-2-ghi-nhanh-va-viec` | B | `014_so_du_an.sql` | — |
| 3 | `013-3-ho-so-va-brief` | C | `015_ho_so_brief.sql` | — |
| 4 | `013-4-khach-chot-brief` | D | `016_khach_chot_brief.sql` | — |
| 5 | `013-5-nhac-viec-va-viec-mau` | E | `017_nhac_viec.sql` | `send-alerts`, `get-photo-url` |

- PR 5 làm **sau khi PR #30** (quản lý nhân viên) đã merge hoặc đã huỷ: cả hai cùng sửa `send-alerts`.
- `sw.js`: mỗi PR tăng `CACHE` thêm 1 **so với `main` lúc đó**, không theo số cố định.
- Plan kế tiếp lấy số **018**.

## Phạm vi file

**Tạo mới:** 5 file migration ở trên · `js/staff/book.js` (view Sổ — chỉ `items.js` import) · `js/staff/entry-modal.js` (hộp sửa một mục — `book.js` và `my-tasks.js` import) · `js/staff/my-tasks.js` (Việc của tôi — chỉ `dashboard.js` import) · `js/staff/brief.js` (chỉ `book.js` import) · `js/brief-view.js` (vẽ bản brief chỉ đọc, dùng chung `brief.js` và `client.js`).

**Sửa:** `supabase/schema.sql`, `supabase/tests/rls_test.sql`, `index.html`, `js/ui.js`, `js/photos.js`, `js/staff/{items,wizard,dashboard,main,state,project-status}.js`, `css/app.css`, `sw.js`, `tests/ui/{mock-supabase.js,smoke.mjs}`, `AGENTS.md`, `README.md`, `HUONG_DAN_TRIEN_KHAI.md`. Chỉ PR 1: `js/crew.js` (một dòng tên đội). Chỉ PR 4: `client.html`, `js/client.js`. Chỉ PR 5: hai Edge Function ở bảng trên.

**Không đụng:** `crew.html`, `js/outbox.js`, `js/crew-chat.js`, `config.js`, `vendor/`, `approve_report_group`, `compute_alerts`, `client_view`, `dashboard_summary`.

---

## Đặc tả

Quy ước chung cho mọi migration dưới đây:

- Bọc `begin; … commit;`, header ghi chạy sau file nào; **chép y hệt** vào `schema.sql` đúng mục (bảng / hàm / RLS + grant / seed). Chạy 2 lần vô hại.
- Trong `schema.sql`, mọi `grant execute` đặt **sau** khối thu hồi quyền hàm (AGENTS 2.1b). Trong migration, dòng `revoke … from public, anon, authenticated` là bắt buộc dù 012 đã đổi quyền mặc định.
- ⚠ Chạy lại `012` sau các file này sẽ thu hồi quyền của hàm mới. Ghi vào header `014`: "Đừng chạy lại 012 sau file này; lỡ chạy thì chạy lại 014 → 017".
- Hàm `language sql` bị kiểm nội dung ngay lúc tạo → trong `schema.sql`, bảng và hàm mới (`project_entries`, `_staff_can_access`, `tasks_to_notify`, `digests_due`…) phải đứng **trước** `notify_due()`.
- SQL trong plan đã chạy thử trên Postgres cục bộ (xem [Đã chạy thử](#đã-chạy-thử)). Chép nguyên, thấy cần đổi thì ghi "Câu hỏi mở".

### A. Thêm ngành thợ (PR 1)

```sql
-- 013_them_nganh.sql
alter table subcontractors drop constraint if exists subcontractors_trade_check;
alter table subcontractors add constraint subcontractors_trade_check
  check (trade in ('da','dien','moc','tran','son','nuoc','khac'));
alter table work_packages drop constraint if exists work_packages_trade_check;
alter table work_packages add constraint work_packages_trade_check
  check (trade in ('da','dien','moc','tran','son','nuoc','khac'));
alter table work_package_templates drop constraint if exists work_package_templates_trade_check;
alter table work_package_templates add constraint work_package_templates_trade_check
  check (trade in ('da','dien','moc','tran','son','nuoc','khac'));

insert into work_package_templates (id, trade, name) values
  ('00000000-0000-0000-0000-000000000003', 'moc',  'Đồ gỗ — mẫu chuẩn'),
  ('00000000-0000-0000-0000-000000000004', 'tran', 'Trần thạch cao — mẫu chuẩn'),
  ('00000000-0000-0000-0000-000000000005', 'son',  'Sơn bả — mẫu chuẩn'),
  ('00000000-0000-0000-0000-000000000006', 'nuoc', 'Cấp thoát nước — mẫu chuẩn')
on conflict (id) do nothing;

insert into work_package_template_items (template_id, name, seq, unit, default_duration_days)
select v.template_id::uuid, v.name, v.seq, v.unit, v.days from (values
  ('00000000-0000-0000-0000-000000000003', 'Đo lại thực tế, chốt bản vẽ sản xuất', 1, 'tron_goi', 2),
  ('00000000-0000-0000-0000-000000000003', 'Sản xuất tại xưởng', 2, 'm2', 12),
  ('00000000-0000-0000-0000-000000000003', 'Vận chuyển tới công trình', 3, 'tron_goi', 1),
  ('00000000-0000-0000-0000-000000000003', 'Lắp thùng tủ', 4, 'm2', 3),
  ('00000000-0000-0000-0000-000000000003', 'Lắp cánh, phụ kiện', 5, 'm2', 2),
  ('00000000-0000-0000-0000-000000000003', 'Cân chỉnh, vệ sinh', 6, 'tron_goi', 1),
  ('00000000-0000-0000-0000-000000000003', 'Nghiệm thu', 7, 'tron_goi', 1),
  ('00000000-0000-0000-0000-000000000004', 'Bắn cốt, đi khung xương', 1, 'm2', 2),
  ('00000000-0000-0000-0000-000000000004', 'Bắn tấm', 2, 'm2', 2),
  ('00000000-0000-0000-0000-000000000004', 'Khoét lỗ đèn, xử lý mối nối', 3, 'm2', 1),
  ('00000000-0000-0000-0000-000000000004', 'Nghiệm thu', 4, 'tron_goi', 1),
  ('00000000-0000-0000-0000-000000000005', 'Vệ sinh, xử lý bề mặt', 1, 'm2', 1),
  ('00000000-0000-0000-0000-000000000005', 'Bả matit, xả nhám', 2, 'm2', 3),
  ('00000000-0000-0000-0000-000000000005', 'Sơn lót', 3, 'm2', 1),
  ('00000000-0000-0000-0000-000000000005', 'Sơn phủ', 4, 'm2', 2),
  ('00000000-0000-0000-0000-000000000005', 'Dặm vá, nghiệm thu', 5, 'tron_goi', 1),
  ('00000000-0000-0000-0000-000000000006', 'Định vị, cắt đục, đi ống', 1, 'md', 3),
  ('00000000-0000-0000-0000-000000000006', 'Thử áp, nghiệm thu ống âm', 2, 'tron_goi', 1),
  ('00000000-0000-0000-0000-000000000006', 'Lắp thiết bị vệ sinh', 3, 'diem', 2),
  ('00000000-0000-0000-0000-000000000006', 'Thử nước, bàn giao', 4, 'tron_goi', 1)
) as v(template_id, name, seq, unit, days)
where not exists (select 1 from work_package_template_items t where t.template_id = v.template_id::uuid)
on conflict (template_id, seq, name) do nothing;
```

Trong `schema.sql`: sửa luôn `check` trong 3 lệnh `create table` cho khớp, **và** thêm khối `alter` ở trên.

**Giao diện — gom về một chỗ.** `js/ui.js` xuất:

```js
export const TRADES = [
  { id: 'moc', label: 'Mộc', emoji: '🪵', pkg: 'Đồ gỗ nội thất' },
  { id: 'da', label: 'Đá', emoji: '🪨', pkg: 'Thi công đá' },
  { id: 'dien', label: 'Điện', emoji: '⚡', pkg: 'Thi công điện' },
  { id: 'nuoc', label: 'Nước', emoji: '🚿', pkg: 'Cấp thoát nước' },
  { id: 'tran', label: 'Trần thạch cao', emoji: '⬜', pkg: 'Trần thạch cao' },
  { id: 'son', label: 'Sơn', emoji: '🎨', pkg: 'Sơn bả' },
  { id: 'khac', label: 'Khác', emoji: '🔧', pkg: 'Hạng mục' }
];
```

`tradeLabel()` đọc từ đây; thêm `tradeEmoji()`, `tradePackageName()`. Thay **mọi** chỗ đang viết cứng `'da' / 'dien' / 'khac'`: `items.js` (`tradeEmoji`, tên hạng mục mặc định trong `savePackage`), `wizard.js` (`.wz-trade`, hàng nút "＋ Đội …", `teamPackageName`), `index.html` `#pkgTrade` (đổ `<option>` bằng JS), `crew.js` ("Đội đá" → `Đội ${tradeLabel(...).toLowerCase()}`, ngành `khac` vẫn "Đội thi công"). Nút "＋ Đội …" trong wizard cho xuống dòng, không cuộn ngang ở 375px.

### B. Ghi nhanh + việc (PR 2)

#### B1. SQL — `014_so_du_an.sql`

```sql
-- 014_so_du_an.sql
create table if not exists project_entries (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  kind text not null check (kind in ('note','request','task')),
  body text not null check (length(trim(body)) between 1 and 4000),
  source text check (source in ('zalo','phone','meeting','other')),   -- khách nói qua đâu
  photos jsonb not null default '[]'::jsonb,                          -- [{path, thumb_path, taken_at}]
  pinned boolean not null default false,
  status text not null default 'open' check (status in ('open','waiting_client','done','cancelled')),
  urgent boolean not null default false,
  assignee_id uuid references auth.users(id) on delete set null,
  assigned_by uuid references auth.users(id) on delete set null,
  assigned_at timestamptz,
  due_date date,
  cost_delta numeric,                 -- phát sinh (đồng), âm = giảm
  days_delta int,                     -- ảnh hưởng tiến độ (ngày), âm = nhanh hơn
  client_decision text check (client_decision in ('waiting','agreed','declined')),
  result_note text check (length(result_note) <= 2000),
  author_kind text not null default 'staff' check (author_kind in ('staff','client','system')),
  created_by uuid references auth.users(id) on delete set null,
  author_name text not null default '',
  client_ref uuid unique,             -- máy tự sinh: gửi lại khi rớt mạng không tạo bản trùng
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  done_at timestamptz,
  done_by uuid references auth.users(id) on delete set null,
  constraint project_entries_note_plain check (
    kind <> 'note' or (assignee_id is null and due_date is null and status in ('open','cancelled')))
);
create index if not exists idx_project_entries_project on project_entries(project_id, created_at desc);
create index if not exists idx_project_entries_todo on project_entries(assignee_id, due_date)
  where kind <> 'note' and status in ('open','waiting_client');

-- Lịch sử sửa — CHỈ trigger ghi. changes: {"status": ["open","done"], ...}
create table if not exists project_entry_log (
  id bigint generated always as identity primary key,
  entry_id uuid not null references project_entries(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  actor_id uuid,
  actor_name text not null default '',
  changes jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_project_entry_log_entry on project_entry_log(entry_id, id);

-- Một nhân viên có thấy công trình này không (dùng khi giao việc cho người khác;
-- can_access_project() chỉ trả lời cho người đang đăng nhập). KHÔNG grant cho ai.
-- to_jsonb(s)->>'active': chạy được cả khi chưa có cột active (PR #30).
create or replace function _staff_can_access(p_staff_id uuid, p_project_id uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from staff s
    where s.id = p_staff_id
      and coalesce((to_jsonb(s)->>'active')::boolean, true)
      and (s.role in ('manager','admin')
        or exists (select 1 from project_members m where m.project_id = p_project_id and m.staff_id = s.id)
        or exists (select 1 from projects p where p.id = p_project_id and p.created_by = s.id))
  );
$$;

-- Đóng dấu người tạo / người giao / người làm xong. security INVOKER có chủ ý:
-- current_user = 'authenticated' là ghi thẳng từ trình duyệt (ép là chính họ);
-- khác đi là hàm security definer của ta ghi (khách, việc mẫu) → giữ giá trị hàm đặt.
create or replace function _project_entries_stamp() returns trigger
language plpgsql security invoker set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if current_user = 'authenticated' then
      new.author_kind := 'staff';
      new.created_by := auth.uid();
      new.author_name := coalesce((select full_name from staff where id = auth.uid()), '');
    end if;
    new.created_at := now();
  else
    if new.kind is distinct from old.kind and old.kind <> 'note' then
      raise exception 'entry_kind_locked';
    end if;
  end if;
  if new.assignee_id is null then
    new.assigned_by := null; new.assigned_at := null;
  elsif tg_op = 'INSERT' or new.assignee_id is distinct from old.assignee_id then
    new.assigned_by := auth.uid(); new.assigned_at := now();
  end if;
  if new.status <> 'done' then
    new.done_at := null; new.done_by := null;
  elsif tg_op = 'INSERT' or old.status <> 'done' then
    new.done_at := now(); new.done_by := auth.uid();
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists trg_project_entries_stamp on project_entries;
create trigger trg_project_entries_stamp before insert or update on project_entries
  for each row execute function _project_entries_stamp();

-- Kiểm phạm vi: người được giao phải thấy công trình, ảnh phải thuộc công trình.
-- Chỉ kiểm khi đổi — người bị gỡ khỏi công trình không làm kẹt việc cũ.
create or replace function _project_entries_check() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.assignee_id is not null
     and (tg_op = 'INSERT' or new.assignee_id is distinct from old.assignee_id)
     and not _staff_can_access(new.assignee_id, new.project_id) then
    raise exception 'assignee_not_member';
  end if;
  if tg_op = 'INSERT' or new.photos is distinct from old.photos then
    if jsonb_typeof(new.photos) <> 'array' then raise exception 'photo_not_in_scope'; end if;
    if jsonb_array_length(new.photos) > 10 then raise exception 'too_many_photos'; end if;
    if exists (
      select 1 from jsonb_array_elements(new.photos) el
      where _path_project(el->>'path') is distinct from new.project_id
         or _path_project(coalesce(el->>'thumb_path', el->>'path')) is distinct from new.project_id
    ) then
      raise exception 'photo_not_in_scope';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists trg_project_entries_check on project_entries;
create trigger trg_project_entries_check before insert or update on project_entries
  for each row execute function _project_entries_check();

create or replace function _project_entries_log() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_old jsonb := to_jsonb(old);
  v_new jsonb := to_jsonb(new);
  v_changes jsonb;
begin
  select jsonb_object_agg(k, jsonb_build_array(v_old->k, v_new->k)) into v_changes
  from unnest(array['kind','body','source','photos','pinned','status','urgent','assignee_id',
                    'due_date','cost_delta','days_delta','client_decision','result_note']) k
  where v_old->k is distinct from v_new->k;
  if v_changes is not null then
    insert into project_entry_log(entry_id, project_id, actor_id, actor_name, changes)
    values (new.id, new.project_id, auth.uid(),
      coalesce((select full_name from staff where id = auth.uid()), ''), v_changes);
  end if;
  return null;
end;
$$;
drop trigger if exists trg_project_entries_log on project_entries;
create trigger trg_project_entries_log after update on project_entries
  for each row execute function _project_entries_log();

alter table project_entries enable row level security;
alter table project_entry_log enable row level security;
revoke all on project_entries, project_entry_log from anon, authenticated;
grant select on project_entries, project_entry_log to authenticated;
-- Cấp theo CỘT: không ghi được người tạo, người giao, mốc xong. KHÔNG cấp delete.
grant insert (project_id, kind, body, source, photos, pinned, status, urgent, assignee_id, due_date,
              cost_delta, days_delta, client_decision, result_note, client_ref) on project_entries to authenticated;
grant update (kind, body, source, photos, pinned, status, urgent, assignee_id, due_date,
              cost_delta, days_delta, client_decision, result_note) on project_entries to authenticated;

drop policy if exists "project scope read" on project_entries;
drop policy if exists "project scope insert" on project_entries;
drop policy if exists "project scope update" on project_entries;
create policy "project scope read" on project_entries for select to authenticated using (can_access_project(project_id));
create policy "project scope insert" on project_entries for insert to authenticated with check (can_access_project(project_id));
create policy "project scope update" on project_entries for update to authenticated
  using (can_access_project(project_id)) with check (can_access_project(project_id));
drop policy if exists "project scope read" on project_entry_log;
create policy "project scope read" on project_entry_log for select to authenticated using (can_access_project(project_id));

revoke execute on function _staff_can_access(uuid, uuid), _project_entries_stamp(), _project_entries_check(),
  _project_entries_log() from public, anon, authenticated;

do $$ begin
  alter publication supabase_realtime add table project_entries;
exception when duplicate_object then null;
end $$;
```

Trong `schema.sql`, realtime thêm bằng cách nối `'project_entries'` vào mảng có sẵn thay cho khối `do` cuối.

`RPC_ERROR_VI` thêm: `assignee_not_member` "Người này chưa phụ trách công trình — thêm ở nút Thành viên trước", `entry_kind_locked` "Không đổi loại của mục này được", `too_many_photos` "Tối đa 10 ảnh mỗi mục".

#### B2. View 📒 Sổ (`js/staff/book.js`)

Nút thứ tư `#btnItemsBookView` ("📒 Sổ") trong `.items-view-switch`, vùng `#bookView`, `state.itemsView = 'book'`. Ở 375px bốn nút phải vừa một hàng (rút chữ: "Danh sách · Timeline · Khảo sát · Sổ", bỏ icon nếu cần). `syncItemsView()` xử lý `book` giống `survey` (ẩn danh sách hạng mục, Chọn nhiều, xuất CSV).

Quy tắc chọn view khi đổi công trình / giai đoạn (`applyProjectView`, `changePhase`, `dashboard.js`):
- Đang ở Sổ → giữ Sổ khi đổi công trình.
- Vào công trình **đang lên phương án** (từ Tổng quan hoặc vừa chuyển giai đoạn) → mở Sổ, vì lúc này danh sách hạng mục còn trống.
- Còn lại giữ như PR 2 của plan 011.

Từ trên xuống:

```
┌ Ghi nhanh ──────────────────────────────┐
│ [ Khách nói gì? Việc gì cần làm? …     ] │  textarea tự cao
│ (Ghi chú) (Khách yêu cầu) (Việc)    📷  │  chip chọn loại, mặc định Ghi chú
│ ── chỉ hiện khi KHÔNG phải Ghi chú ──   │
│ Qua: Zalo · Gọi điện · Gặp mặt          │  chỉ "Khách yêu cầu"
│ Giao: [Tôi ▾]  Hạn: Hôm nay·Mai·Tuần này·📅  □ Gấp │
│                              [ Lưu ]    │
└─────────────────────────────────────────┘
📌 Đã ghim
Cần làm (5)          ← request + task chưa xong: trễ → hôm nay → sắp tới → chưa có hạn
Ghi chú              ← mới nhất trước, 30 mục / lần, nút "Xem thêm"
▸ Đã xong / Đã huỷ (12)   ← gập, tải khi mở
```

- **Không được mất chữ.** Nội dung ô ghi nhanh lưu `localStorage` theo công trình (`mda-draft-<projectId>`) mỗi lần gõ, xoá sau khi lưu thành công — nhân viên hay chuyển sang Zalo copy rồi quay lại. Bọc `try/catch` vì localStorage có thể bị chặn. Ảnh chọn dở không cần giữ.
- **Rớt mạng:** mỗi lần soạn sinh một `client_ref` (import `newClientRef()` có sẵn trong `outbox.js`; không sửa `outbox.js`). Lưu lỗi thì giữ nguyên chữ, nút thành "Thử lại", dùng lại `client_ref`; lỗi `23505` trên `client_ref` = đã lưu lần trước → coi là thành công.
- **Không vẽ lại khi đang gõ:** realtime về mà `#bookView` chứa `document.activeElement` thì hoãn, vẽ khi `focusout`. Chốt chặn đặt **trong `renderBook()`**, vì `work_items` đổi cũng gọi `renderPackages()` và vẽ lại view đang mở. Không gọi `switchTab()` cho bảng này: `main.js` nghe `project_entries` và gọi `state.refreshBook()` / `state.refreshMyTasks()` (gán giống `state.openChat`).
- **"Tuần này"** = thứ Bảy tuần hiện tại; hôm nay là thứ Bảy / Chủ nhật thì là thứ Bảy tuần sau. Ngày tính bằng `localDateISO()` — chép hàm này từ `crew.js` sang `ui.js` và export. **Không** dùng `todayISO()` / `toISOString()`: trả ngày UTC, từ 0h tới 7h sáng ở Việt Nam là ngày hôm qua.
- **Giao cho:** chỉ liệt kê người thấy công trình (thành viên + người tạo + quản lý), mặc định chính mình. Đọc như `renderMembers()`; có cột `active` thì bỏ người đã khoá.
- **Một dòng việc:** ô tròn ✓ (chạm là xong, toast có nút "Hoàn tác" 5 giây), nội dung 2 dòng, người làm, hạn ("trễ 2 ngày" đỏ — số âm phải hiện, dùng `daysUntil`), nhãn `Gấp`, `Chờ khách`, `+12.000.000 đ · +3 ngày`, `Khách chưa đồng ý`.
- **Ghi chú:** nội dung, tác giả, giờ, ảnh nhỏ; menu ⋯: Ghim · Thành việc · Thành yêu cầu của khách · Sửa · Ẩn.
- **Lọc** (chip nhỏ cạnh tiêu đề "Cần làm"): Tất cả · Khách yêu cầu · Việc · Của tôi.
- Ảnh: `uploadBookPhoto(sb, file, projectId)` trong `photos.js`, tách phần chung với `uploadStaffPhoto`; đường dẫn `{project_id}/book/{ngày}/{uuid}.jpg` (**uuid ngẫu nhiên**, không dùng `Date.now()`). Tối đa 6 ảnh một lần, dùng `gallery.js` + `lightbox.js` có sẵn.
- Công trình đã đóng: Sổ vẫn xem và ghi được (bảo hành), nhưng không lên "Việc của tôi". `setProjectStatus()` khi đóng thêm dòng "⚠ Còn N việc trong Sổ chưa xong".

#### B3. Hộp sửa một mục (`js/staff/entry-modal.js`)

Mở khi chạm vào nội dung. Có: nội dung · ảnh · nguồn · người làm · hạn · gấp · trạng thái · **Phát sinh** (tiền, ngày, khách: chưa hỏi / chờ trả lời / đồng ý / không đồng ý — chỉ `request`) · kết quả xử lý · **Lịch sử** (gập; đọc `project_entry_log`, dịch ra câu: "KTS Lan đổi hạn 12/1 → 15/1", uuid người làm đổi ra tên). Tiền nhập `12.000.000` hoặc `12tr`, hiện lại cách đọc ngay dưới ô.

Chỉ gửi cột **đã đổi**, không gửi cả dòng — hai người sửa hai ô khác nhau không đè nhau. Update trả 0 dòng = mất quyền → báo lỗi, không báo "Đã lưu".

#### B4. Việc của tôi (`js/staff/my-tasks.js`, đầu Tổng quan)

- Lấy `project_entries` có `assignee_id = tôi`, `kind <> 'note'`, chưa xong, `projects!inner(name,status)` đang `active`. Nhóm: **Trễ** → **Hôm nay** → **7 ngày tới** → **Chưa có hạn**. Hiện 5 việc, nút "Xem cả N việc". ✓ ngay tại chỗ; chạm nội dung mở B3; chạm tên công trình mở Sổ của công trình đó.
- Quản lý có thêm nút chuyển **Của tôi / Cả đội**. "Cả đội" hiện việc **trễ** gom theo người và nhóm **Chưa giao ai**.
- Không có việc: một dòng "Hôm nay không có việc nào tới hạn 👍", không chiếm chỗ. Lỗi tải thì hiện lỗi riêng khối này, phần còn lại của Tổng quan vẫn chạy. Khối này hiện cả khi chưa có công trình nào đang chạy.

### C. Hồ sơ công trình + brief (PR 3)

#### C1. SQL — `015_ho_so_brief.sql`

```sql
-- 015_ho_so_brief.sql
alter table projects add column if not exists client_phone text;
alter table projects drop constraint if exists projects_client_phone_check;
alter table projects add constraint projects_client_phone_check check (client_phone is null or client_phone ~ '^0[0-9]{9}$');
alter table projects add column if not exists area_m2 numeric;
alter table projects drop constraint if exists projects_area_check;
alter table projects add constraint projects_area_check check (area_m2 is null or area_m2 > 0);

-- Mẫu câu hỏi brief, dùng chung mọi công trình (quản lý sửa; ẩn bằng active, không xoá)
create table if not exists brief_fields (
  id uuid primary key default gen_random_uuid(),
  seq int not null default 0,
  section text not null default 'Chung',
  label text not null,
  kind text not null default 'text' check (kind in ('text','tags','money','date','rooms','photos')),
  options jsonb not null default '[]'::jsonb,      -- lựa chọn sẵn của kind 'tags'
  hint text,
  internal boolean not null default false,          -- chỉ nhân viên thấy, không vào bản gửi khách
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Mỗi dòng là MỘT BẢN brief. Chỉ bản 'draft' sửa được; các bản khác khoá cứng.
--   draft → sent → confirmed | returned (khách cần sửa) ; sent → superseded khi có bản mới
create table if not exists project_briefs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  version int not null,
  state text not null default 'draft' check (state in ('draft','sent','confirmed','returned','superseded')),
  content jsonb not null default '{}'::jsonb,       -- {"<brief_fields.id>": giá trị}
  snapshot jsonb,                                   -- [{section,label,kind,value}] — đúng thứ khách đã xem
  sent_at timestamptz,
  sent_by uuid references auth.users(id) on delete set null,
  answered_at timestamptz,
  answered_name text,
  answered_via text check (answered_via in ('link','staff')),
  client_comment text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (project_id, version)
);
create unique index if not exists uq_project_briefs_draft on project_briefs(project_id) where state = 'draft';

-- Mở bản nháp: có rồi thì trả bản đó; chưa có thì chép từ bản mới nhất thành bản kế tiếp.
create or replace function brief_draft(p_project_id uuid)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_last project_briefs;
  v_id uuid;
begin
  if not can_access_project(p_project_id) then raise exception 'forbidden'; end if;
  perform 1 from projects where id = p_project_id for update;   -- hai người bấm cùng lúc
  select * into v_last from project_briefs where project_id = p_project_id order by version desc limit 1;
  if v_last.state = 'draft' then return v_last.id; end if;
  if v_last.state = 'sent' then
    update project_briefs set state = 'superseded', updated_at = now() where id = v_last.id;
  end if;
  insert into project_briefs(project_id, version, content, created_by, updated_by)
  values (p_project_id, coalesce(v_last.version, 0) + 1, coalesce(v_last.content, '{}'::jsonb), auth.uid(), auth.uid())
  returning id into v_id;
  return v_id;
end;
$$;

-- Lưu MỘT ô (không ghi đè cả brief — hai người điền hai ô khác nhau không đè nhau)
create or replace function brief_save_field(p_brief_id uuid, p_field_id uuid, p_value jsonb)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_brief project_briefs;
  v_kind text;
begin
  select * into v_brief from project_briefs where id = p_brief_id for update;
  if v_brief.id is null or not can_access_project(v_brief.project_id) then raise exception 'forbidden'; end if;
  if v_brief.state <> 'draft' then raise exception 'brief_locked'; end if;
  select kind into v_kind from brief_fields where id = p_field_id;
  if v_kind is null then raise exception 'brief_field_not_found'; end if;
  if length(p_value::text) > 20000 then raise exception 'brief_value_too_long'; end if;
  if v_kind = 'photos' and p_value is not null and jsonb_typeof(p_value) <> 'null' then
    if jsonb_typeof(p_value) <> 'array' then raise exception 'photo_not_in_scope'; end if;
    if exists (select 1 from jsonb_array_elements(p_value) el
               where _path_project(el->>'path') is distinct from v_brief.project_id
                  or _path_project(coalesce(el->>'thumb_path', el->>'path')) is distinct from v_brief.project_id) then
      raise exception 'photo_not_in_scope';
    end if;
  end if;
  update project_briefs set
    content = case when p_value is null or jsonb_typeof(p_value) = 'null'
                   then content - p_field_id::text
                   else content || jsonb_build_object(p_field_id::text, p_value) end,
    updated_by = auth.uid(), updated_at = now()
  where id = p_brief_id;
end;
$$;

-- Bản chụp gửi khách: chỉ ô có nội dung, bỏ ô nội bộ, giữ nguyên câu hỏi lúc gửi
create or replace function _brief_snapshot(p_brief_id uuid)
returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('section', f.section, 'label', f.label, 'kind', f.kind,
                                               'value', b.content->(f.id::text)) order by f.seq, f.label), '[]'::jsonb)
  from project_briefs b
  join brief_fields f on b.content ? f.id::text
  where b.id = p_brief_id and f.active and not f.internal
    and b.content->(f.id::text) not in ('""'::jsonb, '[]'::jsonb, 'null'::jsonb);
$$;

-- Khách chốt miệng / qua Zalo: nhân viên ghi nhận thay
create or replace function brief_confirm_direct(p_brief_id uuid, p_name text, p_note text default null)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_brief project_briefs;
  v_snap jsonb;
begin
  select * into v_brief from project_briefs where id = p_brief_id for update;
  if v_brief.id is null or not can_access_project(v_brief.project_id) then raise exception 'forbidden'; end if;
  if v_brief.state not in ('draft','sent') then raise exception 'brief_locked'; end if;
  if length(trim(coalesce(p_name, ''))) = 0 then raise exception 'name_required'; end if;
  v_snap := coalesce(v_brief.snapshot, _brief_snapshot(p_brief_id));
  if jsonb_array_length(v_snap) = 0 then raise exception 'brief_empty'; end if;
  update project_briefs set state = 'confirmed', snapshot = v_snap, answered_at = now(),
    answered_name = left(trim(p_name), 100), answered_via = 'staff', client_comment = left(nullif(trim(p_note), ''), 2000),
    updated_by = auth.uid(), updated_at = now()
  where id = p_brief_id;
end;
$$;

alter table brief_fields enable row level security;
alter table project_briefs enable row level security;
revoke all on brief_fields, project_briefs from anon, authenticated;
grant select, insert, update on brief_fields to authenticated;
grant select on project_briefs to authenticated;          -- ghi CHỈ qua các hàm brief_*

drop policy if exists "brief template read" on brief_fields;
drop policy if exists "brief template insert" on brief_fields;
drop policy if exists "brief template update" on brief_fields;
create policy "brief template read" on brief_fields for select to authenticated using (true);
create policy "brief template insert" on brief_fields for insert to authenticated with check (is_manager());
create policy "brief template update" on brief_fields for update to authenticated using (is_manager()) with check (is_manager());
drop policy if exists "project scope read" on project_briefs;
create policy "project scope read" on project_briefs for select to authenticated using (can_access_project(project_id));

revoke execute on function brief_draft(uuid), brief_save_field(uuid, uuid, jsonb), _brief_snapshot(uuid),
  brief_confirm_direct(uuid, text, text) from public, anon, authenticated;
grant execute on function brief_draft(uuid), brief_save_field(uuid, uuid, jsonb),
  brief_confirm_direct(uuid, text, text) to authenticated;

insert into brief_fields (id, seq, section, label, kind, options, hint, internal) values
  ('00000000-0000-0000-0000-000000000210', 10, 'Gia đình', 'Ai sẽ ở', 'text', '[]', 'VD: vợ chồng, 2 con 5 và 8 tuổi, bà nội 70 tuổi', false),
  ('00000000-0000-0000-0000-000000000220', 20, 'Gia đình', 'Thói quen sinh hoạt', 'text', '[]', 'Nấu ăn nhiều? Làm việc ở nhà? Thú cưng? Hay có khách?', false),
  ('00000000-0000-0000-0000-000000000230', 30, 'Gia đình', 'Ai quyết định cuối cùng', 'text', '[]', 'Tên + cách liên hệ, giờ dễ gọi', false),
  ('00000000-0000-0000-0000-000000000240', 40, 'Phong cách', 'Phong cách thích', 'tags', '["Hiện đại","Tối giản","Japandi","Indochine","Tân cổ điển","Luxury","Chưa rõ"]', null, false),
  ('00000000-0000-0000-0000-000000000250', 50, 'Phong cách', 'Màu, vật liệu thích', 'text', '[]', null, false),
  ('00000000-0000-0000-0000-000000000260', 60, 'Phong cách', 'Không thích / kiêng kỵ', 'text', '[]', 'Gồm cả phong thuỷ: hướng bếp, hướng giường, màu kỵ', false),
  ('00000000-0000-0000-0000-000000000270', 70, 'Phong cách', 'Ảnh mẫu khách gửi', 'photos', '[]', null, false),
  ('00000000-0000-0000-0000-000000000280', 80, 'Công năng', 'Nhu cầu từng phòng', 'rooms', '["Phòng khách","Bếp","Phòng ngủ chính","Phòng ngủ con","WC","Phòng làm việc","Phòng thờ","Ban công"]', 'Mỗi phòng cần gì, để được bao nhiêu đồ', false),
  ('00000000-0000-0000-0000-000000000290', 90, 'Công năng', 'Thiết bị đã có / sẽ mua', 'text', '[]', 'Tủ lạnh, máy giặt, lò, máy rửa bát… ghi kích thước hoặc mã máy', false),
  ('00000000-0000-0000-0000-000000000300', 100, 'Công năng', 'Đồ cũ giữ lại', 'text', '[]', null, false),
  ('00000000-0000-0000-0000-000000000310', 110, 'Ngân sách & thời gian', 'Ngân sách dự kiến', 'money', '[]', null, false),
  ('00000000-0000-0000-0000-000000000320', 120, 'Ngân sách & thời gian', 'Muốn vào ở trước ngày', 'date', '[]', null, false),
  ('00000000-0000-0000-0000-000000000390', 900, 'Nội bộ', 'Lưu ý nội bộ', 'text', '[]', 'Khách KHÔNG thấy ô này', true)
on conflict (id) do nothing;
```

Dạng giá trị: `text` → chuỗi · `tags` → mảng chuỗi · `money` → số đồng · `date` → `"YYYY-MM-DD"` · `rooms` → `[{"room","need"}]` · `photos` → `[{path, thumb_path}]`.

`RPC_ERROR_VI` thêm: `brief_locked` "Bản này đã gửi / đã chốt — bấm Sửa để tạo bản mới", `brief_empty` "Brief chưa có nội dung nào", `name_required` "Nhập tên người chốt", `brief_value_too_long`, `brief_field_not_found`.

#### C2. Hồ sơ công trình

Thẻ gập đầu view Sổ: tên khách, nút **Gọi** (`tel:`) và **Zalo** (`zaloLinkHtml`), địa chỉ (mở Google Maps), diện tích, ngày bắt đầu → bàn giao, KTS phụ trách. Nút **✎ Sửa** mở hộp sửa tên công trình, chủ nhà, SĐT (`normalizePhone`), địa chỉ, diện tích, hai ngày (kết thúc ≥ bắt đầu). Lần đầu app sửa được thông tin sau khi tạo. Đổi ngày bàn giao: hộp ghi rõ "Lịch từng đầu việc giữ nguyên". Sửa xong gọi `renderProjectSelect()`. Wizard bước 1 thêm ô SĐT chủ nhà (không bắt buộc) — nhưng **chỉ gửi cột khi có nhập**, để wizard không hỏng nếu quên chạy migration.

#### C3. Brief (`js/staff/brief.js`)

- Trong Sổ, dưới Hồ sơ, một thẻ tóm tắt theo trạng thái: "Chưa có brief — **Bắt đầu ghi**" · "Bản 2 · đang soạn · đã điền 7/12 — **Điền tiếp**" · "Bản 2 · khách chốt 12/1, chị Hoa — **Xem** · **Sửa (tạo bản 3)**". "Sửa" ở bản đã gửi / đã chốt phải hỏi lại trước khi tạo bản mới.
- Màn điền chiếm trọn view, tự lưu **từng ô** khi rời ô (`brief_save_field`), hiện "Đã lưu" cạnh ô; lỗi thì giữ chữ và viền đỏ. Không có nút Lưu chung. Chữ đang gõ lưu nháp như B2.
- `rooms`: chip chọn phòng → hiện ô chữ của phòng đó; gõ tên phòng khác được.
- `photos`: lưu vào `{project_id}/brief/…`. Ảnh nội bộ không để ở ô này.
- `js/brief-view.js`: `renderBriefHtml(snapshot, {photoUrl})` — nhận mảng snapshot, trả HTML chỉ đọc, mọi chữ qua `escapeHtml()`. Không import gì từ `js/staff/`.
- Các bản cũ xem lại được trong "Các bản trước". Không làm so sánh khác biệt giữa hai bản.
- Giao diện sửa mẫu câu hỏi: **chưa làm** (quản lý muốn đổi thì nhờ Claude viết migration nhỏ). Bảng đã sẵn để làm sau.

### D. Khách chốt brief qua link (PR 4)

#### D1. SQL — `016_khach_chot_brief.sql`

```sql
-- 016_khach_chot_brief.sql
create or replace function brief_send(p_brief_id uuid)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_brief project_briefs;
  v_snap jsonb;
begin
  select * into v_brief from project_briefs where id = p_brief_id for update;
  if v_brief.id is null or not can_access_project(v_brief.project_id) then raise exception 'forbidden'; end if;
  if v_brief.state <> 'draft' then raise exception 'brief_locked'; end if;
  v_snap := _brief_snapshot(p_brief_id);
  if jsonb_array_length(v_snap) = 0 then raise exception 'brief_empty'; end if;
  update project_briefs set state = 'sent', snapshot = v_snap, sent_at = now(), sent_by = auth.uid(),
    updated_by = auth.uid(), updated_at = now()
  where id = p_brief_id;
end;
$$;

-- Kiểm token chủ nhà — cùng quy tắc với client_view(). KHÔNG grant cho ai.
create or replace function _resolve_client_link(p_token text)
returns client_links
language plpgsql security definer set search_path = public as $$
declare v_link client_links;
begin
  select * into v_link from client_links where token = p_token;
  if v_link.id is null
     or (v_link.revoked_at is not null and not v_link.closed_with_project)
     or (v_link.expires_at is not null and v_link.expires_at <= now()) then
    raise exception 'invalid_or_expired_token';
  end if;
  if v_link.revoked_at is not null
     or not exists (select 1 from projects p where p.id = v_link.project_id and p.status = 'active') then
    raise exception 'project_closed';
  end if;
  update client_links set last_used_at = now() where id = v_link.id;
  return v_link;
end;
$$;

-- Bản brief khách được xem: bản đã gửi / đã trả lời mới nhất. Không trả bản nháp,
-- content, ô nội bộ, tên nhân viên, phát sinh hay bất kỳ mục nào khác trong Sổ.
create or replace function client_brief(p_token text)
returns json
language plpgsql security definer set search_path = public as $$
declare
  v_link client_links;
  v_brief project_briefs;
begin
  v_link := _resolve_client_link(p_token);
  select * into v_brief from project_briefs
  where project_id = v_link.project_id and state in ('sent','confirmed','returned')
  order by version desc limit 1;
  return json_build_object(
    'phase', (select phase from projects where id = v_link.project_id),
    'brief', case when v_brief.id is null then null else json_build_object(
      'version', v_brief.version, 'state', v_brief.state, 'sections', v_brief.snapshot,
      'sent_at', v_brief.sent_at, 'answered_at', v_brief.answered_at, 'answered_name', v_brief.answered_name) end);
end;
$$;

-- Khách trả lời ĐÚNG bản đang xem, một lần. Trả lời xong tự sinh một việc cho người gửi brief.
create or replace function client_answer_brief(p_token text, p_version int, p_name text, p_ok boolean, p_comment text default null)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_link client_links;
  v_brief project_briefs;
  v_name text := left(trim(coalesce(p_name, '')), 100);
  v_comment text := left(nullif(trim(coalesce(p_comment, '')), ''), 2000);
begin
  v_link := _resolve_client_link(p_token);
  if v_name = '' then raise exception 'name_required'; end if;
  if p_ok is null or (not p_ok and v_comment is null) then raise exception 'comment_required'; end if;
  select * into v_brief from project_briefs
  where project_id = v_link.project_id and version = p_version for update;
  if v_brief.id is null or v_brief.state in ('draft','superseded') then raise exception 'brief_outdated'; end if;
  if v_brief.state <> 'sent' then raise exception 'brief_already_answered'; end if;

  update project_briefs set state = case when p_ok then 'confirmed' else 'returned' end,
    answered_at = now(), answered_name = v_name, answered_via = 'link', client_comment = v_comment, updated_at = now()
  where id = v_brief.id;

  insert into project_entries(project_id, kind, body, source, author_kind, author_name, assignee_id, due_date)
  values (v_link.project_id, case when p_ok then 'task' else 'request' end,
    case when p_ok then format('Khách (%s) đã chốt brief bản %s — làm bước tiếp theo', v_name, p_version)
              || coalesce(E'\n' || v_comment, '')
         else format('Khách (%s) cần sửa brief bản %s: %s', v_name, p_version, v_comment) end,
    'other', 'client', v_name,
    case when _staff_can_access(v_brief.sent_by, v_link.project_id) then v_brief.sent_by end,
    (now() at time zone 'Asia/Ho_Chi_Minh')::date + 1);
end;
$$;

revoke execute on function brief_send(uuid), _resolve_client_link(text), client_brief(text),
  client_answer_brief(text, int, text, boolean, text) from public, anon, authenticated;
grant execute on function brief_send(uuid) to authenticated;
grant execute on function client_brief(text), client_answer_brief(text, int, text, boolean, text) to anon, authenticated;
```

`grant … to anon` ở đây là trên **hàm có kiểm token**, đúng AGENTS 2.2 — thêm hai hàm vào bảng ở mục đó và vào câu kiểm "chỉ được ra 7 hàm" (thành 9).

#### D2. Giao diện

- **Nhân viên:** ở bản nháp có nút "Gửi khách xác nhận" → xem trước đúng bản khách sẽ thấy → `brief_send` → lấy / tạo link chủ nhà (tách phần lấy token của `generateClientLink()` thành hàm dùng chung) → `shareLink()`. `brief_send` lỗi thì không mở hộp chia sẻ.
- **Khách (`client.html`):** gọi `client_brief` khi mở trang và sau khi trả lời, **không** gọi trong vòng tự làm mới 45 giây. Có bản `sent` → thẻ "Xin anh/chị xác nhận nhu cầu thiết kế" lên đầu trang: nội dung brief, ô tên, hai nút **Đồng ý, chốt nội dung này** / **Cần sửa** (mở ô ý kiến). Bản đã trả lời → thẻ gập "Brief đã chốt ngày …".
- Bản `returned` → "Đã ghi nhận góp ý của anh/chị, bên em đang chỉnh", không hiện lại nút trả lời.
- Lỗi `brief_outdated` → "Nội dung vừa được cập nhật" và tải lại bản mới. Hàm `client_brief` lỗi (chưa chạy migration) → ẩn thẻ, phần còn lại chạy bình thường.
- `phase <> 'construction'` → ẩn "Còn lại / Trạng thái / Tiến độ" và timeline, thay bằng "Đang khảo sát" / "Đang lên phương án". Hiện các ô này hiện số giả vì chưa có lịch thi công.
- Ảnh trong brief đổi link qua `get-photo-url` như album (tối đa 60 ảnh / lần, dùng lại `signPhotos()` của `client.js`).

### E. Nhắc việc + việc mẫu (PR 5)

#### E1. SQL — `017_nhac_viec.sql`

```sql
-- 017_nhac_viec.sql
create table if not exists task_templates (
  id uuid primary key default gen_random_uuid(),
  phase text not null check (phase in ('survey','design','construction')),
  seq int not null default 0,
  title text not null check (length(trim(title)) between 1 and 500),
  due_after_days int not null default 1 check (due_after_days between 0 and 365),  -- hạn = ngày vào giai đoạn + N
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table project_entries add column if not exists template_id uuid references task_templates(id) on delete set null;
-- Lùi rồi tiến giai đoạn, hoặc bấm hai lần, không tạo việc trùng
create unique index if not exists uq_project_entries_template on project_entries(project_id, template_id) where template_id is not null;

create or replace function _seed_phase_tasks(p_project_id uuid, p_phase text)
returns int
language plpgsql security definer set search_path = public as $$
declare
  v_assignee uuid;
  v_n int;
begin
  -- Đúng một KTS phụ trách thì giao luôn; chưa có / nhiều KTS thì để trống cho quản lý
  -- giao (quản lý tạo công trình cũng tự là thành viên — không tính, kẻo ôm hết việc)
  select case when count(*) = 1 then min(m.staff_id::text)::uuid end into v_assignee
  from project_members m join staff s on s.id = m.staff_id
  where m.project_id = p_project_id and s.role in ('kts','staff') and _staff_can_access(m.staff_id, p_project_id);
  insert into project_entries(project_id, kind, body, author_kind, author_name, created_by, assignee_id, due_date, template_id)
  select p_project_id, 'task', t.title, 'system', 'Việc mẫu', auth.uid(), v_assignee,
    (now() at time zone 'Asia/Ho_Chi_Minh')::date + t.due_after_days, t.id
  from task_templates t where t.phase = p_phase and t.active
  order by t.seq
  on conflict (project_id, template_id) where template_id is not null do nothing;
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;

create or replace function _on_project_phase_tasks() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform _seed_phase_tasks(new.id, new.phase);
  return null;
end;
$$;
-- Tên trigger xếp sau trg_projects_add_creator (chạy theo ABC): người tạo đã là thành viên
drop trigger if exists trg_projects_phase_tasks_ins on projects;
create trigger trg_projects_phase_tasks_ins after insert on projects
  for each row execute function _on_project_phase_tasks();
drop trigger if exists trg_projects_phase_tasks_upd on projects;
create trigger trg_projects_phase_tasks_upd after update of phase on projects
  for each row when (new.phase is distinct from old.phase) execute function _on_project_phase_tasks();

-- Nút "＋ Việc mẫu" cho công trình đã ở sẵn giai đoạn đó trước khi có bản này
create or replace function add_phase_tasks(p_project_id uuid)
returns int
language plpgsql security definer set search_path = public as $$
begin
  if not can_access_project(p_project_id) then raise exception 'forbidden'; end if;
  return _seed_phase_tasks(p_project_id, (select phase from projects where id = p_project_id));
end;
$$;

-- ---------- Thông báo đẩy ----------
create table if not exists entry_notifications (
  entry_id uuid not null references project_entries(id) on delete cascade,
  staff_id uuid not null references auth.users(id) on delete cascade,
  notified_at timestamptz not null default now(),
  primary key (entry_id, staff_id)
);
create table if not exists task_digests (          -- mỗi người tối đa 1 tin nhắc / ngày
  staff_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  primary key (staff_id, day)
);

-- Việc vừa được NGƯỜI KHÁC giao (hoặc khách trả lời brief). Chờ 60 giây phòng giao nhầm rồi sửa.
create or replace function tasks_to_notify(p_quiet interval default interval '60 seconds')
returns table (entry_id uuid, staff_id uuid, project_id uuid, project_name text, body text,
               urgent boolean, due_date date, author_kind text, assigned_by_name text)
language sql stable security definer set search_path = public as $$
  select e.id, e.assignee_id, e.project_id, p.name, e.body, e.urgent, e.due_date, e.author_kind,
    (select s.full_name from staff s where s.id = e.assigned_by)
  from project_entries e
  join projects p on p.id = e.project_id and p.status = 'active'
  where e.kind <> 'note' and e.status in ('open','waiting_client')
    and e.assignee_id is not null and e.assigned_by is distinct from e.assignee_id
    and e.author_kind <> 'system'
    and e.assigned_at between now() - interval '1 day' and now() - p_quiet
    and _staff_can_access(e.assignee_id, e.project_id)
    and not exists (select 1 from entry_notifications n where n.entry_id = e.id and n.staff_id = e.assignee_id)
  order by e.assigned_at;
$$;

create or replace function mark_tasks_notified(p_entry_ids uuid[], p_staff_ids uuid[])
returns void
language sql security definer set search_path = public as $$
  insert into entry_notifications(entry_id, staff_id)
  select * from unnest(p_entry_ids, p_staff_ids) on conflict do nothing;
$$;

-- Nhắc buổi sáng: từ 7h tới 20h giờ VN, người có việc tới hạn / trễ mà hôm nay chưa nhắc.
-- Chỉ người có đăng ký thông báo — nếu không notify_due() đúng mãi, gọi Edge Function mỗi phút.
create or replace function digests_due()
returns table (staff_id uuid, due_today int, overdue int, first_body text)
language sql stable security definer set search_path = public as $$
  with vn as (select (now() at time zone 'Asia/Ho_Chi_Minh') as t)
  select e.assignee_id,
    (count(*) filter (where e.due_date = vn.t::date))::int,
    (count(*) filter (where e.due_date < vn.t::date))::int,
    (array_agg(e.body order by e.urgent desc, e.due_date, e.created_at))[1]
  from project_entries e
  join projects p on p.id = e.project_id and p.status = 'active'
  cross join vn
  where extract(hour from vn.t) between 7 and 19
    and e.kind <> 'note' and e.status in ('open','waiting_client')
    and e.assignee_id is not null and e.due_date <= vn.t::date
    and _staff_can_access(e.assignee_id, e.project_id)
    and exists (select 1 from push_subscriptions ps where ps.staff_id = e.assignee_id)
    and not exists (select 1 from task_digests d where d.staff_id = e.assignee_id and d.day = vn.t::date)
  group by e.assignee_id;
$$;

create or replace function mark_digests_sent(p_staff_ids uuid[])
returns void
language sql security definer set search_path = public as $$
  insert into task_digests(staff_id, day)
  select unnest(p_staff_ids), (now() at time zone 'Asia/Ho_Chi_Minh')::date on conflict do nothing;
$$;

-- Bản hiện có + hai điều kiện cuối
create or replace function notify_due()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from progress_reports pr
    where pr.status = 'pending' and pr.created_at > now() - interval '3 days'
      and not exists (select 1 from report_notifications rn where rn.report_id = pr.id)
  ) or exists (select 1 from alerts where notified_at is null)
  or exists (
    select 1 from item_messages m
    where m.author_kind = 'crew' and m.created_at > now() - interval '3 days'
      and not exists (select 1 from item_message_notifications n where n.message_id = m.id)
  )
  or exists (select 1 from tasks_to_notify())
  or exists (select 1 from digests_due());
$$;

alter table task_templates enable row level security;
alter table entry_notifications enable row level security;   -- không policy: chỉ hàm definer ghi
alter table task_digests enable row level security;
revoke all on task_templates, entry_notifications, task_digests from anon, authenticated;
grant select, insert, update on task_templates to authenticated;
drop policy if exists "task template read" on task_templates;
drop policy if exists "task template insert" on task_templates;
drop policy if exists "task template update" on task_templates;
create policy "task template read" on task_templates for select to authenticated using (true);
create policy "task template insert" on task_templates for insert to authenticated with check (is_manager());
create policy "task template update" on task_templates for update to authenticated using (is_manager()) with check (is_manager());

revoke execute on function _seed_phase_tasks(uuid, text), _on_project_phase_tasks(), add_phase_tasks(uuid),
  tasks_to_notify(interval), mark_tasks_notified(uuid[], uuid[]), digests_due(), mark_digests_sent(uuid[]),
  notify_due() from public, anon, authenticated;
grant execute on function add_phase_tasks(uuid) to authenticated;
grant execute on function tasks_to_notify(interval), mark_tasks_notified(uuid[], uuid[]), digests_due(),
  mark_digests_sent(uuid[]), notify_due() to service_role;

insert into task_templates (id, phase, seq, title, due_after_days) values
  ('00000000-0000-0000-0000-000000000401', 'survey', 10, 'Hẹn khách ngày đo hiện trạng', 1),
  ('00000000-0000-0000-0000-000000000402', 'survey', 20, 'Lấy brief khách', 3),
  ('00000000-0000-0000-0000-000000000403', 'survey', 30, 'Đo hiện trạng, điền đủ khảo sát', 4),
  ('00000000-0000-0000-0000-000000000411', 'design', 10, 'Concept + ảnh tham khảo', 3),
  ('00000000-0000-0000-0000-000000000412', 'design', 20, 'Mặt bằng bố trí 2D', 6),
  ('00000000-0000-0000-0000-000000000413', 'design', 30, 'Khách chốt mặt bằng', 8),
  ('00000000-0000-0000-0000-000000000414', 'design', 40, 'Phối cảnh 3D', 15),
  ('00000000-0000-0000-0000-000000000415', 'design', 50, 'Khách chốt 3D', 18),
  ('00000000-0000-0000-0000-000000000416', 'design', 60, 'Hồ sơ kỹ thuật thi công', 25),
  ('00000000-0000-0000-0000-000000000417', 'design', 70, 'Bóc khối lượng, báo giá', 28)
on conflict (id) do nothing;
```

Số ngày là **ước lượng ban đầu của Claude**, quản lý chỉnh theo thực tế công ty.

#### E2. Edge Functions

`send-alerts`:
- `Note` thêm `only?: string` (id nhân viên). Có `only` thì chỉ gửi cho người đó, **vẫn** qua `canSee()`; riêng tin nhắc buổi sáng không gắn công trình nên bỏ qua `canSee()` (SQL đã lọc quyền).
- Giao việc: tiêu đề `📌 <công trình>`, nội dung `<người giao> giao: <nội dung ≤ 120 ký tự> · hạn 15/1`; mục từ khách: `Khách: …`. `tag: 'task-' + entry_id`, `url: './index.html#dashboard'`.
- Nhắc sáng: `🗓 Hôm nay có 3 việc, 1 việc trễ`, nội dung là việc đầu tiên. `tag: 'digest'`.
- Đánh dấu bằng `mark_tasks_notified` / `mark_digests_sent` sau khi gửi, giống ba loại đang có. Hàm mới lỗi (chưa chạy 017) thì ghi log và **vẫn gửi ba loại cũ**.

`get-photo-url`: với `kind='client'`, từ chối (`null`) mọi đường dẫn có thư mục thứ hai là `book` hoặc `survey`. Lớp phòng thủ thứ hai: khách vốn không nhận được đường dẫn nào của Sổ.

#### E3. Giao diện

- Sổ: công trình chưa có việc mẫu của giai đoạn hiện tại → nút "＋ Thêm việc mẫu (7)" gọi `add_phase_tasks`.
- Quản lý: nút "⚙ Việc mẫu" trong Sổ mở hộp sửa (tên, giai đoạn, số ngày, đang dùng) — làm theo hộp "Sửa mẫu khảo sát" của `survey.js`. Ghi rõ "Chỉ áp dụng cho công trình vào giai đoạn sau này".
- Hộp hỏi khi chuyển giai đoạn thêm: "Sẽ tạo sẵn N việc mẫu trong Sổ."

---

## Không làm

- Khách tự gửi yêu cầu hoặc duyệt phát sinh qua link; hợp đồng, thanh toán, công nợ.
- Lấy tin tự động từ Zalo; chép dữ liệu từ Notion sang; AI tóm tắt.
- Bình luận trong từng việc, việc con, kéo-thả Kanban, lịch tháng, việc lặp lại.
- Gộp vướng mắc của thợ (`issues`) hay trò chuyện đầu việc vào Sổ.
- Hàng đợi offline đầy đủ cho nhân viên (chỉ giữ chữ nháp + chống trùng).
- Thêm thư viện, đổi màu, thêm tab menu dưới.

## Checklist nghiệm thu

PR nào tick phần của PR đó. Mỗi PR: `supabase/tests/run.sh` + `tests/ui/smoke.mjs` qua, migration chạy 2 lần không lỗi, chép khớp `schema.sql`, `sw.js` tăng 1, tài liệu cập nhật, mô tả PR ghi "chạy migration trước khi merge".

**PR 1**
- [ ] SQL: tạo đội / hạng mục ngành `moc` được, ngành lạ bị chặn; dữ liệu `da`/`dien`/`khac` cũ còn nguyên.
- [ ] `grep` không còn chỗ nào viết cứng danh sách ngành ngoài `TRADES` và SQL.

**PR 2**
- [ ] SQL: KTS không phụ trách không đọc / ghi / sửa được mục nào, kể cả lịch sử; anon bị chặn cả hai bảng.
- [ ] SQL: nhân viên không giả được `created_by`, `author_kind`, `assigned_by`, `done_at`; không xoá được mục; không ghi được `project_entry_log`.
- [ ] SQL: giao cho người ngoài công trình → `assignee_not_member`; ảnh của công trình khác → `photo_not_in_scope`; yêu cầu → ghi chú → `entry_kind_locked`; gửi trùng `client_ref` không ra 2 dòng.
- [ ] UI: gõ dở → chuyển tab → quay lại, chữ còn; realtime về lúc đang gõ, chữ còn; lưu lỗi rồi "Thử lại" ra đúng 1 mục.
- [ ] UI: việc trễ hiện "trễ N ngày" và lên đầu; ✓ rồi Hoàn tác đúng; nội dung có `"` `'` `<` hiện nguyên.
- [ ] Không cuộn ngang ở 375px, cỡ chữ Lớn, cả sáng và tối.

**PR 3**
- [ ] SQL: chỉ bản nháp sửa được; mỗi công trình tối đa 1 nháp; ô nội bộ không có trong `snapshot`; không `update` thẳng được `project_briefs`.
- [ ] SQL: hai lần `brief_save_field` vào hai ô khác nhau giữ cả hai.
- [ ] UI: sửa hồ sơ công trình lưu đúng; SĐT sai bị báo.

**PR 4**
- [ ] SQL: `client_brief` không trả nháp, `content`, ô nội bộ, tên nhân viên; token thu hồi / công trình đóng bị chặn như `client_view`.
- [ ] SQL: trả lời bản cũ → `brief_outdated`; trả lời lần hai → `brief_already_answered`; "Cần sửa" không ý kiến → `comment_required`.
- [ ] UI: khách chốt → nhân viên thấy trạng thái và việc mới. Trang khách ở giai đoạn thiết kế không hiện số tiến độ giả.
- [ ] Thử tay link khách trong **Zalo trên điện thoại thật**.

**PR 5**
- [ ] SQL: vào Lên phương án ra đủ việc mẫu; lùi rồi tiến lại không tạo trùng; công trình tạo thẳng Thi công không có việc mẫu.
- [ ] SQL: tự giao cho mình không báo; người khác giao báo đúng 1 lần; nhắc sáng tối đa 1 lần / ngày; người không đăng ký thông báo không làm `notify_due()` đúng mãi.
- [ ] Thử tay: giao việc trên máy A, máy B nhận thông báo; ba loại thông báo cũ vẫn chạy.

## Điểm review

1. Quyền: cấp theo cột, không `delete`, mọi policy dùng `can_access_project()`; hàm mới đều thu hồi tường minh khỏi `public, anon, authenticated`.
2. `client_brief` / `client_answer_brief`: không rò nháp, ô nội bộ, tên nhân viên; `client_view` không bị sửa.
3. `_project_entries_stamp` phải giữ `security invoker` — đổi sang definer là `current_user` luôn khác `authenticated`, nhân viên giả được người tạo.
4. Chữ đang gõ: ba đường mất chữ (realtime, chuyển tab, lưu lỗi) đều có test.
5. Dữ liệu người dùng vào `innerHTML` và **thuộc tính HTML** qua `escapeHtml()`.
6. Ngày dùng giờ Việt Nam ở cả JS và SQL.
7. `notify_due()` không được đúng mãi.

## Đã chạy thử

2026-12-24, Claude, Postgres 16 cục bộ (giả lập quyền mặc định Supabase), nền `schema.sql` + bản vá 012 + migration 011 của PR #37:

- 5 migration trên chạy 2 lượt liền không lỗi.
- 85 ca kiểm quyền và luồng nghiệp vụ đều đúng (gồm hầu hết mục "SQL" trong checklist, cộng trường hợp đã có cột `active` của PR #30).
- `rls_test.sql` hiện có cho kết quả giống hệt trước và sau 5 migration.
- Hàm anon gọi được: 7 hàm cũ + `client_brief`, `client_answer_brief`.

**Chưa thử:** Supabase thật, Edge Function, giao diện, bản chép vào `schema.sql`. Người code vẫn phải viết ca test vào `rls_test.sql` theo checklist.

## Câu hỏi mở

_(Người code ghi ở đây.)_

## Nhật ký review

_(Claude ghi kết quả từng lượt review.)_
