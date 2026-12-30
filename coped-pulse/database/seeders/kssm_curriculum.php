<?php

use Database\Seeders\CourseSeeder;

// KSSM pilot curriculum for CourseSeeder: chapter titles follow each textbook's table of contents.
// 'v' is a YouTube video ID; every ID was checked with YouTube oEmbed so it embeds in the player.

$pdfF1 = '/books/matematik-tingkatan-1.pdf';
$pdfF4 = '/books/matematik-tingkatan-4.pdf';
$pdfAm = '/books/matematik-tambahan-tingkatan-4.pdf';

return [
    [
        'title' => CourseSeeder::KSSM_F4_TITLE,
        'description' => 'Program Rintis Sekolah Menengah KSSM berdasarkan Buku Teks Rasmi KPM Matematik Tingkatan 4. Merangkumi kesemua 10 bab, dengan fokus ujian rintis pada Fungsi dan Persamaan Kuadratik (Bab 1).',
        'academic_year' => 'KSSM Menengah Atas · Tingkatan 4',
        'category_logo' => 'emerald',
        'cert_title' => 'Sijil Kemahiran Matematik KSSM · Tingkatan 4 (KPM)',
        'pdf' => $pdfF4,
        'bundle_title' => 'Buku Teks Rasmi KPM: Matematik Tingkatan 4 KSSM PDF',
        'chapters' => [
            ['title' => 'Bab 1: Fungsi dan Persamaan Kuadratik dalam Satu Pemboleh Ubah (Fokus Ujian Rintis)', 'sub' => 'Graf Fungsi Kuadratik f(x) = ax² + bx + c, Paksi Simetri & Pemfaktoran', 'v' => '0c8gQF8rGhA',
                'notes' => ['Bentuk am: f(x) = ax² + bx + c dengan a ≠ 0.', 'Jika a > 0 graf berbentuk senyum (minimum); jika a < 0 graf berbentuk masam (maksimum).', 'Paksi simetri: x = -b / 2a. Pintasan-y ialah c.'],
                'quiz' => [
                    ['Jika nilai a < 0 dalam f(x) = ax² + bx + c, apakah bentuk graf fungsi kuadratik tersebut?', ['Bentuk senyum (titik minimum)', 'Bentuk masam (titik maksimum)', 'Garis lurus mengufuk', 'Garis lurus mencancang'], 'b'],
                    ['Punca bagi (x - 1)(x - 4) = 0 ialah?', ['x = 1 atau x = 4', 'x = -1 atau x = -4', 'x = 1 atau x = -4', 'x = 4 sahaja'], 'a'],
                ]],
            ['title' => 'Bab 2: Asas Nombor', 'sub' => 'Pertukaran & Operasi Nombor Asas Dua, Lapan dan Sepuluh', 'v' => 'wlchoeewxXU',
                'notes' => ['Asas 2 menggunakan digit 0 dan 1 dengan nilai tempat 16, 8, 4, 2, 1.', 'Contoh: 1101₂ = 8 + 4 + 0 + 1 = 13₁₀.'],
                'quiz' => [['Tukarkan 101₂ kepada nombor dalam asas sepuluh.', ['3₁₀', '4₁₀', '5₁₀', '6₁₀'], 'c']]],
            ['title' => 'Bab 3: Penaakulan Logik', 'sub' => 'Pernyataan, Implikasi, Akas, Songsangan, Kontrapositif & Hujah', 'v' => 'R4-txrUMAiA',
                'notes' => ['Pernyataan ialah ayat yang sama ada benar atau palsu.', '"p dan q" hanya benar jika kedua-dua p dan q benar.'],
                'quiz' => [['Nilai kebenaran bagi pernyataan "8 ialah nombor genap DAN 7 ialah nombor genap" ialah?', ['Benar', 'Palsu', 'Sama ada benar atau palsu', 'Bukan pernyataan'], 'b']]],
            ['title' => 'Bab 4: Operasi Set', 'sub' => 'Persilangan, Kesatuan & Pelengkap Set', 'v' => 'g9F19XV35vQ',
                'notes' => ['A ∩ B ialah unsur yang ada dalam A dan B.', 'A ∪ B ialah unsur yang ada dalam A atau B.'],
                'quiz' => [['Jika A = {1, 2, 3} dan B = {3, 4}, cari A ∪ B.', ['{3}', '{1, 2, 3, 4}', '{1, 2, 4}', '{1, 2, 3, 3, 4}'], 'b']]],
            ['title' => 'Bab 5: Rangkaian dalam Teori Graf', 'sub' => 'Graf Mudah, Darjah Bucu, Subgraf, Pokok & Rangkaian', 'v' => 'RlyTlRqYvPs',
                'notes' => ['Graf terdiri daripada bucu dan sisi.', 'Darjah bucu ialah bilangan sisi yang bercantum pada bucu itu.'],
                'quiz' => [['Dalam graf mudah, darjah sesuatu bucu ialah?', ['Bilangan sisi bercantum pada bucu itu', 'Bilangan bucu dalam graf', 'Bilangan sisi dalam graf', 'Panjang sisi'], 'a']]],
            ['title' => 'Bab 6: Ketaksamaan Linear dalam Dua Pemboleh Ubah', 'sub' => 'Rantau Memuaskan Sistem Ketaksamaan Linear', 'v' => 'dauW5fDce9w',
                'notes' => ['Ketaksamaan ketat (> atau <) dilukis dengan garis putus-putus.', 'Ketaksamaan ≥ atau ≤ dilukis dengan garis padu.'],
                'quiz' => [['Garis sempadan bagi y > 2x + 1 dilukis sebagai?', ['Garis putus-putus', 'Garis padu', 'Lengkung', 'Titik sahaja'], 'a']]],
            ['title' => 'Bab 7: Graf Gerakan', 'sub' => 'Graf Jarak-Masa & Graf Laju-Masa', 'v' => 'Q9caNQZS0UY',
                'notes' => ['Pada graf jarak-masa, kecerunan ialah laju.', 'Pada graf laju-masa, kecerunan ialah pecutan dan luas di bawah graf ialah jarak.'],
                'quiz' => [['Pada graf laju-masa, kecerunan graf mewakili?', ['Jarak', 'Pecutan', 'Masa', 'Sesaran'], 'b']]],
            ['title' => 'Bab 8: Sukatan Serakan Data Tak Terkumpul', 'sub' => 'Julat, Julat Antara Kuartil, Varians & Sisihan Piawai', 'v' => 'OLFGspykjh4',
                'notes' => ['Julat = nilai terbesar - nilai terkecil.', 'Sisihan piawai ialah punca kuasa dua bagi varians.'],
                'quiz' => [['Cari julat bagi data 3, 7, 9, 12, 15.', ['9', '12', '15', '3'], 'b']]],
            ['title' => 'Bab 9: Kebarangkalian Peristiwa Bergabung', 'sub' => 'Peristiwa Bersandar, Tak Bersandar & Saling Eksklusif', 'v' => 'yyya2B4ih2Q',
                'notes' => ['Peristiwa tak bersandar: P(A dan B) = P(A) × P(B).', 'Peristiwa saling eksklusif: P(A atau B) = P(A) + P(B).'],
                'quiz' => [['Syiling dilambung dua kali. Cari kebarangkalian mendapat dua Kepala.', ['1/2', '1/4', '1/3', '1'], 'b']]],
            ['title' => 'Bab 10: Matematik Pengguna: Pengurusan Kewangan', 'sub' => 'Proses Pengurusan Kewangan, Aliran Tunai & Matlamat SMART', 'v' => 'PZXKMnRQbqA',
                'notes' => ['Aset ialah sesuatu yang bernilai dan dimiliki; liabiliti ialah hutang.', 'Matlamat kewangan yang baik ialah SMART: khusus, boleh diukur, boleh dicapai, realistik, berjangka masa.'],
                'quiz' => [['Antara berikut, yang manakah merupakan aset?', ['Hutang kad kredit', 'Simpanan tetap bank', 'Bil elektrik', 'Pinjaman kereta'], 'b']]],
        ],
        'final' => [
            ['Antara berikut, yang manakah merupakan ungkapan kuadratik dalam satu pemboleh ubah?', ['2x + 5', 'x³ - 4x', '3x² - 5x + 2', '4x² + 3y'], 'c'],
            ['Nyatakan persamaan paksi simetri bagi graf fungsi kuadratik f(x) = x² - 6x + 8.', ['x = -3', 'x = 6', 'x = 8', 'x = 3'], 'd'],
            ['Selesaikan persamaan kuadratik x² - 5x + 6 = 0 melalui kaedah pemfaktoran.', ['x = 1 atau x = 6', 'x = 2 atau x = 3', 'x = -2 atau x = -3', 'x = -1 atau x = -6'], 'b'],
            ['Apakah pintasan-y bagi fungsi kuadratik f(x) = -2x² + 4x - 7?', ['-2', '4', '7', '-7'], 'd'],
            ['Tukarkan nombor asas dua 1101₂ kepada nombor dalam asas sepuluh.', ['9₁₀', '11₁₀', '13₁₀', '15₁₀'], 'c'],
        ],
    ],
];
