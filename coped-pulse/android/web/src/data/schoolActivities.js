/**
 * School lab activities, keyed by module id (Tahun 1-3, Tingkatan 1, 4 & 5, Add Maths).
 * Modules without an entry use the lab named by `interactiveKind`:
 * m-40 (linear balance), m-48 (parabola) and m-49 (base 2) already match their chapter.
 *
 * Kinds and the shape of their answer value:
 *   blocks   { target, icon }        -> [tens, ones]
 *   fraction { parts, target }       -> boolean[]
 *   money    { target, notes } (sen) -> number[] of notes in the tray
 *   clock    { hour, target }        -> minute
 *   choices  { items }               -> (string | null)[]
 *   sequence { steps, shuffle }      -> step indexes in the order tapped
 *   adjust   { params, read, done }  -> { [param key]: number }
 *
 * Pictures (Tahun 1-3) are emoji, or `shape:<name>` for the shapes drawn in SchoolActivity.
 * Use emoji from Unicode 9 or older so that Android 7 can show them.
 */

const blocks = (target, icon, prompt, hint) => ({ kind: 'blocks', target, icon, prompt, hint });
const choices = (prompt, hint, rows) => ({
  kind: 'choices',
  prompt,
  hint,
  items: rows.map(([label, options, answer, picture]) => ({ label, options, answer, picture })),
});
const sequence = (prompt, hint, steps, shuffle) => ({ kind: 'sequence', prompt, hint, steps, shuffle });
const param = (key, label, min, max, start, step = 1, icon) => ({ key, label, min, max, start, step, icon });

export const SCHOOL_ACTIVITIES = {
  // ---- Tahun 1 ----
  'm-26': [
    blocks(37, '🍢', 'Abah beli satay. Ada 3 bungkus dan 7 cucuk lagi. Satu bungkus ada 10 cucuk. Bina jumlah satay.', 'Satu bungkus sama dengan satu puluh.'),
    blocks(62, '🥕', 'Pak Mat jual lobak merah. Ada 6 ikat dan 2 batang lagi. Satu ikat ada 10 batang. Bina jumlahnya.', 'Satu ikat sama dengan satu puluh. Satu batang sama dengan satu sa.'),
    blocks(50, '📕', 'Rak buku kelas ada 47 buah buku cerita. Bundarkan 47 kepada puluh terdekat. Bina jawapannya.', 'Cari nombor puluh sebelum dan selepas 47. Yang manakah lebih dekat?'),
  ],
  'm-27': [
    blocks(48, '🍘', 'Mak Cik Rohani goreng 32 keping keropok. Dia goreng 16 keping lagi. Bina jumlah keropok.', 'Campur sa dengan sa. Kemudian, campur puluh dengan puluh.'),
    choices('Tukar 10 sa kepada 1 puluh. Pilih jawapan yang sama nilai.', 'Kira jumlah sa dahulu. Asingkan 10 sa menjadi 1 puluh.', [
      ['7 sa + 6 sa', ['3 puluh 1 sa', '1 puluh 3 sa', '1 puluh 6 sa'], '1 puluh 3 sa', '🍪🍪🍪🍪🍪🍪🍪 + 🍪🍪🍪🍪🍪🍪'],
      ['8 sa + 8 sa', ['1 puluh 6 sa', '6 puluh 1 sa', '1 puluh 8 sa'], '1 puluh 6 sa', '🍓🍓🍓🍓🍓🍓🍓🍓 + 🍓🍓🍓🍓🍓🍓🍓🍓'],
    ]),
    blocks(72, '🐚', 'Aina kutip 27 kulit siput di pantai. Adik kutip 45 lagi. Bina jumlah kulit siput.', 'Jumlah sa lebih daripada 9. Tukar 10 sa kepada 1 puluh.'),
  ],
  'm-28': [
    blocks(43, '🎈', 'Ada 68 biji belon di pesta. 25 biji sudah pecah. Bina baki belon.', 'Tolak sa daripada sa. Kemudian, tolak puluh daripada puluh.'),
    choices('Tambah atau tolak? Pilih operasi yang sesuai.', 'Fikirkan: adakah bilangannya bertambah, berkurang atau dibandingkan?', [
      ['Cari baki kuih selepas dimakan', ['Tambah', 'Tolak'], 'Tolak', '🍩'],
      ['Cari jumlah semua murid dua kelas', ['Tambah', 'Tolak'], 'Tambah', '🏫'],
      ['Cari beza umur kakak dan adik', ['Tambah', 'Tolak'], 'Tolak', '👧👶'],
    ]),
    blocks(35, '🍞', 'Kedai ada 82 bungkus roti. 47 bungkus sudah dijual. Bina baki roti.', '2 sa tidak cukup untuk ditolak 7 sa. Tukar 1 puluh kepada 10 sa.'),
  ],

  // ---- Tahun 2 ----
  'm-29': [
    { kind: 'fraction', parts: 7, target: 3, prompt: 'Bendera kelas ada 7 jalur sama besar. Warnakan 3/7 daripada bendera.', hint: 'Nombor di bawah ialah semua jalur. Nombor di atas ialah jalur yang diwarnakan.' },
    { kind: 'fraction', parts: 10, target: 6, decimal: true, prompt: 'Satu jalur dibahagi kepada 10 bahagian. Warnakan 0.6 daripada jalur itu.', hint: 'Satu bahagian daripada 10 ialah 0.1.' },
    { kind: 'money', target: 1750, notes: [2000, 1000, 500, 100, 50, 20, 10], prompt: 'Encik Raju bayar RM50 untuk payung berharga RM32.50. Letak baki yang betul di dalam dulang.', hint: 'Kira dari RM32.50 naik ke RM50.' },
  ],
  'm-30': [
    { kind: 'clock', hour: 4, target: 35, prompt: 'Kelas renang mula pukul 4:35. Gerakkan jarum minit.', hint: 'Bilang lima-lima dari nombor 12.' },
    { kind: 'clock', hour: 9, target: 40, prompt: 'Bas tiba pukul 9:10. Bas bertolak setengah jam kemudian. Tunjukkan waktu bas bertolak.', hint: 'Setengah jam ialah 30 minit.' },
    choices('Pilih unit yang paling sesuai.', 'Panjang guna cm atau m. Jisim guna g atau kg. Cecair guna ml atau liter.', [
      ['Panjang sebatang pensel', ['cm', 'm', 'kg'], 'cm', '✏️'],
      ['Jisim seekor kucing', ['g', 'kg', 'liter'], 'kg', '🐈'],
      ['Air dalam baldi', ['ml', 'cm', 'liter'], 'liter', '💧'],
      ['Kicap dalam sudu', ['ml', 'liter', 'g'], 'ml', '🥄'],
    ]),
  ],
  'm-31': [
    choices('Benda ini serupa dengan bentuk 3D yang mana?', 'Bayangkan benda itu. Adakah permukaannya rata atau melengkung?', [
      ['Tong minyak', ['Kon', 'Silinder', 'Kubus'], 'Silinder', '🛢️'],
      ['Dadu', ['Kubus', 'Sfera', 'Piramid'], 'Kubus', '🎲'],
      ['Corong aiskrim', ['Silinder', 'Kuboid', 'Kon'], 'Kon', '🍦'],
    ]),
    choices('Berapakah sisi lurus pada bentuk 2D ini?', 'Kira garis lurus di tepi bentuk. Garis melengkung tidak dikira.', [
      ['Segi tiga', ['0', '3', '4'], '3', 'shape:triangle'],
      ['Bulatan', ['0', '1', '2'], '0', 'shape:circle'],
      ['Segi empat tepat', ['2', '3', '4'], '4', 'shape:rectangle'],
    ]),
    {
      kind: 'adjust',
      draw: 'bars',
      prompt: 'Murid kira kenderaan di depan sekolah: kereta 6, motosikal 4, bas 2. Bina carta palang.',
      hint: 'Tinggi setiap palang mesti sama dengan bilangan kenderaan.',
      params: [param('a', 'Kereta', 0, 8, 0, 1, '🚗'), param('b', 'Motosikal', 0, 8, 0, 1, '🏍️'), param('c', 'Bas', 0, 8, 0, 1, '🚌')],
      read: (v) => `Jumlah kenderaan: ${v.a + v.b + v.c}`,
      done: (v) => v.a === 6 && v.b === 4 && v.c === 2,
      solution: { a: 6, b: 4, c: 2 },
    },
  ],

  // ---- Tahun 3 ----
  'm-32': [
    { kind: 'money', target: 37000, notes: [10000, 5000, 2000, 1000], prompt: 'Sebuah basikal berharga RM370. Letak wang yang tepat di dalam dulang.', hint: 'Mula dengan RM100. Kemudian, guna wang yang lebih kecil.' },
    choices('Kira nilai wang ini.', 'Susun ribu, ratus, puluh dan sa sebaris.', [
      ['RM2 400 + RM1 350', ['RM3 750', 'RM3 650', 'RM4 750'], 'RM3 750'],
      ['RM5 000 − RM1 200', ['RM4 200', 'RM3 800', 'RM4 800'], 'RM3 800'],
      ['RM600 × 4', ['RM1 000', 'RM2 000', 'RM2 400'], 'RM2 400'],
      ['RM900 ÷ 3', ['RM30', 'RM300', 'RM270'], 'RM300'],
    ]),
    choices('Padankan negara dengan mata wangnya.', 'Ingat semula wang yang digunakan di negara jiran.', [
      ['Filipina', ['Baht', 'Peso', 'Dong'], 'Peso', '🇵🇭'],
      ['Vietnam', ['Dong', 'Rupiah', 'Kyat'], 'Dong', '🇻🇳'],
      ['Singapura', ['Ringgit', 'Peso', 'Dolar'], 'Dolar', '🇸🇬'],
    ]),
    choices('Keperluan atau kehendak?', 'Tanya: bolehkah kita hidup dan belajar tanpa benda ini?', [
      ['Beras untuk keluarga', ['Keperluan', 'Kehendak'], 'Keperluan', '🍚'],
      ['Tiket taman tema', ['Keperluan', 'Kehendak'], 'Kehendak', '🎢'],
      ['Ubat demam', ['Keperluan', 'Kehendak'], 'Keperluan', '💊'],
    ]),
  ],
  'm-33': [
    choices('Tukar unit masa.', '1 minit ialah 60 saat. 1 jam ialah 60 minit.', [
      ['2 minit', ['20 saat', '120 saat', '200 saat'], '120 saat', '⏱️'],
      ['3 jam', ['180 minit', '90 minit', '300 minit'], '180 minit', '⏰'],
    ]),
    {
      kind: 'adjust',
      prompt: 'Riben Mei Ling panjangnya 345 cm. Tulis dalam meter dan sentimeter.',
      hint: '1 m ialah 100 cm. Berapa kali 100 ada dalam 345?',
      params: [param('m', 'Meter (m)', 0, 5, 0), param('cm', 'Sentimeter (cm)', 0, 95, 0, 5)],
      read: (v) => `${v.m} m ${v.cm} cm = ${v.m * 100 + v.cm} cm`,
      done: (v) => v.m * 100 + v.cm === 345,
      solution: { m: 3, cm: 45 },
    },
    choices('Tukar unit jisim dan isi padu cecair.', '1 kg ialah 1 000 g. 1 liter ialah 1 000 ml.', [
      ['5 kg', ['50 g', '500 g', '5 000 g'], '5 000 g', '🍉'],
      ['4 liter', ['400 ml', '4 000 ml', '40 ml'], '4 000 ml', '💧'],
      ['1 liter 300 ml', ['1 300 ml', '1 030 ml', '130 ml'], '1 300 ml', '🥛'],
    ]),
  ],
  'm-34': [
    choices('Prisma atau bukan prisma?', 'Prisma ada dua hujung yang sama dan semua permukaannya rata.', [
      ['Kuboid', ['Prisma', 'Bukan prisma'], 'Prisma', '📦'],
      ['Kon', ['Prisma', 'Bukan prisma'], 'Bukan prisma', '🍦'],
      ['Piramid', ['Prisma', 'Bukan prisma'], 'Bukan prisma', 'shape:pyramid'],
      ['Khemah berbentuk segi tiga di dua hujung', ['Prisma', 'Bukan prisma'], 'Prisma', '⛺'],
    ]),
    choices('Berapakah paksi simetri poligon sekata ini?', 'Untuk poligon sekata, bilangan paksi simetri sama dengan bilangan sisi.', [
      ['Pentagon', ['4', '5', '10'], '5', 'shape:pentagon'],
      ['Heksagon', ['6', '3', '8'], '6', 'shape:hexagon'],
      ['Oktagon', ['4', '6', '8'], '8', 'shape:octagon'],
    ]),
    {
      kind: 'adjust',
      draw: 'grid',
      size: 6,
      token: '🐈',
      prompt: 'Bawa kucing ke lajur 4, baris 2.',
      hint: 'Gerak ke kanan dahulu. Kemudian, gerak ke atas.',
      params: [param('x', 'Lajur', 0, 6, 0), param('y', 'Baris', 0, 6, 0)],
      read: (v) => `Lajur ${v.x}, baris ${v.y}`,
      done: (v) => v.x === 4 && v.y === 2,
      solution: { x: 4, y: 2 },
    },
    choices('Carta pai menunjukkan sukan pilihan 40 orang murid. Kira bilangan murid.', 'Carta penuh ialah 40 orang. Bahagi mengikut bahagian carta.', [
      ['Separuh carta: bola sepak', ['10', '20', '40'], '20', '⚽'],
      ['Suku carta: badminton', ['4', '8', '10'], '10', '🏸'],
    ]),
  ],

  // ---- Tingkatan 1 ----
  'm-35': [
    {
      kind: 'adjust',
      draw: 'numberline',
      prompt: 'Suhu di puncak gunung ialah −6 °C. Suhu naik 9 °C. Tunjukkan suhu baharu.',
      hint: 'Mula pada −6. Naik bermaksud bergerak ke kanan.',
      params: [param('n', 'Suhu (°C)', -10, 10, -6)],
      read: (v) => `Suhu: ${v.n} °C`,
      done: (v) => v.n === -6 + 9,
      solution: { n: 3 },
    },
    choices('Integer atau bukan integer?', 'Integer tidak mempunyai bahagian pecahan atau perpuluhan.', [
      ['−8', ['Integer', 'Bukan integer'], 'Integer'],
      ['3/4', ['Integer', 'Bukan integer'], 'Bukan integer'],
      ['0', ['Integer', 'Bukan integer'], 'Integer'],
      ['−2.5', ['Integer', 'Bukan integer'], 'Bukan integer'],
    ]),
  ],
  'm-36': [
    choices('Nombor perdana atau bukan?', 'Nombor perdana ada tepat dua faktor: 1 dan nombor itu sendiri.', [
      ['17', ['Perdana', 'Bukan perdana'], 'Perdana'],
      ['21', ['Perdana', 'Bukan perdana'], 'Bukan perdana'],
      ['1', ['Perdana', 'Bukan perdana'], 'Bukan perdana'],
      ['29', ['Perdana', 'Bukan perdana'], 'Perdana'],
    ]),
    choices('Cari FSTB atau GSTK.', 'FSTB ialah faktor sepunya terbesar. GSTK ialah gandaan sepunya terkecil.', [
      ['FSTB bagi 16 dan 24', ['4', '8', '48'], '8'],
      ['GSTK bagi 4 dan 6', ['2', '12', '24'], '12'],
      ['GSTK bagi 5 dan 8', ['40', '13', '80'], '40'],
    ]),
  ],
  'm-37': [
    {
      kind: 'adjust',
      draw: 'rect',
      prompt: 'Laman berbentuk segi empat sama berluas 144 m². Laraskan panjang sisinya.',
      hint: 'Cari nombor yang apabila didarab dengan dirinya sendiri menjadi 144.',
      params: [param('w', 'Sisi (m)', 1, 15, 5)],
      read: (v) => `Luas = ${v.w}² = ${v.w * v.w} m²`,
      done: (v) => v.w * v.w === 144,
      solution: { w: 12 },
    },
    choices('Nilaikan.', 'Kuasa tiga ialah nombor didarab tiga kali. Punca ialah operasi sebaliknya.', [
      ['∛27', ['3', '9', '13.5'], '3'],
      ['5³', ['15', '25', '125'], '125'],
      ['√81', ['8', '9', '40.5'], '9'],
    ]),
  ],
  'm-38': [
    {
      kind: 'adjust',
      prompt: 'Nisbah sirap kepada air ialah 2 : 5. Farid guna 6 cawan sirap. Laraskan cawan air.',
      hint: '2 menjadi 6 apabila didarab 3. Buat perkara yang sama pada 5.',
      params: [param('b', 'Air (cawan)', 1, 20, 5)],
      read: (v) => `Sirap : Air = 6 : ${v.b}`,
      done: (v) => 6 * 5 === 2 * v.b,
      solution: { b: 15 },
    },
    choices('Kira peratusan dan kadar.', 'Peratus bermaksud daripada 100. Laju ialah jarak dibahagi masa.', [
      ['35% daripada 200', ['35', '70', '165'], '70'],
      ['3/4 sebagai peratus', ['34%', '43%', '75%'], '75%'],
      ['180 km dalam 3 jam', ['60 km/j', '90 km/j', '540 km/j'], '60 km/j'],
    ]),
  ],
  'm-39': [
    choices('Permudahkan ungkapan.', 'Gabungkan sebutan serupa sahaja. Darab setiap sebutan dalam kurungan.', [
      ['4a + 3a − 2a', ['5a', '9a', '5a³'], '5a'],
      ['2(p + 3)', ['2p + 3', '2p + 6', '5p'], '2p + 6'],
      ['6k − k', ['6', '5', '5k'], '5k'],
    ]),
    sequence('Susun langkah untuk mempermudah 3(x + 2) + 2x.', 'Kembangkan kurungan dahulu.', ['3(x + 2) + 2x', '3x + 6 + 2x', '3x + 2x + 6', '5x + 6'], [2, 0, 3, 1]),
  ],
  'm-41': [
    {
      kind: 'adjust',
      draw: 'numberline',
      ray: 1,
      prompt: 'Selesaikan x + 4 > 6. Letak bulatan pada nilai sempadan x.',
      hint: 'Tolak 4 pada kedua-dua belah.',
      params: [param('n', 'Sempadan', -5, 5, 0)],
      read: (v) => `x > ${v.n}`,
      done: (v) => v.n === 6 - 4,
      solution: { n: 2 },
    },
    choices('Selesaikan ketaksamaan.', 'Tanda ketaksamaan bertukar arah apabila didarab atau dibahagi dengan nombor negatif.', [
      ['x − 3 < 5', ['x < 2', 'x < 8', 'x > 8'], 'x < 8'],
      ['2x ≥ 10', ['x ≥ 5', 'x ≤ 5', 'x ≥ 8'], 'x ≥ 5'],
      ['−x < 4', ['x < −4', 'x > −4', 'x > 4'], 'x > −4'],
    ]),
  ],
  'm-42': [
    {
      kind: 'adjust',
      draw: 'angle',
      prompt: 'Dua sudut terletak pada satu garis lurus. Satu sudut ialah 65°. Laraskan sudut y.',
      hint: 'Jumlah sudut pada garis lurus ialah 180°.',
      params: [param('y', 'Sudut y (°)', 5, 175, 90, 5)],
      read: (v) => `65° + ${v.y}° = ${65 + v.y}°`,
      done: (v) => 65 + v.y === 180,
      solution: { y: 115 },
    },
    choices('Cari sudut yang belum diketahui.', 'Fikirkan sama ada dua sudut itu sama atau berjumlah 90° atau 180°.', [
      ['Bertentang bucu dengan 48°', ['42°', '48°', '132°'], '48°'],
      ['Pelengkap bagi 35°', ['55°', '145°', '35°'], '55°'],
      ['Sudut pedalaman garis selari dengan 110°', ['110°', '20°', '70°'], '70°'],
    ]),
  ],
  'm-43': [
    choices('Cari nilai sudut.', 'Jumlah sudut pedalaman segi tiga ialah 180°. Untuk sisi empat, jumlahnya 360°.', [
      ['Sudut ketiga segi tiga: 50°, 60°, ?', ['70°', '110°', '80°'], '70°'],
      ['Sudut keempat sisi empat: 90°, 90°, 100°, ?', ['100°', '80°', '90°'], '80°'],
      ['Sudut pedalaman jika sudut peluaran 120°', ['240°', '120°', '60°'], '60°'],
    ]),
    choices('Kelaskan segi tiga mengikut panjang sisi.', 'Bandingkan ketiga-tiga sisi. Berapa sisi yang sama panjang?', [
      ['5 cm, 5 cm, 5 cm', ['Sama sisi', 'Sama kaki', 'Tidak sama kaki'], 'Sama sisi'],
      ['6 cm, 6 cm, 4 cm', ['Sama sisi', 'Sama kaki', 'Tidak sama kaki'], 'Sama kaki'],
      ['4 cm, 5 cm, 7 cm', ['Sama sisi', 'Sama kaki', 'Tidak sama kaki'], 'Tidak sama kaki'],
    ]),
  ],
  'm-44': [
    {
      kind: 'adjust',
      draw: 'rect',
      prompt: 'Bina kebun segi empat tepat dengan perimeter 26 m dan luas 40 m².',
      hint: 'Panjang tambah lebar ialah separuh perimeter.',
      params: [param('w', 'Panjang (m)', 1, 12, 6), param('h', 'Lebar (m)', 1, 12, 3)],
      read: (v) => `Perimeter = ${2 * (v.w + v.h)} m · Luas = ${v.w * v.h} m²`,
      done: (v) => 2 * (v.w + v.h) === 26 && v.w * v.h === 40,
      solution: { w: 8, h: 5 },
    },
    choices('Cari luas dalam cm².', 'Segi tiga dan lelayang perlu dibahagi 2. Trapezium guna jumlah dua sisi selari.', [
      ['Segi tiga: tapak 14, tinggi 5', ['70', '35', '19'], '35'],
      ['Trapezium: sisi selari 6 dan 10, tinggi 4', ['32', '64', '60'], '32'],
      ['Lelayang: pepenjuru 8 dan 12', ['96', '20', '48'], '48'],
    ]),
  ],
  'm-45': [
    choices('Set S = {2, 4, 6, 8}. Pilih jawapan yang betul.', '∈ bermaksud unsur bagi. n(S) ialah bilangan unsur.', [
      ['6 ? S', ['∈', '∉'], '∈'],
      ['5 ? S', ['∈', '∉'], '∉'],
      ['n(S)', ['4', '8', '20'], '4'],
    ]),
    choices('Set semesta ξ = {1, 2, 3, 4, 5, 6} dan A = {1, 3, 5}.', 'Pelengkap A ialah semua unsur dalam ξ yang tiada dalam A.', [
      ["A′", ['{1, 3, 5}', '{2, 4, 6}', '{ }'], '{2, 4, 6}'],
      ['Subset bagi A', ['{1, 5}', '{1, 2}', '{4}'], '{1, 5}'],
    ]),
  ],
  'm-46': [
    {
      kind: 'adjust',
      draw: 'bars',
      prompt: 'Buku dibaca bulan ini: Aiman 3, Li Na 5, Raj 2. Bina carta palang.',
      hint: 'Tinggi palang ialah kekerapan.',
      params: [param('a', 'Aiman', 0, 8, 0), param('b', 'Li Na', 0, 8, 0), param('c', 'Raj', 0, 8, 0)],
      read: (v) => `Jumlah buku: ${v.a + v.b + v.c}`,
      done: (v) => v.a === 3 && v.b === 5 && v.c === 2,
      solution: { a: 3, b: 5, c: 2 },
    },
    choices('Pilih perwakilan data yang paling sesuai.', 'Fikirkan apa yang mahu ditunjukkan: perubahan, bahagian atau perbandingan.', [
      ['Suhu setiap jam dalam sehari', ['Graf garis', 'Carta pai'], 'Graf garis'],
      ['Pecahan belanjawan keluarga', ['Graf garis', 'Carta pai'], 'Carta pai'],
      ['Bilangan ahli lima kelab', ['Carta palang', 'Graf garis'], 'Carta palang'],
    ]),
  ],
  'm-47': [
    {
      kind: 'adjust',
      draw: 'triangle',
      base: 5,
      prompt: 'Tangga 13 m bersandar pada dinding. Kaki tangga 5 m dari dinding. Cari tinggi yang dicapai.',
      hint: '5² + tinggi² = 13².',
      params: [param('h', 'Tinggi (m)', 1, 15, 6)],
      read: (v) => `5² + ${v.h}² = ${25 + v.h * v.h} (13² = 169)`,
      done: (v) => 25 + v.h * v.h === 169,
      solution: { h: 12 },
    },
    choices('Adakah segi tiga ini bersudut tegak?', 'Kuasa dua sisi terpanjang mesti sama dengan jumlah kuasa dua dua sisi lain.', [
      ['8, 15, 17', ['Ya', 'Tidak'], 'Ya'],
      ['5, 6, 8', ['Ya', 'Tidak'], 'Tidak'],
      ['9, 12, 15', ['Ya', 'Tidak'], 'Ya'],
    ]),
  ],

  // ---- Tingkatan 4 ----
  'm-50': [
    choices('Benar atau palsu?', '“dan” perlu kedua-duanya benar. “atau” perlu sekurang-kurangnya satu benar.', [
      ['5 > 3 dan 4 ialah nombor ganjil', ['Benar', 'Palsu'], 'Palsu'],
      ['5 > 3 atau 4 ialah nombor ganjil', ['Benar', 'Palsu'], 'Benar'],
      ['Semua gandaan 4 ialah nombor genap', ['Benar', 'Palsu'], 'Benar'],
    ]),
    choices('Implikasi asal: “Jika p, maka q”. Padankan jenisnya.', 'Akas menukar tempat. Songsangan menafikan. Kontrapositif buat kedua-duanya.', [
      ['Jika q, maka p', ['Akas', 'Songsangan', 'Kontrapositif'], 'Akas'],
      ['Jika bukan p, maka bukan q', ['Akas', 'Songsangan', 'Kontrapositif'], 'Songsangan'],
      ['Jika bukan q, maka bukan p', ['Akas', 'Songsangan', 'Kontrapositif'], 'Kontrapositif'],
    ]),
  ],
  'm-51': [
    choices('A = {1, 2, 5, 7} dan B = {2, 5, 8}.', '∩ ialah unsur sepunya. ∪ ialah semua unsur tanpa ulangan.', [
      ['A ∩ B', ['{2, 5}', '{1, 7, 8}', '{1, 2, 5, 7, 8}'], '{2, 5}'],
      ['A ∪ B', ['{2, 5}', '{1, 2, 5, 7, 8}', '{1, 7}'], '{1, 2, 5, 7, 8}'],
      ['n(A ∪ B)', ['7', '2', '5'], '5'],
    ]),
    choices('ξ = {1, 2, …, 8}, A = {1, 2, 5, 7} dan B = {2, 5, 8}.', 'Cari hasil dalam kurungan dahulu. Kemudian, cari pelengkapnya.', [
      ['A′', ['{3, 4, 6, 8}', '{3, 4, 6}', '{8}'], '{3, 4, 6, 8}'],
      ['(A ∪ B)′', ['{2, 5}', '{3, 4, 6}', '{1, 7, 8}'], '{3, 4, 6}'],
      ['n((A ∩ B)′)', ['2', '3', '6'], '6'],
    ]),
  ],
  'm-52': [
    choices('Graf dengan bucu A, B, C, D mempunyai tepi AB, AC, BC dan CD.', 'Darjah ialah bilangan tepi yang bertemu pada bucu itu.', [
      ['Darjah bucu C', ['2', '3', '4'], '3'],
      ['Darjah bucu D', ['1', '2', '0'], '1'],
      ['Jumlah semua darjah', ['4', '6', '8'], '8'],
    ]),
    choices('Pokok ialah graf berkait tanpa kitaran.', 'Pokok dengan n bucu mempunyai n − 1 tepi.', [
      ['Tepi bagi pokok dengan 6 bucu', ['5', '6', '7'], '5'],
      ['Tepi AB, BC, CA', ['Pokok', 'Bukan pokok'], 'Bukan pokok'],
      ['Tepi PQ, QR, QS', ['Pokok', 'Bukan pokok'], 'Pokok'],
    ]),
  ],
  'm-53': [
    {
      kind: 'adjust',
      draw: 'grid',
      size: 6,
      prompt: 'Cari satu titik yang memenuhi x ≥ 2, y ≥ x + 1 dan x + y ≤ 6.',
      hint: 'Mula dengan x = 2. Kemudian, cari y yang memenuhi dua syarat lain.',
      params: [param('x', 'x', 0, 6, 0), param('y', 'y', 0, 6, 0)],
      read: (v) => `x ≥ 2 ${v.x >= 2 ? '✓' : '✗'} · y ≥ x + 1 ${v.y >= v.x + 1 ? '✓' : '✗'} · x + y ≤ 6 ${v.x + v.y <= 6 ? '✓' : '✗'}`,
      done: (v) => v.x >= 2 && v.y >= v.x + 1 && v.x + v.y <= 6,
      solution: { x: 2, y: 3 },
    },
    choices('Pilih jenis garis sempadan.', 'Garis padu termasuk titik pada garis. Garis sempang tidak.', [
      ['y > 3x − 2', ['Garis padu', 'Garis sempang'], 'Garis sempang'],
      ['y ≤ x + 4', ['Garis padu', 'Garis sempang'], 'Garis padu'],
      ['x + y < 9', ['Garis padu', 'Garis sempang'], 'Garis sempang'],
    ]),
  ],
  'm-54': [
    {
      kind: 'adjust',
      draw: 'motion',
      prompt: 'Aisyah berbasikal selama 3 jam dengan laju seragam 15 km/j. Bina graf jarak-masa.',
      hint: 'Laju ialah kecerunan graf: jarak dibahagi masa.',
      params: [param('d', 'Jarak (km)', 0, 60, 10, 5), param('t', 'Masa (jam)', 1, 5, 1)],
      read: (v) => `Laju = ${v.d} ÷ ${v.t} = ${Number((v.d / v.t).toFixed(2))} km/j`,
      done: (v) => v.t === 3 && v.d === 15 * v.t,
      solution: { d: 45, t: 3 },
    },
    choices('Tafsir graf gerakan.', 'Semak paksi dahulu: jarak-masa atau laju-masa?', [
      ['Garis mengufuk pada graf jarak-masa', ['Pegun', 'Laju seragam', 'Memecut'], 'Pegun'],
      ['Kecerunan graf laju-masa', ['Jarak', 'Pecutan', 'Masa'], 'Pecutan'],
      ['Luas di bawah graf laju-masa', ['Pecutan', 'Laju', 'Jarak'], 'Jarak'],
    ]),
  ],
  'm-55': [
    choices('Data: 2, 4, 6, 8, 10.', 'Varians ialah purata bagi kuasa dua beza setiap nilai daripada min.', [
      ['Julat', ['8', '10', '5'], '8'],
      ['Min', ['5', '6', '30'], '6'],
      ['Varians', ['6', '8', '40'], '8'],
    ]),
    choices('Setiap nilai data itu ditambah 3. Apakah yang berlaku?', 'Semua nilai bergerak bersama. Adakah jarak antara nilai berubah?', [
      ['Min', ['Bertambah 3', 'Tidak berubah'], 'Bertambah 3'],
      ['Julat', ['Bertambah 3', 'Tidak berubah'], 'Tidak berubah'],
      ['Sisihan piawai', ['Bertambah 3', 'Tidak berubah'], 'Tidak berubah'],
    ]),
  ],
  'm-56': [
    choices('Kira kebarangkalian.', 'Untuk peristiwa tak bersandar, darabkan kedua-dua kebarangkalian.', [
      ['Dadu genap dan syiling kepala', ['1/2', '1/4', '1/6'], '1/4'],
      ['Dadu lebih daripada 4', ['1/3', '1/2', '2/3'], '1/3'],
      ['Dua dadu, kedua-duanya 6', ['1/6', '1/12', '1/36'], '1/36'],
    ]),
    choices('Apakah jenis peristiwa ini?', 'Adakah peristiwa pertama mengubah peluang peristiwa kedua?', [
      ['Ambil dua guli, guli pertama dikembalikan', ['Bersandar', 'Tak bersandar'], 'Tak bersandar'],
      ['Ambil dua guli, guli pertama tidak dikembalikan', ['Bersandar', 'Tak bersandar'], 'Bersandar'],
      ['Satu dadu: dapat 2, atau dapat 5', ['Saling eksklusif', 'Tidak saling eksklusif'], 'Saling eksklusif'],
    ]),
  ],
  'm-57': [
    {
      kind: 'adjust',
      prompt: 'Pendapatan Salmah RM2 800 dan perbelanjaan tetap RM1 500. Bahagikan semua baki. Simpan sekurang-kurangnya RM280.',
      hint: 'Baki selepas perbelanjaan tetap ialah RM1 300.',
      params: [param('v', 'Perbelanjaan tidak tetap (RM)', 0, 1300, 500, 100), param('s', 'Simpanan (RM)', 0, 1300, 0, 100)],
      read: (v) => `Belum dibahagikan: RM${2800 - 1500 - v.v - v.s}`,
      done: (v) => 1500 + v.v + v.s === 2800 && v.s >= 280,
      solution: { v: 900, s: 400 },
    },
    choices('Aset atau liabiliti?', 'Aset menambah nilai milik anda. Liabiliti ialah hutang.', [
      ['Simpanan di bank', ['Aset', 'Liabiliti'], 'Aset'],
      ['Pinjaman kereta', ['Aset', 'Liabiliti'], 'Liabiliti'],
      ['Baki hutang kad kredit', ['Aset', 'Liabiliti'], 'Liabiliti'],
    ]),
  ],

  // ---- Matematik Tambahan Tingkatan 4 ----
  'm-58': [
    sequence('f(x) = 3x + 1 dan g(x) = x − 2. Susun langkah mencari fg(x).', 'Gantikan g(x) ke dalam f.', ['fg(x) = f(g(x))', 'fg(x) = f(x − 2)', 'fg(x) = 3(x − 2) + 1', 'fg(x) = 3x − 5'], [3, 1, 0, 2]),
    choices('f(x) = 3x + 1 dan g(x) = x − 2. Nilaikan.', 'f⁻¹(10) ialah nilai x yang menjadikan f(x) = 10.', [
      ['f(2)', ['6', '7', '9'], '7'],
      ['f⁻¹(10)', ['3', '31', '11/3'], '3'],
      ['gf(1)', ['−2', '2', '4'], '2'],
    ]),
  ],
  'm-59': [
    {
      kind: 'adjust',
      draw: 'parabola',
      prompt: 'y = (x − h)² + k. Laraskan h dan k supaya titik minimum ialah (3, −2).',
      hint: 'Titik minimum bagi bentuk ini ialah (h, k).',
      params: [param('h', 'h', -4, 4, 0), param('k', 'k', -4, 4, 0)],
      read: (v) => `Titik minimum: (${v.h}, ${v.k})`,
      done: (v) => v.h === 3 && v.k === -2,
      solution: { h: 3, k: -2 },
    },
    choices('Guna b² − 4ac untuk menentukan jenis punca.', 'Positif: dua punca berbeza. Sifar: dua punca sama. Negatif: tiada punca nyata.', [
      ['x² + 2x + 5 = 0', ['Dua berbeza', 'Dua sama', 'Tiada nyata'], 'Tiada nyata'],
      ['x² − 6x + 9 = 0', ['Dua berbeza', 'Dua sama', 'Tiada nyata'], 'Dua sama'],
      ['x² − 3x − 4 = 0', ['Dua berbeza', 'Dua sama', 'Tiada nyata'], 'Dua berbeza'],
    ]),
  ],
  'm-60': [
    {
      kind: 'adjust',
      prompt: 'Cari x dan y yang memenuhi x + y = 7 dan xy = 12.',
      hint: 'Cari dua nombor yang jumlahnya 7. Semak hasil darabnya.',
      params: [param('x', 'x', 0, 10, 1), param('y', 'y', 0, 10, 1)],
      read: (v) => `x + y = ${v.x + v.y} · xy = ${v.x * v.y}`,
      done: (v) => v.x + v.y === 7 && v.x * v.y === 12,
      solution: { x: 3, y: 4 },
    },
    sequence('Susun langkah menyelesaikan y = x + 1 dan x² + y² = 13.', 'Gantikan persamaan linear ke dalam persamaan tak linear.', ['x² + (x + 1)² = 13', '2x² + 2x − 12 = 0', 'x² + x − 6 = 0', '(x + 3)(x − 2) = 0', 'x = −3 atau x = 2'], [3, 0, 4, 2, 1]),
  ],
  'm-61': [
    choices('Nilaikan atau permudahkan.', 'Darab dengan asas sama: tambah indeks. log₃ 81 bertanya: 3 kuasa berapa ialah 81?', [
      ['3⁴ × 3²', ['3⁶', '3⁸', '9⁶'], '3⁶'],
      ['log₃ 81', ['3', '4', '27'], '4'],
      ['√50', ['2√5', '5√2', '25√2'], '5√2'],
    ]),
    sequence('Susun langkah menilai log₅ 50 − log₅ 2.', 'Tolak logaritma bermaksud membahagi.', ['log₅ 50 − log₅ 2', 'log₅ (50 ÷ 2)', 'log₅ 25', '2'], [2, 0, 3, 1]),
  ],
  'm-62': [
    {
      kind: 'adjust',
      prompt: 'Bina janjang aritmetik dengan sebutan pertama 6 dan sebutan kelima 26.',
      hint: 'T₅ = a + 4d.',
      params: [param('a', 'Sebutan pertama (a)', 1, 10, 1), param('d', 'Beza sepunya (d)', 1, 10, 1)],
      read: (v) => [0, 1, 2, 3, 4].map((i) => v.a + i * v.d).join(', '),
      done: (v) => v.a === 6 && v.a + 4 * v.d === 26,
      solution: { a: 6, d: 5 },
    },
    choices('Janjang geometri 5, 10, 20, …', 'Tₙ = arⁿ⁻¹. Bahagi satu sebutan dengan sebutan sebelumnya untuk mencari r.', [
      ['Nisbah sepunya r', ['2', '5', '10'], '2'],
      ['T₅', ['40', '80', '160'], '80'],
      ['S₃', ['20', '30', '35'], '35'],
    ]),
  ],
  'm-63': [
    choices('Apakah paksi untuk mendapatkan garis lurus?', 'Tulis persamaan sebagai Y = mX + c. X tidak boleh mengandungi pemalar.', [
      ['y = ax³ + b: paksi-X', ['x', 'x³', 'ax³'], 'x³'],
      ['y = a/x + b: paksi-X', ['1/x', 'x', 'a'], '1/x'],
      ['y = abˣ: paksi-Y', ['y', 'log y', 'log x'], 'log y'],
    ]),
    sequence('Susun langkah menukar y = abˣ kepada bentuk linear.', 'Ambil logaritma pada kedua-dua belah.', ['y = abˣ', 'log y = log (abˣ)', 'log y = log a + log bˣ', 'log y = (log b)x + log a'], [1, 3, 0, 2]),
  ],
  'm-64': [
    {
      kind: 'adjust',
      draw: 'grid',
      size: 8,
      marks: [['A', 1, 2], ['M', 4, 3]],
      prompt: 'A(1, 2) ialah satu hujung tembereng AB. Titik tengahnya M(4, 3). Gerakkan titik ke B.',
      hint: 'Dari A ke M, gerak 3 ke kanan dan 1 ke atas. Ulang sekali lagi.',
      params: [param('x', 'x', 0, 8, 0), param('y', 'y', 0, 8, 0)],
      read: (v) => `B(${v.x}, ${v.y}) · Titik tengah (${(1 + v.x) / 2}, ${(2 + v.y) / 2})`,
      done: (v) => (1 + v.x) / 2 === 4 && (2 + v.y) / 2 === 3,
      solution: { x: 7, y: 4 },
    },
    choices('Cari kecerunan atau jarak.', 'Garis selari: kecerunan sama. Garis serenjang: hasil darab kecerunan ialah −1.', [
      ['Kecerunan melalui (0, 1) dan (2, 7)', ['3', '4', '1/3'], '3'],
      ['Kecerunan serenjang dengan garis berkecerunan 2', ['2', '−2', '−1/2'], '−1/2'],
      ['Jarak dari (0, 0) ke (6, 8)', ['14', '10', '100'], '10'],
    ]),
  ],
  'm-65': [
    {
      kind: 'adjust',
      draw: 'vector',
      first: [2, 1],
      prompt: 'a = 2i + j. Laraskan b supaya a + b = 5i + 4j.',
      hint: 'Tambah komponen i dengan i, dan j dengan j.',
      params: [param('x', 'Komponen i bagi b', 0, 5, 0), param('y', 'Komponen j bagi b', 0, 5, 0)],
      read: (v) => `a + b = ${2 + v.x}i + ${1 + v.y}j`,
      done: (v) => 2 + v.x === 5 && 1 + v.y === 4,
      solution: { x: 3, y: 3 },
    },
    choices('Nilaikan vektor.', 'Magnitud guna Teorem Pythagoras. Darab skalar pada setiap komponen.', [
      ['|3i + 4j|', ['5', '7', '25'], '5'],
      ['2(i − 3j)', ['2i − 3j', '2i − 6j', 'i − 6j'], '2i − 6j'],
      ['(4i + j) − (i + 3j)', ['3i − 2j', '5i + 4j', '3i + 2j'], '3i − 2j'],
    ]),
  ],
  'm-66': [
    choices('Pilih petua yang sesuai untuk langkah pertama.', 'Petua sinus perlukan satu pasangan sisi dan sudut bertentangan.', [
      ['Diberi dua sudut dan satu sisi', ['Petua sinus', 'Petua kosinus'], 'Petua sinus'],
      ['Diberi tiga sisi', ['Petua sinus', 'Petua kosinus'], 'Petua kosinus'],
      ['Diberi dua sisi dan sudut kandung', ['Petua sinus', 'Petua kosinus'], 'Petua kosinus'],
    ]),
    sequence('b = 5, c = 8 dan A = 60°. Susun langkah mencari a.', 'Guna a² = b² + c² − 2bc kos A.', ['a² = 5² + 8² − 2(5)(8) kos 60°', 'a² = 89 − 40', 'a² = 49', 'a = 7'], [2, 3, 0, 1]),
  ],
  'm-67': [
    {
      kind: 'adjust',
      prompt: 'Harga beg pada tahun asas ialah RM50. Laraskan harga sekarang supaya nombor indeks ialah 130.',
      hint: 'Nombor indeks = harga sekarang ÷ harga asas × 100.',
      params: [param('p', 'Harga sekarang (RM)', 40, 80, 50, 5)],
      read: (v) => `Nombor indeks = ${v.p} ÷ 50 × 100 = ${v.p * 2}`,
      done: (v) => v.p * 2 === 130,
      solution: { p: 65 },
    },
    choices('Tafsir nombor indeks.', 'Indeks gubahan = jumlah (indeks × pemberat) ÷ jumlah pemberat.', [
      ['Indeks 85', ['Turun 15%', 'Naik 85%', 'Turun 85%'], 'Turun 15%'],
      ['Indeks 100', ['Naik 100%', 'Tiada perubahan'], 'Tiada perubahan'],
      ['Indeks 120 (pemberat 3) dan 110 (pemberat 2)', ['115', '116', '230'], '116'],
    ]),
  ],

  // ---- Tahun 1, Jilid 2 ----
  'm-68': [
    { kind: 'fraction', parts: 2, target: 1, prompt: 'Roti dipotong kepada 2 bahagian sama besar. Warnakan satu perdua.', hint: 'Satu perdua ialah 1 daripada 2 bahagian.' },
    { kind: 'fraction', parts: 4, target: 3, prompt: 'Kain ada 4 petak sama besar. Warnakan tiga perempat.', hint: 'Tiga perempat ialah 3 daripada 4 petak.' },
  ],
  'm-69': [
    { kind: 'money', target: 80, notes: [50, 20, 10], prompt: 'Harga gula-gula 80 sen. Letak syiling yang cukup di dalam dulang.', hint: 'Mula dengan 50 sen.' },
    { kind: 'money', target: 700, notes: [500, 100], prompt: 'Harga buku cerita RM7. Letak wang yang tepat.', hint: 'Mula dengan RM5. Berapa lagi untuk sampai RM7?' },
  ],
  'm-70': [
    { kind: 'clock', hour: 8, target: 30, prompt: 'Aina sarapan pukul 8:30. Gerakkan jarum minit.', hint: 'Setengah jam: jarum panjang di nombor 6.' },
    choices('Apakah yang datang selepas ini?', 'Sebut nama hari atau bulan mengikut turutan.', [
      ['Selasa', ['Isnin', 'Rabu', 'Jumaat'], 'Rabu', '📅'],
      ['Ogos', ['Julai', 'Oktober', 'September'], 'September', '📅'],
    ]),
  ],
  'm-71': [
    choices('Yang manakah lebih berat?', 'Bayangkan kamu mengangkat kedua-duanya.', [
      ['Tembikai atau strawberi', ['Tembikai', 'Strawberi'], 'Tembikai', '🍉🍓'],
      ['Belon atau buku', ['Belon', 'Buku'], 'Buku', '🎈📕'],
    ]),
    choices('Bekas manakah boleh menyimpan lebih banyak air?', 'Bekas yang lebih besar boleh menyimpan lebih banyak air.', [
      ['Cawan atau tab mandi', ['Cawan', 'Tab mandi'], 'Tab mandi', '🛁'],
      ['Sudu atau gelas', ['Sudu', 'Gelas'], 'Gelas', '🥛'],
    ]),
  ],
  'm-72': [
    choices('Benda ini berbentuk apa?', 'Lihat permukaannya: rata atau melengkung?', [
      ['Bola', ['Sfera', 'Kubus', 'Kon'], 'Sfera', '⚽'],
      ['Kotak hadiah', ['Kon', 'Kuboid', 'Sfera'], 'Kuboid', '🎁'],
    ]),
    choices('Berapakah bucu pada bentuk ini?', 'Bucu ialah penjuru yang tajam.', [
      ['Segi tiga', ['2', '3', '4'], '3', 'shape:triangle'],
      ['Segi empat tepat', ['3', '4', '5'], '4', 'shape:rectangle'],
      ['Bulatan', ['0', '1', '2'], '0', 'shape:circle'],
    ]),
  ],
  'm-73': [
    {
      kind: 'adjust',
      draw: 'bars',
      prompt: 'Kawan-kawan pilih buah: epal 5, pisang 3, anggur 4. Bina piktograf.',
      hint: 'Satu gambar mewakili satu orang.',
      params: [param('a', 'Epal', 0, 8, 0, 1, '🍎'), param('b', 'Pisang', 0, 8, 0, 1, '🍌'), param('c', 'Anggur', 0, 8, 0, 1, '🍇')],
      read: (v) => `Jumlah kawan: ${v.a + v.b + v.c}`,
      done: (v) => v.a === 5 && v.b === 3 && v.c === 4,
      solution: { a: 5, b: 3, c: 4 },
    },
  ],

  // ---- Tahun 2, Jilid 1 ----
  'm-74': [
    {
      kind: 'adjust',
      prompt: 'Bina nombor 527 dengan ratus, puluh dan sa.',
      hint: 'Digit pertama ialah ratus.',
      params: [param('h', 'Ratus', 0, 9, 0), param('t', 'Puluh', 0, 9, 0), param('o', 'Sa', 0, 9, 0)],
      read: (v) => `${v.h * 100} + ${v.t * 10} + ${v.o} = ${v.h * 100 + v.t * 10 + v.o}`,
      done: (v) => v.h * 100 + v.t * 10 + v.o === 527,
      solution: { h: 5, t: 2, o: 7 },
    },
    choices('Yang manakah lebih besar?', 'Bandingkan ratus dahulu, kemudian puluh.', [
      ['634 atau 643', ['634', '643'], '643', '🔢'],
      ['908 atau 890', ['908', '890'], '908', '🔢'],
    ]),
  ],
  'm-75': [
    choices('Kira jawapannya.', 'Mula dari sa. Kumpul semula jika perlu.', [
      ['128 + 245', ['363', '373', '383'], '373', '➕'],
      ['460 − 135', ['325', '335', '315'], '325', '➖'],
      ['600 − 250', ['450', '350', '340'], '350', '➖'],
    ]),
    sequence('Susun langkah mengira 367 + 215.', 'Tambah dari kanan ke kiri.', ['7 + 5 = 12', 'Tulis 2, kumpul 1 puluh', '1 + 6 + 1 = 8 puluh', '3 + 2 = 5 ratus', 'Jawapan 582'], [3, 1, 4, 0, 2]),
  ],
  'm-76': [
    blocks(24, '🍪', 'Ada 4 pinggan. Setiap pinggan ada 6 biskut. Bina jumlah biskut.', '4 × 6 bermaksud 6 + 6 + 6 + 6.'),
    choices('Kongsi sama banyak.', 'Guna sifir darab yang sepadan.', [
      ['18 epal untuk 3 orang', ['5', '6', '9'], '6', '🍎'],
      ['35 guli untuk 5 orang', ['7', '6', '8'], '7', '🔵'],
    ]),
  ],

  // ---- Tahun 3, Jilid 1 ----
  'm-77': [
    {
      kind: 'adjust',
      prompt: 'Bina nombor empat ribu tiga ratus enam.',
      hint: 'Tiada puluh. Biarkan puluh pada 0.',
      params: [param('k', 'Ribu', 0, 9, 0), param('h', 'Ratus', 0, 9, 0), param('t', 'Puluh', 0, 9, 0), param('o', 'Sa', 0, 9, 0)],
      read: (v) => `Nombor: ${v.k * 1000 + v.h * 100 + v.t * 10 + v.o}`,
      done: (v) => v.k * 1000 + v.h * 100 + v.t * 10 + v.o === 4306,
      solution: { k: 4, h: 3, t: 0, o: 6 },
    },
    choices('Bundarkan kepada ribu terdekat.', 'Lihat digit ratus. 5 atau lebih, naik.', [
      ['2 380', ['2 000', '3 000'], '2 000', '🎯'],
      ['8 610', ['8 000', '9 000'], '9 000', '🎯'],
    ]),
  ],
  'm-78': [
    choices('Kira jawapannya.', 'Anggar dahulu. Kemudian, kira dari kanan.', [
      ['3 250 + 1 480', ['4 630', '4 730', '4 830'], '4 730', '➕'],
      ['6 000 − 1 750', ['4 250', '5 250', '4 350'], '4 250', '➖'],
    ]),
    sequence('Susun langkah mencari p dalam p + 640 = 900.', 'Songsang bagi tambah ialah tolak.', ['p + 640 = 900', 'p = 900 − 640', 'p = 260', 'Semak: 260 + 640 = 900'], [2, 0, 3, 1]),
  ],
  'm-79': [
    choices('Kira hasil darab atau bahagi.', 'Darab dengan 10 atau 100 menambah sifar di hujung.', [
      ['213 × 3', ['639', '629', '216'], '639', '✖️'],
      ['56 × 100', ['560', '5 600', '56 000'], '5 600', '✖️'],
      ['848 ÷ 4', ['212', '221', '202'], '212', '➗'],
    ]),
    blocks(75, '🌱', 'Ada 5 baris. Setiap baris ada 15 anak pokok. Bina jumlah anak pokok.', '5 × 10 = 50 dan 5 × 5 = 25.'),
  ],
  'm-80': [
    { kind: 'fraction', parts: 8, target: 4, prompt: 'Warnakan bahagian yang setara dengan 1/2.', hint: 'Separuh daripada 8 petak.' },
    choices('Padankan nilai yang sama.', 'Peratus bermaksud daripada seratus.', [
      ['25/100', ['25%', '2.5%', '75%'], '25%', '💯'],
      ['0.9', ['9%', '90%', '19%'], '90%', '💯'],
      ['3/5 − 1/5', ['2/5', '2/0', '4/5'], '2/5', '🍰'],
    ]),
  ],

  // ---- Tingkatan 5 ----
  'm-81': [
    {
      kind: 'adjust',
      prompt: 'y ∝ x dan y = 20 apabila x = 4. Laraskan y apabila x = 7.',
      hint: 'Cari k = y ÷ x dahulu.',
      params: [param('y', 'y', 0, 60, 20, 5)],
      read: (v) => `y ÷ x = ${v.y} ÷ 7 = ${Number((v.y / 7).toFixed(2))}`,
      done: (v) => v.y === 7 * (20 / 4),
      solution: { y: 35 },
    },
    choices('Apakah jenis ubahan ini?', 'Adakah kedua-dua kuantiti naik bersama?', [
      ['Jarak dan masa pada laju tetap', ['Langsung', 'Songsang'], 'Langsung'],
      ['Bilangan paip dan masa mengisi tangki', ['Langsung', 'Songsang'], 'Songsang'],
      ['xy = 30', ['Langsung', 'Songsang'], 'Songsang'],
    ]),
  ],
  'm-82': [
    {
      kind: 'adjust',
      prompt: 'Laraskan k supaya matriks [k 4 ; 3 2] tidak mempunyai matriks songsang.',
      hint: 'Penentu ad − bc mesti sama dengan 0.',
      params: [param('k', 'k', 0, 10, 0)],
      read: (v) => `Penentu = ${v.k} × 2 − 4 × 3 = ${v.k * 2 - 12}`,
      done: (v) => v.k * 2 - 12 === 0,
      solution: { k: 6 },
    },
    choices('Bolehkah matriks ini didarab? Pilih peringkat hasilnya.', 'Lajur matriks pertama mesti sama dengan baris matriks kedua.', [
      ['(2 × 2)(2 × 1)', ['2 × 1', '2 × 2', 'Tidak boleh'], '2 × 1'],
      ['(1 × 3)(2 × 3)', ['1 × 3', '2 × 3', 'Tidak boleh'], 'Tidak boleh'],
    ]),
  ],
  'm-83': [
    {
      kind: 'adjust',
      prompt: 'Nilai boleh insurans RM300 000 dengan ko-insurans 80%. Laraskan jumlah insurans minimum.',
      hint: '80% × RM300 000.',
      params: [param('i', 'Insurans (RM ribu)', 100, 300, 100, 20)],
      read: (v) => `RM${v.i} 000 ialah ${Number(((v.i / 300) * 100).toFixed(1))}% daripada nilai rumah`,
      done: (v) => v.i * 100 === 300 * 80,
      solution: { i: 240 },
    },
    choices('Padankan istilah insurans.', 'Siapa membayar siapa?', [
      ['Bayaran kepada syarikat insurans', ['Premium', 'Pampasan', 'Deduktibel'], 'Premium'],
      ['Bahagian kerugian yang ditanggung sendiri', ['Premium', 'Pampasan', 'Deduktibel'], 'Deduktibel'],
      ['Bayaran kepada pemegang polisi', ['Premium', 'Pampasan', 'Deduktibel'], 'Pampasan'],
    ]),
  ],
  'm-84': [
    sequence('Susun langkah mengira cukai pendapatan.', 'Cari pendapatan bercukai sebelum menggunakan kadar.', ['Jumlahkan semua pendapatan', 'Tolak pengecualian dan pelepasan', 'Kira cukai mengikut kadar', 'Tolak rebat'], [2, 0, 3, 1]),
    choices('Cukai apakah ini?', 'Fikirkan siapa yang mengutip cukai itu.', [
      ['Dibayar kepada majlis perbandaran untuk rumah', ['Cukai pintu', 'Cukai jalan', 'Cukai pendapatan'], 'Cukai pintu'],
      ['Diperlukan untuk memandu kereta', ['Cukai tanah', 'Cukai jalan', 'Cukai pintu'], 'Cukai jalan'],
      ['Dibayar kepada kerajaan negeri untuk tanah', ['Cukai jalan', 'Cukai pendapatan', 'Cukai tanah'], 'Cukai tanah'],
    ]),
  ],
  'm-85': [
    {
      kind: 'adjust',
      prompt: 'Luas objek 3 cm² dan luas imej 48 cm². Laraskan faktor skala positif k.',
      hint: 'Luas imej = k² × luas objek.',
      params: [param('k', 'k', 1, 8, 1)],
      read: (v) => `Luas imej = ${v.k}² × 3 = ${v.k * v.k * 3} cm²`,
      done: (v) => v.k * v.k * 3 === 48,
      solution: { k: 4 },
    },
    choices('Adakah pasangan ini pasti kongruen?', 'Kongruen bermaksud bentuk dan saiz sama.', [
      ['Segi tiga dengan tiga sisi sepadan sama', ['Ya', 'Tidak'], 'Ya'],
      ['Segi tiga dengan tiga sudut sepadan sama', ['Ya', 'Tidak'], 'Tidak'],
      ['Objek dan imejnya di bawah putaran', ['Ya', 'Tidak'], 'Ya'],
    ]),
  ],
  'm-86': [
    {
      kind: 'adjust',
      prompt: 'Laraskan a, b dan c supaya y = a sin bx + c mempunyai maksimum 5, minimum 1 dan tempoh 180°.',
      hint: 'a ialah separuh beza maksimum dan minimum. c ialah nilai tengahnya.',
      params: [param('a', 'a', 1, 5, 1), param('b', 'b', 1, 4, 1), param('c', 'c', -3, 5, 0)],
      read: (v) => `Maks ${v.c + v.a} · Min ${v.c - v.a} · Tempoh ${360 / v.b}°`,
      done: (v) => v.c + v.a === 5 && v.c - v.a === 1 && 360 / v.b === 180,
      solution: { a: 2, b: 2, c: 3 },
    },
    choices('Positif atau negatif?', 'I: semua. II: sin. III: tan. IV: kos.', [
      ['sin 200°', ['Positif', 'Negatif'], 'Negatif'],
      ['tan 225°', ['Positif', 'Negatif'], 'Positif'],
      ['kos 310°', ['Positif', 'Negatif'], 'Positif'],
    ]),
  ],
  'm-87': [
    {
      kind: 'adjust',
      draw: 'bars',
      prompt: 'Kekerapan longgokan ialah 3, 7, 9. Bina kekerapan setiap kelas.',
      hint: 'Tolak kekerapan longgokan sebelumnya.',
      params: [param('a', '1-10', 0, 8, 0), param('b', '11-20', 0, 8, 0), param('c', '21-30', 0, 8, 0)],
      read: (v) => `Longgokan: ${v.a}, ${v.a + v.b}, ${v.a + v.b + v.c}`,
      done: (v) => v.a === 3 && v.b === 4 && v.c === 2,
      solution: { a: 3, b: 4, c: 2 },
    },
    choices('Σf = 20, Σfx = 100 dan Σfx² = 580.', 'Varians = Σfx² ÷ Σf − min².', [
      ['Min', ['5', '20', '29'], '5'],
      ['Varians', ['24', '4', '29'], '4'],
      ['Sisihan piawai', ['4', '16', '2'], '2'],
    ]),
  ],
  'm-88': [
    sequence('Susun proses pemodelan matematik.', 'Fahami masalah dahulu. Laporan ialah yang terakhir.', ['Kenal pasti masalah', 'Buat andaian dan pilih pemboleh ubah', 'Bina model dan selesaikan', 'Sahkan dengan situasi sebenar', 'Laporkan dapatan'], [3, 0, 4, 2, 1]),
    choices('Pilih model yang sesuai.', 'Tambah jumlah sama, atau darab faktor sama?', [
      ['Bil air: caj tetap dan kadar seunit', ['Linear', 'Kuadratik', 'Eksponen'], 'Linear'],
      ['Bola dilambung ke atas lalu jatuh', ['Linear', 'Kuadratik', 'Eksponen'], 'Kuadratik'],
      ['Populasi menjadi dua kali ganda setiap hari', ['Linear', 'Kuadratik', 'Eksponen'], 'Eksponen'],
    ]),
  ],

  // ---- Matematik Tambahan Tingkatan 5 ----
  'm-89': [
    {
      kind: 'adjust',
      prompt: 'Sektor berjejari 6 cm mempunyai luas 27 cm². Laraskan sudut θ.',
      hint: 'Luas = ½r²θ.',
      params: [param('d', 'θ (persepuluh radian)', 1, 30, 5)],
      read: (v) => `θ = ${(v.d / 10).toFixed(1)} rad · Luas = ${Number((1.8 * v.d).toFixed(1))} cm²`,
      done: (v) => v.d * 18 === 270,
      solution: { d: 15 },
    },
    choices('Tukarkan unit sudut.', 'π rad ialah 180°.', [
      ['90°', ['π/2', 'π/4', '2π'], 'π/2'],
      ['π/6', ['60°', '30°', '45°'], '30°'],
    ]),
  ],
  'm-90': [
    sequence('Susun langkah mencari titik maksimum y = 8x − x².', 'Titik pusingan berlaku apabila dy/dx = 0.', ['dy/dx = 8 − 2x', '8 − 2x = 0', 'x = 4', 'y = 16', 'd²y/dx² = −2, maka maksimum'], [2, 4, 0, 3, 1]),
    choices('Bezakan terhadap x.', 'Darab dengan kuasa. Kurangkan kuasa sebanyak 1.', [
      ['x⁵', ['5x⁴', 'x⁴', '5x⁵'], '5x⁴'],
      ['(3x + 2)²', ['2(3x + 2)', '6(3x + 2)', '9x²'], '6(3x + 2)'],
      ['7', ['7', '7x', '0'], '0'],
    ]),
  ],
  'm-91': [
    choices('Kamirkan. Pemalar c sudah diabaikan.', 'Tambah 1 pada kuasa, kemudian bahagi dengan kuasa baharu.', [
      ['4x', ['2x²', '4x²', '4'], '2x²'],
      ['9x²', ['18x', '3x³', '9x³'], '3x³'],
      ['5', ['0', '5', '5x'], '5x'],
    ]),
    {
      kind: 'adjust',
      prompt: 'Laraskan had atas b supaya ∫2x dx dari 0 hingga b ialah 25.',
      hint: 'Kamiran 2x ialah x².',
      params: [param('b', 'b', 0, 8, 0)],
      read: (v) => `Luas = ${v.b}² = ${v.b * v.b} unit²`,
      done: (v) => v.b * v.b === 25,
      solution: { b: 5 },
    },
  ],
  'm-92': [
    choices('Pilih atur atau gabungan?', 'Adakah susunan penting?', [
      ['Kod PIN 4 digit', ['Pilih atur', 'Gabungan'], 'Pilih atur'],
      ['Memilih 5 ahli pasukan', ['Pilih atur', 'Gabungan'], 'Gabungan'],
      ['Susunan 6 buku di rak', ['Pilih atur', 'Gabungan'], 'Pilih atur'],
    ]),
    choices('Nilaikan.', 'n! ialah hasil darab dari n hingga 1.', [
      ['4!', ['24', '16', '10'], '24'],
      ['⁶P₂', ['15', '30', '12'], '30'],
      ['⁵C₃', ['60', '15', '10'], '10'],
    ]),
  ],
  'm-93': [
    {
      kind: 'adjust',
      prompt: 'X ~ B(n, 0.3). Laraskan n supaya min ialah 12.',
      hint: 'Min = np.',
      params: [param('n', 'n', 10, 60, 10, 5)],
      read: (v) => `Min = ${v.n} × 0.3 = ${Number((v.n * 0.3).toFixed(1))}`,
      done: (v) => v.n * 3 === 120,
      solution: { n: 40 },
    },
    choices('X bertaburan normal dengan μ = 50 dan σ = 10. Cari skor-z.', 'Z = (X − μ)/σ.', [
      ['X = 65', ['1.5', '15', '6.5'], '1.5'],
      ['X = 50', ['1', '0', '5'], '0'],
      ['X = 30', ['2', '−20', '−2'], '−2'],
    ]),
  ],
  'm-94': [
    choices('Lengkapkan identiti.', 'Mula dengan sin² A + kos² A = 1.', [
      ['1 − kos² A', ['sin² A', 'tan² A', 'sek² A'], 'sin² A'],
      ['1 + tan² A', ['kosek² A', 'sek² A', 'kot² A'], 'sek² A'],
      ['2 sin A kos A', ['kos 2A', 'sin 2A', 'tan 2A'], 'sin 2A'],
    ]),
    sequence('Susun langkah menyelesaikan 2 kos x + 1 = 0 bagi 0° ≤ x ≤ 360°.', 'Asingkan kos x dahulu.', ['kos x = −1/2', 'Sudut rujukan 60°', 'kos negatif di sukuan II dan III', 'x = 120°, 240°'], [2, 0, 3, 1]),
  ],
  'm-95': [
    {
      kind: 'adjust',
      draw: 'grid',
      size: 8,
      prompt: 'Maksimumkan k = 3x + 4y dengan x + y ≤ 8 dan y ≤ 5. Gerakkan titik ke penyelesaian.',
      hint: 'Uji bucu rantau: (8, 0), (3, 5) dan (0, 5).',
      params: [param('x', 'x', 0, 8, 0), param('y', 'y', 0, 8, 0)],
      read: (v) => `k = ${3 * v.x + 4 * v.y} · x + y ≤ 8 ${v.x + v.y <= 8 ? '✓' : '✗'} · y ≤ 5 ${v.y <= 5 ? '✓' : '✗'}`,
      done: (v) => v.x === 3 && v.y === 5,
      solution: { x: 3, y: 5 },
    },
    choices('Tulis sebagai ketaksamaan.', 'Selebih-lebihnya: ≤. Sekurang-kurangnya: ≥.', [
      ['x sekurang-kurangnya 10', ['x ≥ 10', 'x ≤ 10', 'x > 10'], 'x ≥ 10'],
      ['y selebih-lebihnya tiga kali x', ['y ≥ 3x', 'y ≤ 3x', 'x ≤ 3y'], 'y ≤ 3x'],
    ]),
  ],
  'm-96': [
    choices('Bagaimanakah kita mencarinya?', 'Sesaran ke halaju ke pecutan: bezakan. Arah sebaliknya: kamirkan.', [
      ['Halaju daripada sesaran', ['Bezakan', 'Kamirkan'], 'Bezakan'],
      ['Sesaran daripada halaju', ['Bezakan', 'Kamirkan'], 'Kamirkan'],
      ['Pecutan daripada halaju', ['Bezakan', 'Kamirkan'], 'Bezakan'],
    ]),
    {
      kind: 'adjust',
      prompt: 's = 12t − t². Laraskan masa apabila zarah berhenti seketika.',
      hint: 'v = ds/dt = 12 − 2t.',
      params: [param('t', 't (s)', 0, 12, 0)],
      read: (v) => `v = ${12 - 2 * v.t} m/s · s = ${12 * v.t - v.t * v.t} m`,
      done: (v) => 12 - 2 * v.t === 0,
      solution: { t: 6 },
    },
  ],
};

export function initActivity(problem) {
  switch (problem.kind) {
    case 'blocks':
      return [0, 0];
    case 'fraction':
      return Array(problem.parts).fill(false);
    case 'clock':
      return 0;
    case 'choices':
      return problem.items.map(() => null);
    case 'adjust':
      return Object.fromEntries(problem.params.map((p) => [p.key, p.start]));
    default: // money, sequence
      return [];
  }
}

export function isActivitySolved(problem, value) {
  switch (problem.kind) {
    case 'blocks':
      return value[0] * 10 + value[1] === problem.target;
    case 'fraction':
      return value.filter(Boolean).length === problem.target;
    case 'money':
      return value.reduce((sum, sen) => sum + sen, 0) === problem.target;
    case 'clock':
      return value === problem.target;
    case 'choices':
      return problem.items.every((item, i) => value[i] === item.answer);
    case 'sequence':
      return value.length === problem.steps.length && value.every((step, i) => step === i);
    case 'adjust':
      return problem.done(value);
    default:
      return false;
  }
}
