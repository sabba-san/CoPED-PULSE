# BORANG KEPERLUAN SERVER DAN STORAN UNTUK PERLAKSANAAN APLIKASI

> **Nota:** Ruang bertanda `[SAHKAN: ...]` ialah anggaran yang perlu disemak dan disahkan oleh pemilik projek sebelum borang dihantar.

---

## A. Keperluan Aplikasi

| No. | Keperluan | Tindakan |
|---|---|---|
| 1 | **Nama aplikasi** | **CoPED PULSE** (*Platform for Ubiquitous Learning & Skills Enhancement*), Universiti Utara Malaysia (UUM) |
| 2 | **Skop aplikasi** | Sistem Pengurusan Pembelajaran (LMS) berasaskan web untuk program Pembangunan Profesional Berterusan (CPD) dan latihan bertauliah universiti. Merangkumi pengurusan kursus, modul, bahan pembelajaran, kuiz/penilaian, penjejakan kemajuan pelajar, mesej kursus dan sijil digital. Turut disediakan dalam bentuk aplikasi Android (WebView). |
| 3 | **Anggaran bilangan pengguna / Skop pengguna** | Anggaran **[SAHKAN: 500 - 2,000]** pengguna berdaftar, **[SAHKAN: 100 - 200]** pengguna serentak. <br>**Skop pengguna:** <br>• **Penyelaras (Coordinator)** - urus organisasi & tugaskan pengajar <br>• **Pengajar (Staff/Instructor)** - bina kursus, modul, kuiz, pantau pelajar <br>• **Pelajar (Learner)** - staf UUM, pelajar & peserta luar |
| 4 | **Kekerapan penggunaan** | Harian, 24 jam / 7 hari. Penggunaan puncak pada waktu pejabat (8:00 pagi - 5:00 petang) dan semasa tempoh sesi/intake kursus. |
| 5 | **Fungsi-fungsi utama aplikasi** | 1. Pendaftaran, log masuk & pengurusan profil (termasuk gambar profil) <br>2. Kawalan akses berasaskan peranan (Coordinator / Staff / Learner) <br>3. Pengurusan kursus (wizard 3 langkah, draf / terbit, percuma / berbayar) <br>4. Pengurusan modul & subtopik (muat naik video, PDF, DOC, PPT, transkrip) <br>5. Bank soalan kuiz modul & penilaian akhir kursus <br>6. Katalog kursus & pendaftaran (enrollment) <br>7. Ruang pembelajaran 3-zon (pemain video, navigasi kurikulum, kuiz) <br>8. Penjejakan kemajuan, sasaran harian, nota & maklum balas modul <br>9. Mesej / sembang kursus antara pengajar dan pelajar <br>10. Penarafan & ulasan kursus <br>11. Sijil digital boleh cetak dengan ID pengesahan (`COPED-{enrollment}-{course}`) <br>12. Papan pemuka pengajar (KPI, kadar penyiapan, senarai pelajar perlu perhatian) |
| 6 | **Senario aplikasi (Proses flow)** | Rujuk **Rajah 1** di bawah. |
| 7 | **Rekabentuk aplikasi (Logical & Software Architecture)** | Rujuk **Rajah 2** di bawah. |
| 8 | **Rekabentuk perlaksanaan (Implementation diagram)** | Rujuk **Rajah 3** di bawah. |
| 9 | **Platform yang dicadangkan** | **OS:** Linux (Ubuntu Server 24.04 LTS) <br>**Web server:** Nginx + PHP-FPM 8.3 / 8.4 <br>**Framework:** Laravel 13, Inertia.js 3, React 19, Tailwind CSS 4 (build: Vite 8, Node.js 22 - masa build sahaja) <br>**Pangkalan data:** PostgreSQL 17 <br>**Cache / Queue / Session:** Redis (pilihan; boleh guna pangkalan data) <br>**Spesifikasi VM dicadangkan:** [SAHKAN] 4 vCPU, 8 GB RAM, 100 GB storan (OS + aplikasi + DB), tambahan 200 GB storan untuk fail muat naik |
| 10 | **Keperluan Tambahan / Sekatan** | • Domain / subdomain UUM (cth. `pulse.uum.edu.my`) [SAHKAN] <br>• Sijil SSL (HTTPS wajib) <br>• Port 80/443 dibuka kepada umum (akses pelajar luar & aplikasi Android) <br>• Akses SSH untuk pembangun (melalui VPN UUM) <br>• Pelayan SMTP UUM untuk e-mel notifikasi <br>• Akses keluar (outbound) ke YouTube untuk video terbenam <br>• `upload_max_filesize` & `post_max_size` PHP sekurang-kurangnya 20 MB <br>• Cron job (Laravel scheduler) & proses queue worker (Supervisor) |
| 11 | **Keperluan Backup** | • Pangkalan data: backup penuh **harian**, simpan **30 hari** <br>• Fail muat naik (`storage/app/public`): backup inkremental **harian**, penuh **mingguan** <br>• Kod sumber: disimpan dalam repositori Git <br>• Snapshot VM **mingguan** sebelum kemas kini besar |

---

### Rajah 1 - Senario Aplikasi (Proses Flow)

**Keterangan:** Pengajar membina kursus (butiran, modul, bahan, kuiz) dan menerbitkannya. Pelajar melayari katalog, mendaftar kursus, belajar mengikut modul dan menjawab kuiz. Kemajuan direkod secara automatik. Setelah 100% modul siap dan penilaian akhir lulus, sijil digital dijana.

```mermaid
flowchart TD
    A[Pengguna log masuk] --> B{Peranan?}
    B -->|Pengajar| C[Cipta kursus - draf]
    C --> D[Tambah modul & muat naik bahan]
    D --> E[Bina kuiz modul & penilaian akhir]
    E --> F[Terbit kursus - Live]
    F --> G[Pantau kemajuan pelajar & balas mesej]

    B -->|Pelajar| H[Layari katalog kursus]
    H --> I[Daftar kursus]
    I --> J[Belajar modul: video / dokumen]
    J --> K[Jawab kuiz modul]
    K --> L{Semua modul siap?}
    L -->|Belum| J
    L -->|Ya| M[Jawab penilaian akhir]
    M --> N{Lulus?}
    N -->|Tidak| M
    N -->|Ya| O[Jana sijil digital]

    B -->|Penyelaras| P[Urus organisasi & tugaskan pengajar]
```

### Rajah 2 - Rekabentuk Aplikasi (Logical & Software Architecture)

**Keterangan:** Aplikasi monolitik Laravel dengan antara muka SPA (React melalui Inertia.js). Pelayar web dan aplikasi Android (WebView) berhubung dengan pelayan melalui HTTPS. Permintaan melalui lapisan pengesahan (session auth) dan kawalan peranan, kemudian controller memproses logik dan menyimpan data melalui Eloquent ORM ke PostgreSQL. Fail muat naik disimpan dalam storan tempatan pelayan.

```mermaid
flowchart TD
    subgraph Klien
        W[Pelayar Web - React 19 + Inertia]
        AND[Aplikasi Android - WebView]
    end

    subgraph Lapisan_Aplikasi["Pelayan Aplikasi - Laravel 13"]
        R[Routing - web.php]
        AU[Session Auth + RoleMiddleware]
        CT[Controllers: Staff, Learner, Chat, Profile]
        PO[Policies & Validasi Request]
        ORM[Eloquent ORM: User, Course, Module, Lesson, Enrollment, Assessment, ...]
        Q[Queue Worker & Scheduler]
    end

    subgraph Lapisan_Data
        DB[(PostgreSQL 17)]
        FS[(Storan Fail - storage/app/public)]
        RD[(Redis - cache / session / queue)]
    end

    W -->|HTTPS| R
    AND -->|HTTPS| R
    R --> AU --> CT
    CT --> PO
    CT --> ORM --> DB
    CT --> FS
    CT --> RD
    Q --> DB
```

### Rajah 3 - Rekabentuk Perlaksanaan (Implementation Diagram)

**Keterangan:** Satu VM aplikasi di Pusat Data UUM menempatkan Nginx, PHP-FPM, queue worker dan storan fail. Pangkalan data PostgreSQL boleh ditempatkan pada VM yang sama atau VM berasingan (disyorkan). Akses pengguna melalui firewall UUM pada port 443.

```mermaid
flowchart LR
    U[Pengguna: Web & Android] -->|HTTPS 443| FW[Firewall UUM]
    FW --> VM1

    subgraph VM1["VM Aplikasi - Ubuntu 24.04"]
        NG[Nginx + SSL]
        PHP[PHP-FPM 8.3 - Laravel]
        SUP[Supervisor: queue worker]
        CRON[Cron: Laravel scheduler]
        ST[(Storan fail muat naik)]
        RDS[(Redis)]
        NG --> PHP
        PHP --> ST
        PHP --> RDS
    end

    subgraph VM2["VM Pangkalan Data"]
        PG[(PostgreSQL 17)]
    end

    PHP -->|5432 - rangkaian dalaman| PG
    PHP -->|SMTP| MAIL[Pelayan E-mel UUM]
    VM1 -.->|Backup harian| BK[(Storan Backup Pusat Data)]
    VM2 -.->|Backup harian| BK
```

---

## B. Dokumen / Pengurusan Fail

| No. | Perkara | Tindakan |
|---|---|---|
| 1 | **Jenis-jenis dokumen yang digunakan** | • Video: `MP4, MOV, WEBM, M4V` <br>• Dokumen: `PDF, DOC, DOCX, PPT, PPTX` <br>• Imej (gambar profil): `JPG, JPEG, PNG, WEBP` <br>• Sijil digital dijana secara dinamik (HTML boleh cetak), tidak disimpan sebagai fail |
| 2 | **Skop penggunaan di dalam sistem** | • Bahan pembelajaran modul & subtopik dimuat naik oleh pengajar, dilihat / dimuat turun oleh pelajar yang berdaftar <br>• Gambar profil pengguna <br>• Video luaran (YouTube) dipaut sahaja, tidak disimpan di pelayan |
| 3 | **Kekerapan penggunaan** | • Muat naik: mingguan, semasa pengajar membina / mengemas kini kursus <br>• Capaian / muat turun: harian oleh pelajar |
| 4 | **Anggaran saiz bagi 1 dokumen** | • Video & dokumen kursus: **maksimum 15 MB** setiap fail (had validasi sistem), purata [SAHKAN: 2 - 10 MB] <br>• Gambar profil: **maksimum 2 MB** <br>• Anggaran keseluruhan: [SAHKAN: 50 kursus × 10 modul × 3 fail × 8 MB ≈ 12 GB] tahun pertama, pertumbuhan ±10 GB setahun |
| 5 | **Jangka hayat fail (Retention Period)** | • Bahan kursus: disimpan selagi kursus aktif + [SAHKAN: 5 tahun] selepas diarkibkan <br>• Rekod pendaftaran, kemajuan & sijil: [SAHKAN: 7 tahun] (rujukan pengesahan sijil) <br>• Gambar profil: dipadam apabila diganti atau akaun dipadam |
| 6 | **Kuota per user** | • Pelajar: tiada muat naik selain gambar profil (2 MB) <br>• Pengajar: [SAHKAN: 2 GB] setiap pengajar / tiada kuota khusus, dikawal oleh had 15 MB setiap fail |

*\*Sila gunakan lampiran jika ruang tidak mencukupi*

---

| | Nama dan Tandatangan | Tarikh |
|---|---|---|
| **Disediakan Oleh** | | |
| **Disahkan Oleh** | | |

**Untuk Kegunaan Unit Pusat Data:**

&nbsp;

&nbsp;
