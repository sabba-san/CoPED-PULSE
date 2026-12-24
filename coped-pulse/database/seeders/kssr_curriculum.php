<?php

// KSSR primary curriculum (Tahun 1-3) for CourseSeeder and the Android export (android/web/scripts/export-courses.php).
// Unit order follows each textbook's table of contents. Notes, examples and questions are our own, not the textbook's.
//
// Chapter shape:
//   id       number of the bundled Android module (m-<id>); never reuse or renumber
//   lessons  [title, notes[], example[] (question first, then steps)]
//   quiz     [question, options[4], correct key, hint]
//   modes    website activities that fit the chapter ([] hides the activity step)

$t1j1 = '/books/BUKU TEKS MATEMATIK TAHUN 1 JILID 1.pdf';
$t1j2 = '/books/matematik-tahun-1-jilid-2.pdf';
$t2j1 = '/books/matematik-tahun-2-jilid-1.pdf';
$t2j2 = '/books/Buku Teks Matematik Tahun 2 Jilid 2.pdf';
$t3j1 = '/books/matematik-tahun-3-jilid-1.pdf';
$t3j2 = '/books/Buku Teks Matematik Tahun 3 Jilid 2.pdf';

return [
    [
        'title' => 'Matematik Tahun 1 KSSR: Nombor, Tambah & Tolak, Wang, Masa dan Bentuk',
        'old_title' => 'Matematik Tahun 1 KSSR (Jilid 1): Nombor Hingga 100, Tambah & Tolak',
        'description' => 'Kursus Matematik Tahun 1 mengikut susunan topik buku teks KSSR Jilid 1 dan 2: nombor hingga 100, tambah dan tolak, pecahan, wang, masa, ukuran, bentuk dan data. Nota ringkas, contoh harian dan kuiz untuk setiap unit.',
        'academic_year' => 'KSSR Rendah · Tahun 1',
        'category_logo' => 'amber',
        'cert_title' => 'Sijil Kemahiran Matematik KSSR · Tahun 1 (KPM)',
        'pdf' => $t1j1,
        'bundle_title' => 'Buku Teks Rasmi KPM: Matematik Tahun 1 KSSR (Jilid 1) PDF',
        'app' => ['id' => 'web-19'],
        'chapters' => [
            ['id' => 26, 'title' => 'Unit 1 - Nombor Hingga 100 (Banyak & Sedikit, Nilai Tempat & Bundar)', 'sub' => 'Banding dan bilang benda, kenal puluh dan sa, serta bundar kepada puluh terdekat.', 'v' => 'H4UEKMkUw4g',
                'lessons' => [
                    ['Banding dan Bilang', ['Padankan benda satu dengan satu. Kumpulan yang ada baki ialah kumpulan yang **lebih banyak**.', 'Jika tiada baki, dua kumpulan itu **sama banyak**.', 'Benda yang banyak lebih mudah dibilang dalam kumpulan **sepuluh**: 10, 20, 30.'],
                        ['Kakak ada 9 pasu dan 7 anak pokok cili. Yang manakah lebih banyak?', 'Tanam satu anak pokok dalam satu pasu.', '7 pasu sudah ada pokok. 2 pasu masih kosong.', 'Jadi, **pasu lebih banyak**.']],
                    ['Puluh dan Sa', ['Digit di kiri duduk di tempat **puluh**. Digit di kanan duduk di tempat **sa**.', 'Tempat digit memberitahu nilainya. Dalam 77, digit 7 di kiri bernilai 70. Digit 7 di kanan bernilai 7.'],
                        ['Kavitha naik bas nombor 83. Apakah nilai setiap digit?', 'Digit 8 di tempat puluh bernilai **80**.', 'Digit 3 di tempat sa bernilai **3**.', 'Semak: 80 + 3 = 83.']],
                    ['Bundar kepada Puluh Terdekat', ['Cari nombor puluh yang **paling dekat**.', 'Digit sa 1 hingga 4: undur ke puluh sebelum.', 'Digit sa 5 hingga 9: maju ke puluh selepas.'],
                        ['Atuk ada 72 biji kelapa. Bundarkan 72.', '72 berada antara 70 dan 80.', '72 ke 70 ada 2 langkah. 72 ke 80 ada 8 langkah.', 'Jadi, 72 menjadi **70**.']],
                ],
                'quiz' => [
                    ['Berapakah nilai digit 4 dalam nombor 46?', ['4', '40', '6', '46'], 'b', 'Digit 4 duduk di tempat puluh.'],
                    ['Mei Ling ada 5 pinggan dan 8 cawan. Yang manakah lebih banyak?', ['Pinggan', 'Sama banyak', 'Cawan', 'Tidak boleh dibanding'], 'c', 'Padankan satu pinggan dengan satu cawan.'],
                    ['Bundarkan 38 kepada puluh yang terdekat.', ['30', '35', '38', '40'], 'd', 'Lihat digit sa. Adakah 8 dekat dengan 0 atau 10?'],
                ]],
            ['id' => 27, 'title' => 'Unit 2 - Operasi Tambah Dalam Lingkungan 100 (Bentuk Lazim)', 'sub' => 'Gabungkan dua kumpulan, tambah sa dan puluh, serta kumpul semula 10 sa.', 'v' => 'yxKmMhG8wbY',
                'lessons' => [
                    ['Maksud Tambah', ['**Tambah** ialah menggabungkan dua kumpulan.', 'Simbol tambah ialah **+**. Simbol sama dengan ialah **=**.', 'Tukar susunan nombor, jumlahnya tetap sama: 4 + 2 = 2 + 4.'],
                        ['Ada 6 ekor itik di kolam. 3 ekor lagi datang. Berapakah jumlah itik?', 'Mula dengan 6. Bilang tiga lagi: 7, 8, 9.', '6 + 3 = **9** ekor itik.']],
                    ['Tambah Tanpa Mengumpul Semula', ['Tulis sa di bawah sa. Tulis puluh di bawah puluh.', 'Tambah **sa dahulu**, kemudian puluh.'],
                        ['41 + 26 = ?', 'Sa: 1 + 6 = 7.', 'Puluh: 4 + 2 = 6.', 'Jawapan: **67**.']],
                    ['Tambah dengan Mengumpul Semula', ['Jika jumlah sa ialah 10 atau lebih, tukar **10 sa kepada 1 puluh**.', 'Jangan lupa tambah 1 puluh itu di tempat puluh.'],
                        ['37 + 25 = ?', 'Sa: 7 + 5 = 12. Tulis 2 dan kumpul 1 puluh.', 'Puluh: 1 + 3 + 2 = 6.', 'Jawapan: **62**.']],
                ],
                'quiz' => [
                    ['53 + 14 = ?', ['57', '67', '66', '77'], 'b', 'Tambah sa dahulu: 3 + 4.'],
                    ['48 + 36 = ?', ['74', '714', '84', '82'], 'c', '8 sa + 6 sa ialah 14 sa. Tukar 10 sa kepada 1 puluh.'],
                    ['Hafiz ada 19 setem. Abang beri 8 setem lagi. Berapakah jumlah setem Hafiz?', ['27', '11', '26', '17'], 'a', 'Dia dapat setem lagi. Jadi, tambah.'],
                ]],
            ['id' => 28, 'title' => 'Unit 2 - Operasi Tolak & Penyelesaian Masalah Harian', 'sub' => 'Cari baki dan beza, tolak dengan menukar puluh, dan selesaikan cerita matematik.', 'v' => '6BOfd3hL4GE',
                'lessons' => [
                    ['Baki dan Beza', ['**Baki** ialah benda yang tinggal selepas sebahagian diambil.', '**Beza** ialah berapa banyak lebih atau kurang antara dua kumpulan.', 'Kedua-duanya dicari dengan **tolak**.'],
                        ['Ada 8 biji rambutan. Adik makan 3 biji. Berapakah baki?', 'Mula dengan 8. Undur tiga: 7, 6, 5.', '8 - 3 = **5** biji.']],
                    ['Tolak Tanpa Mengumpul Semula', ['Tulis nombor besar di atas.', 'Tolak **sa dahulu**, kemudian puluh.'],
                        ['79 - 35 = ?', 'Sa: 9 - 5 = 4.', 'Puluh: 7 - 3 = 4.', 'Jawapan: **44**.']],
                    ['Tolak dengan Mengumpul Semula', ['Jika sa di atas tidak cukup, tukar **1 puluh kepada 10 sa**.', 'Puluh di atas berkurang satu.'],
                        ['64 - 28 = ?', '4 sa tidak cukup untuk ditolak 8 sa.', 'Tukar 1 puluh. Sekarang ada 5 puluh dan 14 sa.', 'Sa: 14 - 8 = 6. Puluh: 5 - 2 = 3.', 'Jawapan: **36**.']],
                ],
                'quiz' => [
                    ['86 - 42 = ?', ['44', '48', '34', '128'], 'a', 'Tolak sa daripada sa, puluh daripada puluh.'],
                    ['71 - 46 = ?', ['35', '25', '27', '117'], 'b', 'Tukar 1 puluh supaya ada 11 sa.'],
                    ['Umur ibu 35 tahun. Umur Sofia 7 tahun. Berapakah beza umur mereka?', ['42 tahun', '32 tahun', '38 tahun', '28 tahun'], 'd', 'Beza dicari dengan tolak.'],
                ]],
            ['id' => 68, 'title' => 'Unit 3 - Pecahan (Satu Perdua & Satu Perempat)', 'sub' => 'Kenal bahagian yang sama besar: satu perdua, satu perempat, dua perempat dan tiga perempat.', 'v' => 'MVvZkRSZe4o', 'pdf' => $t1j2, 'modes' => ['fraction-grid'],
                'lessons' => [
                    ['Satu Perdua', ['Potong satu benda kepada **2 bahagian yang sama besar**.', 'Setiap bahagian ialah **satu perdua** atau setengah. Tulis 1/2.', 'Jika bahagian tidak sama besar, itu bukan satu perdua.'],
                        ['Ibu potong sekeping roti canai kepada 2 bahagian sama besar. Along makan 1 bahagian.', 'Semua bahagian: 2. Dimakan: 1.', 'Along makan **1/2** roti canai.']],
                    ['Satu Perempat, Dua Perempat, Tiga Perempat', ['Potong satu benda kepada **4 bahagian yang sama besar**. Satu bahagian ialah **1/4**.', '2 daripada 4 bahagian ialah 2/4. Ini sama besar dengan 1/2.', '3 daripada 4 bahagian ialah 3/4.'],
                        ['Satu tikar ada 4 petak sama besar. 3 petak berwarna biru.', 'Semua petak: 4. Petak biru: 3.', 'Bahagian biru ialah **3/4**.']],
                ],
                'quiz' => [
                    ['Tembikai dipotong kepada 2 bahagian sama besar. Satu bahagian ialah...', ['satu perempat', 'satu perdua', 'tiga perempat', 'satu tembikai'], 'b', 'Ada berapa bahagian semuanya?'],
                    ['Satu kek ada 4 potong sama besar. Rina makan 1 potong. Berapakah bahagian yang tinggal?', ['1/4', '1/2', '3/4', '4/4'], 'c', '4 potong tolak 1 potong.'],
                    ['Yang manakah sama besar dengan 2/4?', ['1/2', '1/4', '3/4', '4/4'], 'a', 'Bayangkan 2 daripada 4 petak diwarnakan.'],
                ]],
            ['id' => 69, 'title' => 'Unit 4 - Wang (Syiling & Wang Kertas Hingga RM10)', 'sub' => 'Kenal duit syiling dan wang kertas, tukar wang, serta kira wang hingga RM10.', 'v' => 'ZPSxDzkTcWM', 'pdf' => $t1j2, 'modes' => ['money-clock'],
                'lessons' => [
                    ['Kenali Wang', ['Duit syiling: 5 sen, 10 sen, 20 sen dan 50 sen.', 'Wang kertas: RM1, RM5 dan RM10.', '**100 sen sama dengan RM1**.'],
                        ['Danish ada dua keping 50 sen. Berapakah nilai wangnya?', '50 sen + 50 sen = 100 sen.', '100 sen = **RM1**.']],
                    ['Tukar dan Kira Wang', ['Nilai yang sama boleh dibuat dengan wang yang berlainan.', 'Kira wang yang nilainya paling besar dahulu.'],
                        ['Tukar sekeping RM5 kepada wang RM1.', 'Bilang RM1 sehingga cukup RM5.', '1, 2, 3, 4, 5. Perlu **5 keping RM1**.']],
                ],
                'quiz' => [
                    ['Berapa keping 20 sen diperlukan untuk membuat RM1?', ['2', '4', '5', '10'], 'c', 'Bilang 20, 40, 60, ...'],
                    ['Sekeping RM5 dan tiga keping RM1 ialah...', ['RM5', 'RM8', 'RM6', 'RM9'], 'b', 'Mula dengan 5. Bilang tiga lagi.'],
                    ['Harga pen RM3. Sara bayar RM5. Berapakah bakinya?', ['RM2', 'RM3', 'RM8', 'RM1'], 'a', 'Baki dicari dengan tolak.'],
                ]],
            ['id' => 70, 'title' => 'Unit 5 - Masa dan Waktu (Hari, Bulan & Jam)', 'sub' => 'Susun aktiviti harian, kenal hari dan bulan, serta sebut waktu pada muka jam.', 'v' => 'cj3_A5riUYM', 'pdf' => $t1j2, 'modes' => ['money-clock'],
                'lessons' => [
                    ['Hari dan Bulan', ['Satu hari ada pagi, tengah hari, petang dan malam.', '**1 minggu ada 7 hari**. **1 tahun ada 12 bulan**.', 'Selepas Ahad ialah Isnin. Selepas Disember ialah Januari.'],
                        ['Hari ini Khamis. Hari apakah lusa?', 'Esok ialah Jumaat.', 'Lusa ialah **Sabtu**.']],
                    ['Baca Muka Jam', ['Jarum **pendek** menunjukkan jam. Jarum **panjang** menunjukkan minit.', 'Jarum panjang di 12: tepat pada jam itu.', 'Jarum panjang di 6: **setengah jam** atau 30 minit.', 'Jarum panjang di 3: suku jam. Di 9: tiga suku jam.'],
                        ['Jarum pendek di antara 7 dan 8. Jarum panjang di 6. Pukul berapa?', 'Jarum pendek sudah melepasi 7.', 'Jarum panjang di 6 ialah setengah.', 'Waktu itu **pukul 7:30** atau tujuh setengah.']],
                ],
                'quiz' => [
                    ['Berapa hari dalam seminggu?', ['5', '6', '7', '12'], 'c', 'Bilang dari Isnin hingga Ahad.'],
                    ['Bulan apakah selepas April?', ['Mac', 'Mei', 'Jun', 'Julai'], 'b', 'Sebut nama bulan mengikut turutan dari Januari.'],
                    ['Jarum pendek di 4. Jarum panjang di 12. Pukul berapa?', ['Pukul 12', 'Empat setengah', 'Empat suku', 'Pukul 4'], 'd', 'Jarum pendek menunjukkan jam.'],
                ]],
            ['id' => 71, 'title' => 'Unit 6 - Panjang, Jisim dan Isi Padu Cecair', 'sub' => 'Ukur dan banding panjang, berat dan banyaknya air dengan benda di sekeliling.', 'v' => 'JiVaMrFOtuM', 'pdf' => $t1j2, 'modes' => ['measurement-metric'],
                'lessons' => [
                    ['Panjang', ['Gunakan perkataan panjang, pendek, tinggi dan rendah.', 'Untuk membanding, letak hujung benda pada **garis mula yang sama**.', 'Kita boleh mengukur dengan klip kertas, jengkal atau tapak kaki.'],
                        ['Reben sama panjang dengan 6 klip. Tali sama panjang dengan 9 klip.', '9 klip lebih daripada 6 klip.', '**Tali lebih panjang**. Bezanya 3 klip.']],
                    ['Jisim dan Isi Padu Cecair', ['Pada penimbang, bahagian yang **turun** lebih **berat**.', 'Benda besar tidak semestinya berat. Belon besar tetapi ringan.', 'Bekas yang boleh diisi dengan lebih banyak cawan air mempunyai isi padu lebih besar.'],
                        ['Jag boleh mengisi 8 cawan. Botol boleh mengisi 3 cawan.', 'Bandingkan 8 dan 3.', '**Jag** boleh menyimpan lebih banyak air.']],
                ],
                'quiz' => [
                    ['Meja panjangnya 7 jengkal. Rak panjangnya 5 jengkal. Yang manakah lebih panjang?', ['Rak', 'Sama panjang', 'Meja', 'Tidak tahu'], 'c', 'Bandingkan 7 dan 5.'],
                    ['Penimbang turun di sebelah tembikai dan naik di sebelah limau. Yang manakah lebih berat?', ['Tembikai', 'Limau', 'Sama berat', 'Penimbang'], 'a', 'Bahagian yang berat akan turun.'],
                    ['Baldi A diisi 10 gayung air. Baldi B diisi 6 gayung air. Berapakah bezanya?', ['16 gayung', '4 gayung', '6 gayung', '10 gayung'], 'b', 'Beza dicari dengan tolak.'],
                ]],
            ['id' => 72, 'title' => 'Unit 7 - Bentuk 3D dan 2D', 'sub' => 'Kenal kubus, kuboid, kon, silinder, sfera dan piramid serta bentuk 2D di sekeliling kita.', 'v' => 's5AYa05xvu4', 'pdf' => $t1j2, 'modes' => ['polygon-explorer'],
                'lessons' => [
                    ['Bentuk 3D', ['Bentuk 3D boleh dipegang: **kubus, kuboid, kon, silinder, sfera** dan **piramid tapak segi empat sama**.', 'Permukaan rata boleh menggelongsor. Permukaan melengkung boleh bergolek.', 'Sfera hanya bergolek kerana tiada permukaan rata.'],
                        ['Tin sardin berbentuk apa?', 'Ada 2 permukaan rata berbentuk bulatan.', 'Ada 1 permukaan melengkung.', 'Tin itu berbentuk **silinder**.']],
                    ['Bentuk 2D dan Pola', ['Bentuk 2D ialah bentuk rata: segi empat sama, segi empat tepat, segi tiga dan bulatan.', 'Segi tiga ada **3 sisi dan 3 bucu**. Bulatan tiada bucu.', '**Pola** ialah susunan yang berulang.'],
                        ['Lengkapkan pola: bulatan, segi tiga, bulatan, segi tiga, ...', 'Kumpulan yang berulang ialah bulatan, segi tiga.', 'Selepas segi tiga ialah **bulatan**.']],
                ],
                'quiz' => [
                    ['Bola berbentuk apa?', ['Kubus', 'Sfera', 'Kon', 'Kuboid'], 'b', 'Bola tiada permukaan rata.'],
                    ['Bentuk manakah mempunyai 3 sisi?', ['Bulatan', 'Segi empat sama', 'Segi tiga', 'Segi empat tepat'], 'c', 'Namanya memberi petunjuk.'],
                    ['Bentuk 3D manakah boleh bergolek dan juga menggelongsor?', ['Kubus', 'Kuboid', 'Sfera', 'Silinder'], 'd', 'Cari bentuk yang ada permukaan rata dan melengkung.'],
                ]],
            ['id' => 73, 'title' => 'Unit 8 - Data (Piktograf)', 'sub' => 'Kumpul, susun dan baca data menggunakan gambar.', 'v' => 'olZqCPvQUu0', 'pdf' => $t1j2, 'modes' => ['counting-box'],
                'lessons' => [
                    ['Kumpul Data', ['**Data** ialah maklumat yang kita kumpul.', 'Tanya kawan, kemudian asingkan jawapan mengikut kumpulan.', 'Bilang setiap kumpulan.'],
                        ['Zarul tanya kawan tentang buah kegemaran. Jawapan: epal, pisang, epal, epal, pisang.', 'Epal: 3 orang.', 'Pisang: 2 orang.', 'Jumlah: 3 + 2 = **5 orang**.']],
                    ['Baca Piktograf', ['**Piktograf** menunjukkan data dengan gambar.', 'Satu gambar mewakili satu benda.', 'Baris yang paling panjang ialah yang **paling banyak**.'],
                        ['Piktograf menunjukkan 4 gambar kucing, 6 gambar ikan dan 2 gambar arnab.', 'Paling banyak: ikan. Paling sedikit: arnab.', 'Beza ikan dan arnab: 6 - 2 = **4**.']],
                ],
                'quiz' => [
                    ['Piktograf menunjukkan 5 gambar basikal dan 3 gambar kereta. Berapakah jumlah kenderaan?', ['2', '5', '8', '15'], 'c', 'Tambah kedua-dua kumpulan.'],
                    ['Bola 7, congkak 4, gasing 6. Permainan manakah paling sedikit dipilih?', ['Bola', 'Congkak', 'Gasing', 'Semua sama'], 'b', 'Cari nombor yang paling kecil.'],
                    ['Merah 9 orang, biru 5 orang. Berapa orang lebih ramai memilih merah?', ['4', '14', '5', '9'], 'a', 'Cari beza 9 dan 5.'],
                ]],
        ],
        'final' => [
            ['Berapakah nilai digit 9 dalam nombor 92?', ['9', '2', '90', '92'], 'c', 'Digit 9 di tempat puluh.'],
            ['46 + 27 = ?', ['63', '73', '613', '71'], 'b', '6 sa + 7 sa ialah 13 sa.'],
            ['Kedai ada 52 biji telur. 18 biji sudah dijual. Berapakah bakinya?', ['34', '44', '36', '70'], 'a', 'Tukar 1 puluh kepada 10 sa.'],
            ['Sekeping RM10 sama nilai dengan berapa keping RM5?', ['1', '5', '10', '2'], 'd', '5 + 5 = 10.'],
            ['Pizza dipotong kepada 4 bahagian sama besar. 1 bahagian dimakan. Berapakah bahagian yang dimakan?', ['1/2', '1/4', '3/4', '4/4'], 'b', '1 daripada 4 bahagian.'],
        ],
    ],
    [
        'title' => 'Matematik Tahun 2 KSSR: Nombor Hingga 1 000, Empat Operasi, Pecahan & Ukuran',
        'old_title' => 'Matematik Tahun 2 KSSR (Jilid 2): Pecahan, Wang, Masa, Ukuran & Bentuk',
        'description' => 'Kursus Matematik Tahun 2 mengikut susunan topik buku teks KSSR Jilid 1 dan 2: nombor hingga 1 000, tambah, tolak, darab dan bahagi, pecahan dan perpuluhan, wang, masa, ukuran, bentuk dan data.',
        'academic_year' => 'KSSR Rendah · Tahun 2',
        'category_logo' => 'emerald',
        'cert_title' => 'Sijil Kemahiran Matematik KSSR · Tahun 2 (KPM)',
        'pdf' => $t2j2,
        'bundle_title' => 'Buku Teks Rasmi KPM: Matematik Tahun 2 KSSR (Jilid 2) PDF',
        'app' => ['id' => 'web-20'],
        'chapters' => [
            ['id' => 74, 'title' => 'Unit 1 - Nombor Hingga 1 000', 'sub' => 'Baca, tulis, cerakin, banding dan bundar nombor tiga digit.', 'v' => '9wMhxwwLYgk', 'pdf' => $t2j1, 'modes' => ['place-value'],
                'lessons' => [
                    ['Ratus, Puluh dan Sa', ['10 puluh sama dengan **1 ratus**. 10 ratus sama dengan **1 ribu**.', 'Nombor tiga digit ada tempat ratus, puluh dan sa.', '**Cerakin** bermaksud memecahkan nombor mengikut nilai digit.'],
                        ['Cerakinkan 638.', '6 ratus = 600. 3 puluh = 30. 8 sa = 8.', '638 = **600 + 30 + 8**.']],
                    ['Banding, Susun dan Bundar', ['Bandingkan digit **ratus dahulu**. Jika sama, bandingkan puluh, kemudian sa.', 'Tertib menaik bermula dengan nombor paling kecil.', 'Untuk bundar kepada ratus terdekat, lihat digit **puluh**.'],
                        ['Susun 415, 451 dan 409 mengikut tertib menaik.', 'Semua ada 4 ratus. Lihat puluh: 1, 5 dan 0.', 'Jawapan: **409, 415, 451**.']],
                ],
                'quiz' => [
                    ['Apakah nilai digit 7 dalam 372?', ['7', '700', '70', '72'], 'c', 'Digit 7 di tempat puluh.'],
                    ['Nombor manakah paling besar?', ['589', '598', '895', '859'], 'c', 'Bandingkan digit ratus dahulu.'],
                    ['Lengkapkan pola: 250, 300, 350, ...', ['360', '400', '450', '355'], 'b', 'Setiap nombor bertambah 50.'],
                ]],
            ['id' => 75, 'title' => 'Unit 2 - Tambah dan Tolak Dalam Lingkungan 1 000', 'sub' => 'Tambah dan tolak nombor tiga digit dengan mengumpul semula.', 'v' => 'X3j8Rvzkt7Y', 'pdf' => $t2j1, 'modes' => ['place-value'],
                'lessons' => [
                    ['Tambah Hingga 1 000', ['Susun ratus, puluh dan sa dalam lajur.', 'Tambah dari kanan: sa, puluh, kemudian ratus.', '10 sa menjadi 1 puluh. 10 puluh menjadi 1 ratus.'],
                        ['Kantin jual 276 bungkus nasi lemak pada Isnin dan 158 pada Selasa. Cari jumlahnya.', 'Sa: 6 + 8 = 14. Tulis 4, kumpul 1.', 'Puluh: 1 + 7 + 5 = 13. Tulis 3, kumpul 1.', 'Ratus: 1 + 2 + 1 = 4.', 'Jumlah: **434 bungkus**.']],
                    ['Tolak Hingga 1 000', ['Tolak dari kanan: sa, puluh, kemudian ratus.', 'Jika digit di atas tidak cukup, tukar 1 daripada tempat di sebelah kirinya.', 'Semak dengan tambah: baki + nombor yang ditolak = nombor asal.'],
                        ['520 - 183 = ?', 'Sa: tukar 1 puluh. 10 - 3 = 7.', 'Puluh: tinggal 1. Tukar 1 ratus. 11 - 8 = 3.', 'Ratus: 4 - 1 = 3.', 'Jawapan: **337**. Semak: 337 + 183 = 520.']],
                ],
                'quiz' => [
                    ['345 + 287 = ?', ['522', '632', '622', '532'], 'b', 'Kumpul semula di tempat sa dan puluh.'],
                    ['700 - 246 = ?', ['546', '464', '454', '554'], 'c', 'Tukar 1 ratus kepada 9 puluh dan 10 sa.'],
                    ['Dewan ada 450 kerusi. 125 kerusi ditambah. Kemudian, 60 kerusi dialihkan. Berapakah kerusi sekarang?', ['515', '575', '635', '385'], 'a', 'Tambah dahulu, kemudian tolak.'],
                ]],
            ['id' => 76, 'title' => 'Unit 2 - Darab dan Bahagi', 'sub' => 'Faham sifir sebagai kumpulan yang sama banyak dan bahagi sebagai kongsi sama rata.', 'v' => '5eYyUuWlEcQ', 'pdf' => $t2j1, 'modes' => ['counting-box'],
                'lessons' => [
                    ['Darab', ['**Darab** ialah tambah berulang bagi kumpulan yang sama banyak.', '4 × 3 bermaksud 4 kumpulan, setiap kumpulan ada 3.', 'Nombor didarab 1 kekal sama. Nombor didarab 0 menjadi 0.'],
                        ['Ada 6 beca. Setiap beca ada 3 roda. Berapakah jumlah roda?', '3 + 3 + 3 + 3 + 3 + 3 = 18.', '6 × 3 = **18 roda**.']],
                    ['Bahagi', ['**Bahagi** ialah mengongsi sama banyak atau mengumpul sama banyak.', 'Darab dan bahagi berkait: jika 5 × 4 = 20, maka 20 ÷ 4 = 5.', 'Kadang-kadang ada benda yang tinggal. Itu ialah **baki**.'],
                        ['23 biji gula-gula dikongsi sama banyak oleh 4 orang.', 'Sifir 4 yang paling dekat: 4 × 5 = 20.', '23 - 20 = 3.', 'Setiap orang dapat **5 biji, baki 3 biji**.']],
                ],
                'quiz' => [
                    ['7 × 6 = ?', ['13', '36', '42', '48'], 'c', '7 × 5 = 35. Tambah satu lagi kumpulan 7.'],
                    ['32 ÷ 8 = ?', ['3', '4', '6', '24'], 'b', '8 darab berapa ialah 32?'],
                    ['Ada 5 kotak. Setiap kotak ada 9 pensel. Berapakah jumlah pensel?', ['14', '40', '45', '54'], 'c', '5 kumpulan, setiap kumpulan 9.'],
                ]],
            ['id' => 29, 'title' => 'Unit 3 & 4 - Pecahan, Perpuluhan & Wang Hingga RM100', 'sub' => 'Tulis pecahan wajar, tukar persepuluh kepada perpuluhan, dan kira wang hingga RM100.', 'v' => '6ODy-oAVMlc', 'modes' => ['fraction-grid', 'money-clock'],
                'lessons' => [
                    ['Pecahan Wajar', ['Nombor di bawah ialah **semua bahagian yang sama besar**.', 'Nombor di atas ialah bahagian yang dipilih.', 'Jika penyebut sama, pembilang yang lebih besar ialah pecahan yang lebih besar.'],
                        ['Sebuah taman ada 8 petak sama besar. 5 petak ditanam bayam.', 'Semua petak: 8. Petak bayam: 5.', 'Bahagian bayam ialah **5/8**.']],
                    ['Persepuluh dan Perpuluhan', ['1/10 ditulis sebagai **0.1**. Sebut sifar perpuluhan satu.', '7/10 = 0.7.', '0.9 lebih besar daripada 0.4 kerana 9 persepuluh lebih daripada 4 persepuluh.'],
                        ['Botol ada 10 tanda. Air sampai ke tanda ke-3.', 'Air ialah 3/10 daripada botol.', '3/10 = **0.3**.']],
                    ['Wang Hingga RM100', ['Tulis RM di bawah RM dan sen di bawah sen.', 'Baki = wang yang dibayar - harga barang.', 'Simpan sebahagian wang sebelum berbelanja.'],
                        ['Aiman beli bola RM36.50 dan stoking RM12.20. Dia bayar RM50. Cari bakinya.', 'Jumlah harga: RM36.50 + RM12.20 = RM48.70.', 'Baki: RM50 - RM48.70 = **RM1.30**.']],
                ],
                'quiz' => [
                    ['Tukarkan 4/10 kepada perpuluhan.', ['4.0', '0.4', '0.04', '1.4'], 'b', '1/10 ialah 0.1.'],
                    ['Yang manakah lebih besar daripada 3/7?', ['1/7', '2/7', '5/7', '3/7'], 'c', 'Penyebut sama. Bandingkan pembilang.'],
                    ['Tiket zoo RM18. Berapakah harga 4 tiket?', ['RM72', 'RM22', 'RM62', 'RM14'], 'a', 'Darab RM18 dengan 4.'],
                ]],
            ['id' => 30, 'title' => 'Unit 5 & 6 - Masa dan Waktu & Panjang, Jisim, Isi Padu Cecair', 'sub' => 'Baca jam dan minit serta pilih unit cm, m, g, kg, ml dan liter.', 'v' => 'ocGXyO0Gfgw', 'modes' => ['money-clock', 'measurement-metric'],
                'lessons' => [
                    ['Jam dan Minit', ['**1 jam = 60 minit**. 1 hari = 24 jam.', 'Setiap nombor pada muka jam ialah 5 minit. Bilang lima-lima dari 12.'],
                        ['Jarum pendek baru melepasi 2. Jarum panjang di 5. Pukul berapa?', 'Bilang lima-lima: 5, 10, 15, 20, 25.', 'Waktu itu **2:25**.']],
                    ['Panjang, Jisim dan Isi Padu', ['Panjang: benda kecil guna **cm**, benda besar guna **m**.', 'Jisim: benda ringan guna **g**, benda berat guna **kg**.', 'Cecair: sedikit guna **ml**, banyak guna **liter**.'],
                        ['Pilih unit untuk panjang padang sekolah.', 'Padang sangat panjang.', 'Unit yang sesuai ialah **meter (m)**.']],
                ],
                'quiz' => [
                    ['Jarum panjang di nombor 8. Berapa minit?', ['8 minit', '35 minit', '40 minit', '45 minit'], 'c', 'Bilang lima-lima sebanyak 8 kali.'],
                    ['Unit yang sesuai untuk jisim seguni beras ialah...', ['g', 'kg', 'cm', 'ml'], 'b', 'Seguni beras berat.'],
                    ['Filem bermula pukul 3:00 dan tamat 45 minit kemudian. Bila filem tamat?', ['3:45', '4:45', '3:15', '4:00'], 'a', 'Tambah 45 minit pada pukul 3:00.'],
                ]],
            ['id' => 31, 'title' => 'Unit 7 & 8 - Bentuk 3D/2D & Pengumpulan Data (Carta Palang)', 'sub' => 'Kenal ciri bentuk, bentangan mudah, serta baca gundal dan carta palang.', 'v' => 'JvZDAvS2kWI', 'modes' => ['polygon-explorer'],
                'lessons' => [
                    ['Ciri Bentuk 3D dan 2D', ['Kubus dan kuboid ada **6 permukaan, 8 bucu dan 12 tepi**.', 'Semua permukaan kubus ialah segi empat sama.', '**Bentangan** ialah bentuk rata yang boleh dilipat menjadi bentuk 3D.'],
                        ['Bentuk apakah ada 1 permukaan rata bulat dan 1 bucu tajam?', 'Permukaan bulat ialah tapaknya.', 'Bentuk itu ialah **kon**.']],
                    ['Gundal dan Carta Palang', ['Setiap garis gundal ialah satu. Garis kelima dilukis melintang supaya mudah dibilang.', 'Tinggi palang menunjukkan bilangan.', 'Baca tajuk dan paksi sebelum menjawab.'],
                        ['Carta palang: bas 12 murid, kereta 9 murid, jalan kaki 5 murid.', 'Palang tertinggi ialah bas.', 'Jumlah murid: 12 + 9 + 5 = **26 orang**.']],
                ],
                'quiz' => [
                    ['Berapakah permukaan sebuah kubus?', ['4', '6', '8', '12'], 'b', 'Fikirkan sisi pada sebiji dadu.'],
                    ['Dua kumpulan gundal lima dan 3 garis lagi mewakili...', ['8', '10', '13', '23'], 'c', '5 + 5 + 3.'],
                    ['Carta palang: Januari 14 buku, Februari 20 buku. Berapa buku lebih pada Februari?', ['6', '34', '4', '16'], 'a', 'Cari beza kedua-dua palang.'],
                ]],
        ],
        'final' => [
            ['Cerakinkan 706.', ['70 + 6', '700 + 60', '700 + 6', '7 + 0 + 6'], 'c', 'Digit puluh ialah 0.'],
            ['436 + 295 = ?', ['631', '721', '731', '741'], 'c', 'Kumpul semula di tempat sa dan puluh.'],
            ['54 biji manggis dibahagi sama banyak ke dalam 6 bakul. Berapa biji dalam setiap bakul?', ['8', '9', '48', '60'], 'b', '6 darab berapa ialah 54?'],
            ['Harga topi RM23.40. Berapakah baki daripada RM30?', ['RM7.60', 'RM6.60', 'RM6.40', 'RM53.40'], 'b', 'Kira naik dari RM23.40 ke RM30.'],
            ['Kelas bermula 8:20 dan tamat 30 minit kemudian. Bila kelas tamat?', ['8:30', '9:20', '8:50', '9:00'], 'c', 'Tambah 30 minit pada 20 minit.'],
        ],
    ],
    [
        'title' => 'Matematik Tahun 3 KSSR: Nombor Hingga 10 000, Operasi, Pecahan, Wang & Data',
        'old_title' => 'Matematik Tahun 3 KSSR (Jilid 2): Wang, Masa, Ukuran Metrik, Prisma & Data',
        'description' => 'Kursus Matematik Tahun 3 mengikut susunan topik buku teks KSSR Jilid 1 dan 2: nombor hingga 10 000, empat operasi, pecahan, perpuluhan dan peratus, wang, masa, ukuran, bentuk, kedudukan dan data.',
        'academic_year' => 'KSSR Rendah · Tahun 3',
        'category_logo' => 'blue',
        'cert_title' => 'Sijil Kemahiran Matematik KSSR · Tahun 3 (KPM)',
        'pdf' => $t3j2,
        'bundle_title' => 'Buku Teks Rasmi KPM: Matematik Tahun 3 KSSR (Jilid 2) PDF',
        'app' => ['id' => 'web-21'],
        'chapters' => [
            ['id' => 77, 'title' => 'Unit 1 - Nombor Hingga 10 000', 'sub' => 'Nilai tempat ribu, banding, susun, anggar, bundar dan pola nombor.', 'v' => '4A4em2VdmQ0', 'pdf' => $t3j1, 'modes' => ['place-value'],
                'lessons' => [
                    ['Nilai Tempat Ribu', ['Nombor empat digit ada tempat **ribu, ratus, puluh** dan **sa**.', '10 ratus = 1 ribu. 10 ribu ditulis **10 000**.', 'Digit 0 menunjukkan tempat itu kosong.'],
                        ['Cerakinkan 5 048 mengikut nilai digit.', '5 ribu = 5 000. 0 ratus. 4 puluh = 40. 8 sa = 8.', '5 048 = **5 000 + 40 + 8**.']],
                    ['Banding, Bundar dan Pola', ['Bandingkan digit dari kiri ke kanan.', 'Bundar kepada ribu terdekat: lihat digit **ratus**. 5 atau lebih, naik.', 'Untuk pola, cari beza antara dua nombor bersebelahan.'],
                        ['Bundarkan 6 720 kepada ribu terdekat.', 'Digit ratus ialah 7. 7 lebih daripada 5, jadi naik.', 'Jawapan: **7 000**.']],
                ],
                'quiz' => [
                    ['Apakah nilai digit 3 dalam 3 915?', ['3', '300', '3 000', '30'], 'c', 'Digit pertama nombor empat digit ialah ribu.'],
                    ['Bundarkan 4 382 kepada ratus terdekat.', ['4 300', '4 400', '4 000', '4 380'], 'b', 'Lihat digit puluh, iaitu 8.'],
                    ['Lengkapkan pola: 8 100, 7 900, 7 700, ...', ['7 600', '7 500', '7 400', '7 900'], 'b', 'Setiap nombor berkurang 200.'],
                ]],
            ['id' => 78, 'title' => 'Unit 2 - Tambah dan Tolak Dalam Lingkungan 10 000', 'sub' => 'Tambah dan tolak nombor empat digit, operasi bergabung dan mencari anu.', 'v' => '3mIKzLLLAbw', 'pdf' => $t3j1, 'modes' => ['place-value'],
                'lessons' => [
                    ['Tambah dan Tolak', ['Susun digit mengikut nilai tempat, kemudian kira dari kanan.', 'Kumpul semula apabila jumlah satu lajur ialah 10 atau lebih.', 'Anggar dahulu supaya kamu tahu sama ada jawapan munasabah.'],
                        ['Perpustakaan ada 3 465 buku Melayu dan 2 780 buku Inggeris. Cari jumlahnya.', 'Anggaran: 3 500 + 2 800 = 6 300.', '3 465 + 2 780 = **6 245 buku**.', 'Jawapan dekat dengan anggaran.']],
                    ['Operasi Bergabung dan Anu', ['Tambah dan tolak dikira **dari kiri ke kanan**.', '**Anu** ialah nombor yang belum diketahui. Kita tulis sebagai huruf, contohnya y.', 'Gunakan operasi songsang untuk mencarinya.'],
                        ['y + 1 250 = 4 000. Cari y.', 'Songsang bagi tambah ialah tolak.', 'y = 4 000 - 1 250 = **2 750**.']],
                ],
                'quiz' => [
                    ['2 678 + 1 549 = ?', ['3 117', '4 227', '4 217', '4 127'], 'b', 'Kumpul semula di sa, puluh dan ratus.'],
                    ['9 000 - 3 475 = ?', ['5 525', '6 475', '5 635', '6 525'], 'a', 'Semak dengan menambah semula 3 475.'],
                    ['n - 320 = 1 180. Apakah nilai n?', ['860', '1 400', '1 500', '1 480'], 'c', 'Songsang bagi tolak ialah tambah.'],
                ]],
            ['id' => 79, 'title' => 'Unit 2 - Darab dan Bahagi Dalam Lingkungan 10 000', 'sub' => 'Darab dan bahagi nombor hingga empat digit dalam situasi harian.', 'v' => '_D8kdziVV5k', 'pdf' => $t3j1, 'modes' => ['counting-box'],
                'lessons' => [
                    ['Darab', ['Darab sa, puluh, ratus dan ribu satu demi satu. Tambah nombor yang dikumpul semula.', 'Darab dengan 10: tulis satu sifar di hujung. Darab dengan 100: dua sifar.'],
                        ['Sebuah lori membawa 326 kotak. Berapa kotak dibawa oleh 4 lori?', '6 × 4 = 24. Tulis 4, kumpul 2.', '2 × 4 + 2 = 10. Tulis 0, kumpul 1.', '3 × 4 + 1 = 13.', 'Jawapan: **1 304 kotak**.']],
                    ['Bahagi', ['Bahagi bermula dari digit **paling kiri**.', 'Semak: hasil bahagi × pembahagi + baki = nombor asal.'],
                        ['945 ÷ 7 = ?', '9 ÷ 7 = 1 baki 2. Turunkan 4 menjadi 24.', '24 ÷ 7 = 3 baki 3. Turunkan 5 menjadi 35.', '35 ÷ 7 = 5.', 'Jawapan: **135**. Semak: 135 × 7 = 945.']],
                ],
                'quiz' => [
                    ['418 × 6 = ?', ['2 408', '2 508', '2 468', '424'], 'b', '8 × 6 = 48. Tulis 8, kumpul 4.'],
                    ['1 236 ÷ 4 = ?', ['39', '390', '309', '319'], 'c', 'Jangan lupa sifar di tempat puluh.'],
                    ['Satu papan telur ada 30 biji. Berapa biji telur dalam 100 papan?', ['130', '300', '3 000', '30 000'], 'c', 'Darab dengan 100: tulis dua sifar.'],
                ]],
            ['id' => 80, 'title' => 'Unit 3 - Pecahan, Perpuluhan dan Peratus', 'sub' => 'Pecahan setara, tambah dan tolak pecahan, perseratus dan peratus.', 'v' => 'A2cqvPcWph8', 'pdf' => $t3j1, 'modes' => ['fraction-grid'],
                'lessons' => [
                    ['Pecahan Setara', ['**Pecahan setara** mempunyai nilai yang sama.', 'Darab atau bahagi pembilang dan penyebut dengan nombor yang sama.', 'Bentuk termudah tidak boleh dibahagi lagi.'],
                        ['Permudahkan 6/9.', '6 dan 9 boleh dibahagi dengan 3.', '6 ÷ 3 = 2 dan 9 ÷ 3 = 3.', 'Jawapan: **2/3**.']],
                    ['Tambah dan Tolak Pecahan', ['Jika penyebut sama, tambah atau tolak **pembilang sahaja**.', 'Jika penyebut berbeza, samakan penyebut dahulu.'],
                        ['1/2 + 3/8 = ?', 'Tukar 1/2 kepada 4/8.', '4/8 + 3/8 = **7/8**.']],
                    ['Perpuluhan dan Peratus', ['1/100 = **0.01**. 1/10 = 0.10.', '**Peratus** bermaksud daripada seratus. Simbolnya %.', '35/100 = 0.35 = 35%.'],
                        ['Kebun ada 100 petak. 60 petak ditanam jagung.', '60 daripada 100 ialah 60/100.', '60/100 = 0.60 = **60%**.']],
                ],
                'quiz' => [
                    ['Yang manakah setara dengan 3/5?', ['6/10', '3/10', '5/3', '6/5'], 'a', 'Darab atas dan bawah dengan 2.'],
                    ['7/9 - 4/9 = ?', ['3/0', '11/9', '3/9', '3/18'], 'c', 'Tolak pembilang sahaja.'],
                    ['Tulis 0.08 sebagai peratus.', ['80%', '8%', '0.8%', '18%'], 'b', '0.08 ialah 8 perseratus.'],
                ]],
            ['id' => 32, 'title' => 'Unit 4 - Wang Hingga RM10,000, Mata Wang ASEAN & Celik Wang', 'sub' => 'Kira wang hingga RM10 000, kenal mata wang jiran dan rancang belanja.', 'v' => 'jzhmzCHl7Mk', 'modes' => ['money-clock'],
                'lessons' => [
                    ['Operasi Wang', ['Susun RM dan sen mengikut titik perpuluhan.', 'Untuk harga beberapa barang yang sama, gunakan darab.', 'Untuk berkongsi bayaran, gunakan bahagi.'],
                        ['Sekolah beli 6 kipas. Harga sebuah RM145. Berapakah jumlah bayaran?', 'RM145 × 6.', 'Jumlah: **RM870**.']],
                    ['Mata Wang ASEAN', ['Setiap negara ada mata wangnya sendiri.', 'Malaysia: ringgit. Brunei dan Singapura: dolar.', 'Indonesia: rupiah. Thailand: baht. Filipina: peso. Vietnam: dong.'],
                        ['Keluarga Jia Wei mahu melancong ke Bangkok. Mata wang apakah yang diperlukan?', 'Bangkok ialah ibu negara Thailand.', 'Mereka perlu menukar ringgit kepada **baht**.']],
                    ['Keperluan dan Kehendak', ['Kita perlukan makanan, rumah dan ubat setiap hari. Ini **keperluan**.', 'Mainan baharu menyeronokkan, tetapi kita masih boleh hidup tanpanya. Ini **kehendak**.', 'Bayar keperluan dahulu, simpan sedikit, kemudian baru beli kehendak.'],
                        ['Nabila ada RM50. Buku latihan RM18. Dia mahu simpan RM20. Berapa boleh dibelanjakan untuk kehendak?', 'RM18 + RM20 = RM38.', 'RM50 - RM38 = **RM12**.']],
                ],
                'quiz' => [
                    ['Harga basikal RM385. Ayah bayar RM400. Berapakah bakinya?', ['RM25', 'RM15', 'RM5', 'RM785'], 'b', 'RM400 tolak RM385.'],
                    ['Rupiah ialah mata wang negara...', ['Thailand', 'Filipina', 'Indonesia', 'Vietnam'], 'c', 'Ibu negaranya ialah Jakarta.'],
                    ['4 orang adik-beradik berkongsi bayaran hadiah RM260 sama rata. Berapakah bayaran setiap orang?', ['RM65', 'RM60', 'RM56', 'RM1 040'], 'a', 'Bahagi RM260 dengan 4.'],
                ]],
            ['id' => 33, 'title' => 'Unit 5 & 6 - Masa (Saat, Minit, Jam) & Pertukaran Unit Panjang, Jisim, Isi Padu', 'sub' => 'Tukar unit masa, panjang, jisim dan isi padu cecair.', 'v' => 'D-39JueRJ-Y', 'modes' => ['measurement-metric'],
                'lessons' => [
                    ['Unit Masa', ['**1 minit = 60 saat**. **1 jam = 60 minit**.', '1 hari = 24 jam. 1 minggu = 7 hari.', 'Unit besar ke unit kecil: darab. Unit kecil ke unit besar: bahagi.'],
                        ['Latihan silat mengambil masa 2 jam 15 minit. Berapa minit?', '2 × 60 = 120 minit.', '120 + 15 = **135 minit**.']],
                    ['Panjang, Jisim dan Isi Padu', ['**1 m = 100 cm**. 1 cm = 10 mm.', '**1 kg = 1 000 g**.', '**1 liter = 1 000 ml**.'],
                        ['Tali Amir panjangnya 4 m 35 cm. Berapa cm?', '4 × 100 = 400 cm.', '400 + 35 = **435 cm**.']],
                ],
                'quiz' => [
                    ['5 minit = ? saat', ['50', '65', '300', '500'], 'c', '1 minit ialah 60 saat.'],
                    ['2 kg 450 g = ? g', ['2 450', '245', '2 045', '20 450'], 'a', '2 kg ialah 2 000 g.'],
                    ['3 botol berisi 500 ml setiap satu. Berapa liter semuanya?', ['1 liter', '1.5 liter', '15 liter', '3 liter'], 'b', '3 × 500 ml = 1 500 ml.'],
                ]],
            ['id' => 34, 'title' => 'Unit 7, 8 & 9 - Prisma, Poligon Sekata, Paksi Simetri, Kedudukan & Carta Pai', 'sub' => 'Kenal prisma dan poligon sekata, cari simetri, nyatakan kedudukan dan baca carta pai.', 'v' => 'gK6CMG0xsZY', 'modes' => ['polygon-explorer'],
                'lessons' => [
                    ['Prisma dan Poligon Sekata', ['**Prisma** ada dua hujung yang sama bentuk. Semua permukaannya rata.', '**Poligon sekata**: semua sisi sama panjang dan semua sudut sama besar.', 'Pentagon 5 sisi, heksagon 6, heptagon 7, oktagon 8.'],
                        ['Papan tanda BERHENTI ada 8 sisi sama panjang. Apakah namanya?', '8 sisi ialah oktagon.', 'Bentuknya **oktagon sekata**.']],
                    ['Simetri dan Kedudukan', ['Jika lipatan membuat dua bahagian bertindih tepat, garis lipatan itu ialah **paksi simetri**.', 'Untuk kedudukan pada grid, baca **lajur dahulu**, kemudian baris.'],
                        ['Berapakah paksi simetri segi empat tepat?', 'Lipat dari atas ke bawah: bertindih.', 'Lipat dari kiri ke kanan: bertindih. Lipat pepenjuru: tidak bertindih.', 'Jawapan: **2 paksi**.']],
                    ['Carta Pai', ['Satu bulatan penuh ialah **semua data**.', 'Bahagian yang lebih besar mewakili bilangan yang lebih banyak.', 'Separuh bulatan ialah 1/2. Suku bulatan ialah 1/4.'],
                        ['Carta pai menunjukkan 32 orang murid. Suku bulatan memilih renang.', '1/4 daripada 32 ialah 32 ÷ 4.', '**8 orang** memilih renang.']],
                ],
                'quiz' => [
                    ['Berapakah sisi sebuah heptagon?', ['5', '6', '7', '8'], 'c', 'Pentagon 5, heksagon 6, kemudian heptagon.'],
                    ['Berapakah paksi simetri segi empat sama?', ['1', '2', '3', '4'], 'd', 'Cuba lipat secara menegak, melintang dan pepenjuru.'],
                    ['Separuh carta pai mewakili 25 orang. Berapakah jumlah semua orang?', ['25', '50', '75', '100'], 'b', 'Dua separuh menjadi satu bulatan penuh.'],
                ]],
        ],
        'final' => [
            ['Bundarkan 7 451 kepada ribu terdekat.', ['7 000', '7 500', '8 000', '7 400'], 'a', 'Lihat digit ratus, iaitu 4.'],
            ['236 × 3 = ?', ['698', '708', '608', '239'], 'b', '6 × 3 = 18. Tulis 8, kumpul 1.'],
            ['Permudahkan 8/12.', ['4/8', '3/4', '2/3', '1/2'], 'c', 'Bahagi atas dan bawah dengan 4.'],
            ['7 m 5 cm = ? cm', ['75', '750', '7 005', '705'], 'd', '7 m ialah 700 cm.'],
            ['Poligon sekata manakah mempunyai 6 paksi simetri?', ['Pentagon', 'Heksagon', 'Oktagon', 'Segi tiga'], 'b', 'Bilangan paksi sama dengan bilangan sisi.'],
        ],
    ],
];
