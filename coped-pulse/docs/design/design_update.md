# CoPED PULSE — Pathways & Enrollment Flow Guide

> **Scope:** `Laluan Kerjaya` (Pathways), `Pathway Detail`, `Sahkan Pendaftaran` (Enrollment Modal), `Pendaftaran Berjaya` (Enrollment Success), and `Course Action Modals` (Menu / Rate / Unenroll).  
> **Target Viewport:** Mobile (`390×844`, `max-w-md`)  
> **UI Language:** Bahasa Melayu

---

## 1. End-to-End User Flow

```text
Pathways (Tab)
  └─▶ Pathway Detail (Stack)
        └─▶ Course Detail
              └─▶ Enrollment Confirmation Modal (Bottom Sheet)
                    └─▶ Enrollment Success (Full Screen)
                          ├─▶ Mula Belajar Sekarang (Lesson Player)
                          └─▶ Lihat Kursus Saya (My Courses Tab)
                                └─▶ Course Action Modals (Menu / Rate / Unenroll)
```

---

## 2. Screen & Modal Specifications

### 1. Pathways (`Laluan Kerjaya`)
- **Shell:** Shared 5-tab app shell (`Pathways` active).
- **Filter Chips:** `Semua`, `Teknologi & AI`, `Perniagaan`, `Sekolah`.
- **Featured Card (`Cadangan Utama`):**
  - Soft surface card (`bg-surface-container-low/60 rounded-2xl p-5`) with `Cadangan Utama` pill, title `Jurutera Prompt & AI Organisasi`, metadata (`3 Kursus · 24 Jam · Sijil UUM`), and full-width CTA `Mulakan Laluan`.
- **Interest List (`Pilih Minat Anda`):** Subject-colored cards linking to `Pathway Detail`:
  - `Teknologi` (Cobalt Blue `bg-blue-50/55 border-blue-200/80`): `Penganalisis Data & Automasi` (`2 Kursus · 14 Jam`)
  - `Keselamatan` (Teal `bg-teal-50/60 border-teal-200/80`): `Keselamatan Siber Maritim` (`4 Kursus · 30 Jam`)
  - `Pengurusan` (Warm Amber `bg-amber-50/60 border-amber-200/80`): `Pengurusan Projek Teras (CAPM)` (`3 Kursus · 20 Jam`)
  - `Matematik KSSM` (Emerald `bg-emerald-50/60 border-emerald-200/80`): `Kecemerlangan Matematik SPM` (`3 Kursus · 18 Jam`)

### 2. Pathway Detail (`Laluan Kerjaya`)
- **Top Bar:** Contextual `arrow_back`, title `Laluan Kerjaya`, and pill button `Tukar matlamat`.
- **Active Role Hero Card:** Primary Cobalt Blue card (`bg-primary-container text-on-primary rounded-2xl p-5`) showing `Laluan Kerjaya Aktif`, role title (`AI & Data Specialist`), summary, and progress bar (`1 / 3 kursus selesai`).
- **Recommended First Course (`Kursus Disyorkan`):** Elevated white card with `Langkah 1` badge, `Percuma` label, course metadata, and CTA `Mula Kursus`.
- **Next Courses (`Kursus Seterusnya`):** Compact list rows with category icon, title, modules/hours/price, and chevron.

### 3. Enrollment Confirmation Modal (`Sahkan Pendaftaran`)
- **Presentation:** Bottom sheet (`rounded-t-3xl fixed bottom-0 z-50`) over dimmed Course Detail (`bg-inverse-surface/45` scrim).
- **Content:**
  - Drag handle (`w-10 h-1 rounded-full bg-outline/30`).
  - Header: `Sahkan Pendaftaran` + course title + close button (`close`).
  - Summary card (`bg-surface-container-low/70 rounded-2xl p-4`): `Yuran Kursus` (`RM 120.00` or `Percuma`) + 3 benefit bullets with `check_circle` (`text-tertiary`).
- **Actions:**
  - Primary CTA: `Bayar & Daftar · RM 120` (with `lock` icon) or `Daftar Percuma`.
  - Secondary CTA: `Batal`.

### 4. Purchase & Payment (`Pembayaran Kursus`)
- **Presentation:** Full-screen Task Flow checkout on `#faf8ff` with contextual top bar (`arrow_back`, `Pembayaran Kursus`, and SSL `verified_user` badge).
- **Order Summary Card:**
  - Subject pill (`Sains Data` in teal) + course title (`Analitik Data & Power BI`) + instructor/duration metadata.
  - Price breakdown rows: `Yuran Kursus` (`RM 120.00`), `Sijil Digital UUM CoPED` (`Disertakan`), and bold `Jumlah Bayaran` (`RM 120.00`, `text-primary tabular-nums`).
- **Promo / Voucher Row:** Compact input (`Kod promo atau baucar UUM`) with `Guna` button.
- **Payment Method Selector (`Kaedah Pembayaran`):** Interactive radio cards:
  1. **FPX Perbankan Dalam Talian** (selected by default) with quick-pick bank chips (`Maybank2u`, `CIMB Clicks`, `Bank Islam`, `RHB Now`).
  2. **Kad Kredit / Debit** (`Visa · Mastercard`) revealing segmented card number, expiry (`BB / TT`), and `CVV` inputs when selected.
  3. **DuitNow QR / E-Dompet** (`Touch 'n Go eWallet · MAE`).
- **Sticky Bottom Footer:** SSL trust line (`Transaksi disulitkan SSL · Akses kursus serta-merta`) above primary CTA `Bayar Sekarang · RM 120.00` (with `lock` icon) -> transitions to **Enrollment Success**.

### 5. Enrollment Success (`Pendaftaran Berjaya!`)
- **Presentation:** Full-screen calm confirmation on `#faf8ff` with top-right `close` button.
- **Hero:** Emerald `check_circle` icon container (`w-16 h-16 rounded-2xl bg-emerald-50 border-emerald-200/80 text-tertiary`), headline `Pendaftaran Berjaya!`, and reassuring subcopy.
- **Receipt Summary Card:**
  - Subject pill (`Sains Data` in teal) + status pill (`Aktif` in emerald).
  - Course title & instructor metadata.
  - Compact receipt rows: `No. Rujukan` (`#CP-2026-8412` in `JetBrains Mono`), `Bayaran Selesai` (`RM 120.00`), `Sijil Digital` (`UUM CoPED Disertakan`).
- **Bottom Actions:**
  - Primary CTA: `Mula Belajar Sekarang` -> launches **Lesson Player**.
  - Secondary CTA: `Lihat Kursus Saya` -> switches to **My Courses** tab.

### 6. Course Action Modals (`Menu` / `Nilai Kursus` / `Batal Pendaftaran`)
Three lightweight modal states triggered from a course card's overflow menu in **My Courses**:
1. **Course Actions Menu (Bottom Sheet):**
   - `Nilai Kursus Ini` (`star`, opens Rate modal)
   - `Kongsi Kursus` (`share`)
   - `Batal Pendaftaran` (`logout`, `bg-error-container/40 text-error`, opens Unenroll confirmation)
2. **Rate Course Modal (`Nilai Kursus` - Bottom Sheet):**
   - Interactive 5-star selector (`text-amber-500` filled vs `text-outline-variant` unfilled).
   - Optional textarea (`Kongsi pengalaman pembelajaran anda (pilihan)...`).
   - Submit CTA: `Hantar Penilaian`.
3. **Unenroll Confirmation (`Batal Pendaftaran?` - Centered Dialog):**
   - `warning` icon in `bg-error-container/60 text-error`.
   - Reassuring copy: progress is preserved if the learner re-enrolls later.
   - Two-button grid: `Kekalkan` (neutral) | `Ya, Batal` (`bg-error text-on-primary`).

---

## 3. State & Interaction Model (TypeScript)

```ts
export type PaymentMethod = 'fpx' | 'card' | 'ewallet';

export type EnrollmentState =
  | { status: 'idle' }
  | { status: 'confirming'; courseId: string; priceMYR: number }
  | { status: 'checkout'; courseId: string; priceMYR: number; method: PaymentMethod; promoCode?: string }
  | { status: 'processing'; courseId: string; method: PaymentMethod }
  | { status: 'success'; courseId: string; referenceId: string; paidMYR: number };

export type CourseActionModalType = 'closed' | 'menu' | 'rate' | 'unenroll';

export interface CourseRatingPayload {
  courseId: string;
  stars: 1 | 2 | 3 | 4 | 5;
  comment?: string;
}
```
