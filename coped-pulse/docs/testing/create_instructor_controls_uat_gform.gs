/**
 * CoPED PULSE · UAT form for the instructor controls (EN / BM)
 *
 * How to use:
 * 1. Open https://script.new in your browser (signed into Google).
 * 2. Paste this entire file into Code.gs and click Save.
 * 3. Select a function in the toolbar and click Run:
 *    - `updateInstructorControlsUatForm` changes the form made on 30 Dec 2026 and keeps its link.
 *    - `createInstructorControlsUatForm` makes a new form with a new link.
 * 4. Authorize once when prompted, then check Execution Log for the
 *    Edit URL and the link for testers. Open the link yourself first.
 *
 * Before a tester starts:
 * - App: install the test APK. Instructor and learner tests must use the SAME phone.
 * - Website: open the test website on your laptop. You sign in to the
 *   instructor account and the demo learner account for the tester.
 * - The form does not collect email addresses.
 */

function createInstructorControlsUatForm() {
  fillUatForm(FormApp.create('CoPED PULSE · UAT Test Form / Borang Ujian UAT', true));
}

/** Rebuilds the questions in the existing form. Stops if anyone has answered, because deleting questions loses their answers. */
function updateInstructorControlsUatForm() {
  var form = FormApp.openById('1lIen1oCfUDQkAJqctEkWTzNM7ZaNutxbK91Dy7FgPoA');
  var answers = form.getResponses().length;
  if (answers > 0) {
    throw new Error('Nothing was changed: this form already has ' + answers + ' answer(s). Run createInstructorControlsUatForm instead.');
  }
  // Remove the links between pages first, so no question points to a page that is being deleted.
  form.getItems(FormApp.ItemType.MULTIPLE_CHOICE).forEach(function (item) {
    item.asMultipleChoiceItem().setChoiceValues(['-']);
  });
  form.getItems(FormApp.ItemType.PAGE_BREAK).forEach(function (item) {
    item.asPageBreakItem().setGoToPage(FormApp.PageNavigationType.CONTINUE);
  });
  for (var i = form.getItems().length - 1; i >= 0; i--) {
    form.deleteItem(i);
  }
  fillUatForm(form);
}

function fillUatForm(form) {
  form.setDescription(
    'Thank you for testing CoPED PULSE. Follow each step, then choose Pass, Fail or Could not test. ' +
    'Choose Pass only if you did every step yourself. If you skipped a step, choose Could not test. That answer helps us too. ' +
    'You cannot break anything, and no real money is charged.\n\n' +
    'Terima kasih kerana menguji CoPED PULSE. Ikut setiap langkah, kemudian pilih Lulus, Gagal atau Tidak dapat diuji. ' +
    'Pilih Lulus hanya jika anda sendiri membuat setiap langkah. Jika ada langkah yang dilangkau, pilih Tidak dapat diuji. Jawapan itu juga membantu kami. ' +
    'Anda tidak akan merosakkan apa-apa, dan tiada wang sebenar dikenakan.'
  );
  form.setCollectEmail(false);
  form.setProgressBar(true);
  form.setConfirmationMessage('Thank you! Your answers are saved.\nTerima kasih! Jawapan anda telah disimpan.');

  form.addTextItem()
    .setTitle('Name or nickname / Nama atau nama panggilan')
    .setHelpText('So we can ask you about a problem. / Supaya kami boleh bertanya tentang masalah yang anda jumpa.')
    .setRequired(true);
  form.addTextItem()
    .setTitle('Phone model and Android version, or laptop and browser / Model telefon dan versi Android, atau komputer riba dan pelayar')
    .setHelpText('Example / Contoh: Samsung Galaxy A54, Android 14 · Windows laptop, Chrome')
    .setRequired(true);
  var route = form.addMultipleChoiceItem()
    .setTitle('What will you test? / Apa yang anda akan uji?')
    .setHelpText(
      'To test two parts, fill in this form twice. If you test both app parts, do the instructor part first, on the same phone.\n' +
      'Untuk menguji dua bahagian, isi borang ini dua kali. Jika anda menguji kedua-dua bahagian aplikasi, buat bahagian pengajar dahulu, pada telefon yang sama.'
    )
    .setRequired(true);

  // ---------------------------------------------------------------- App, instructor
  var appInstructor = form.addPageBreakItem()
    .setTitle('App · Instructor / Aplikasi · Pengajar')
    .setHelpText(
      'Sign in: Profile → "Sign in or create account" → "Demo Quick Access" → Irdina Athielia.\n' +
      'Sign out: Profile → your picture at the top right → "Sign out".\n' +
      'Settings and files stay on this phone only, so check as a learner on the SAME phone.\n\n' +
      'Log masuk: Profil → "Log masuk atau daftar akaun" → "Akses Pantas Demo" → Irdina Athielia.\n' +
      'Log keluar: Profil → gambar anda di atas kanan → "Log keluar".\n' +
      'Tetapan dan fail hanya ada dalam telefon ini, jadi semak sebagai pelajar pada telefon yang SAMA.'
    );
  addTest(form, 'AI1', 'Turn Mod Ceria off', 'Tutup Mod Ceria',
    ['Open Courses. Tap the pencil on "Matematik Tahun 1 KSSR".',
      'In Details, turn Mod Ceria off. Tap "Save changes".',
      'Sign out. Open Catalog → "School · KPM" → "KSSR Year 1".'],
    'The rainbow "Mod Ceria" badge and the cartoon characters are gone. The lessons are still there.',
    ['Buka Kursus. Ketik pensel pada "Matematik Tahun 1 KSSR".',
      'Dalam Butiran, tutup Mod Ceria. Ketik "Simpan perubahan".',
      'Log keluar. Buka Katalog → "Sekolah · KPM" → "KSSR Tahun 1".'],
    'Lencana pelangi "Mod Ceria" dan watak kartun tiada lagi. Pelajaran masih ada.');
  addTest(form, 'AI2', 'Set the number of free modules', 'Tetapkan bilangan modul percuma',
    ['Sign in as the instructor. Open Courses and tap the pencil on "Matematik Tahun 1 KSSR".',
      'Change "Free modules" to 1. Turn Mod Ceria on again. Tap "Save changes".',
      'Sign out and open "KSSR Year 1" again.'],
    'It says "Try 1 of 9 modules free", and the Mod Ceria badge is back.',
    ['Log masuk sebagai pengajar. Buka Kursus dan ketik pensel pada "Matematik Tahun 1 KSSR".',
      'Tukar "Modul percuma" kepada 1. Buka semula Mod Ceria. Ketik "Simpan perubahan".',
      'Log keluar dan buka "KSSR Tahun 1" sekali lagi.'],
    'Ia menyebut "Cuba 1 daripada 9 modul secara percuma", dan lencana Mod Ceria ada semula.');
  addTest(form, 'AI3', 'Upload a PDF or Word file', 'Muat naik fail PDF atau Word',
    ['Sign in as the instructor. Open "Matematik Tahun 1 KSSR" with the pencil, then open the Modules tab.',
      'Under module 1, tap "Upload Material". Choose a PDF or Word file smaller than 15 MB.',
      'Sign out. Open "KSSR Year 1" → "Start free trial". Scroll down to "Materials" and tap the file.'],
    'The file opens in another app, such as a PDF reader or Word.',
    ['Log masuk sebagai pengajar. Buka "Matematik Tahun 1 KSSR" dengan pensel, kemudian buka tab Modul.',
      'Di bawah modul 1, ketik "Muat Naik Bahan". Pilih fail PDF atau Word yang lebih kecil daripada 15 MB.',
      'Log keluar. Buka "KSSR Tahun 1" → "Mula percubaan percuma". Tatal ke bawah hingga "Bahan" dan ketik fail itu.'],
    'Fail dibuka dalam aplikasi lain, seperti pembaca PDF atau Word.');
  addTest(form, 'AI4', 'Write your own Paper Scan question', 'Tulis soalan Imbasan Kertas sendiri',
    ['Sign in as the instructor. Open the Modules tab of "Matematik Tahun 1 KSSR" and tap the pencil on module 1.',
      'Open the "Paper Scan" tab. Choose "My own task". Question: 12 + 30 = ?  Accepted answer: 42. Tap "Save changes".',
      'Sign out. Open "KSSR Year 1", then the last step "Worksheet & Quiz". Open "Paper Scan" and answer 42 with any photo.'],
    'Your question appears, and 42 is correct.',
    ['Log masuk sebagai pengajar. Buka tab Modul bagi "Matematik Tahun 1 KSSR" dan ketik pensel pada modul 1.',
      'Buka tab "Imbasan Kertas". Pilih "Soalan saya sendiri". Soalan: 12 + 30 = ?  Jawapan yang diterima: 42. Ketik "Simpan perubahan".',
      'Log keluar. Buka "KSSR Tahun 1", kemudian langkah terakhir "Latihan & Kuiz". Buka "Imbasan Kertas" dan jawab 42 dengan sebarang gambar.'],
    'Soalan anda dipaparkan, dan 42 adalah betul.');
  addTest(form, 'AI5', 'Add a checkpoint quiz to a video', 'Tambah kuiz titik semak pada video',
    ['Sign in as the instructor. Open the Modules tab of "Matematik Tahun 1 KSSR" and tap the pencil on module 1.',
      'Open the "Checkpoint quiz" tab. Tap "Add question". Time: 0:10. Question: 2 + 3 = ?  Option A: 5. Option B: 6. Mark A as correct. Tap "Save changes".',
      'Sign out. Open "KSSR Year 1" → "Start free trial". Scroll down and tap "Tap to play video inside app". Choose 6, then 5, then tap "Continue video".'],
    'The video stops at 0:10 and the question shows under it. 6 is not yet correct, 5 is correct, and the video goes on.',
    ['Log masuk sebagai pengajar. Buka tab Modul bagi "Matematik Tahun 1 KSSR" dan ketik pensel pada modul 1.',
      'Buka tab "Kuiz titik semak". Ketik "Tambah soalan". Masa: 0:10. Soalan: 2 + 3 = ?  Pilihan A: 5. Pilihan B: 6. Tandakan A sebagai jawapan betul. Ketik "Simpan perubahan".',
      'Log keluar. Buka "KSSR Tahun 1" → "Mula percubaan percuma". Tatal ke bawah dan ketik "Ketik untuk mainkan video dalam aplikasi". Pilih 6, kemudian 5, kemudian ketik "Sambung video".'],
    'Video berhenti pada 0:10 dan soalan dipaparkan di bawahnya. 6 belum betul, 5 betul, dan video bersambung.');
  addTest(form, 'AI6', 'Give an assignment a start date and a due date', 'Tetapkan tarikh mula dan tarikh akhir tugasan',
    ['Sign in as the instructor. Tap the pencil on the CAPM course. Open the Assignments tab and tap "New Assignment".',
      'Type a title and instructions. Choose "Module 1". Set "Opens (optional)" to tomorrow and "Due (optional)" to next week. Tap "Create Assignment".',
      'Sign out. Sign in with "Demo Quick Access" → Faizal Rosli. Open Courses → "Continue Learning" → "Assignments".'],
    'The learner sees both dates and can read the task, but cannot submit it yet.',
    ['Log masuk sebagai pengajar. Ketik pensel pada kursus CAPM. Buka tab Tugasan dan ketik "Tugasan Baharu".',
      'Taip tajuk dan arahan. Pilih "Modul 1". Tetapkan "Dibuka (pilihan)" kepada esok dan "Tarikh akhir (pilihan)" kepada minggu depan. Ketik "Cipta Tugasan".',
      'Log keluar. Log masuk melalui "Akses Pantas Demo" → Faizal Rosli. Buka Kursus → "Sambung Belajar" → "Tugasan".'],
    'Pelajar nampak kedua-dua tarikh dan boleh membaca tugasan itu, tetapi belum boleh menghantarnya.');
  addTest(form, 'AI7', 'Choose a type of discussion', 'Pilih jenis perbincangan',
    ['Sign in as the instructor. Tap the pencil on the CAPM course. Open the "Discussion Forum" tab and tap "New Forum".',
      'Read the three types. Choose "Q&A". Type a title and a question. Choose "Module 1". Tap "Create Forum".',
      'Sign out. Sign in as Faizal Rosli. Open Courses → "Continue Learning" → "Assignments" → "Topic discussion". Open your discussion and answer it.'],
    'Each type has a clear explanation and an example. Faizal is asked to answer first, before seeing classmates\' answers.',
    ['Log masuk sebagai pengajar. Ketik pensel pada kursus CAPM. Buka tab "Forum Perbincangan" dan ketik "Forum Baharu".',
      'Baca ketiga-tiga jenis. Pilih "S&J". Taip tajuk dan soalan. Pilih "Modul 1". Ketik "Cipta Forum".',
      'Log keluar. Log masuk sebagai Faizal Rosli. Buka Kursus → "Sambung Belajar" → "Tugasan" → "Perbincangan topik". Buka perbincangan anda dan jawab soalan itu.'],
    'Setiap jenis ada penerangan yang jelas dan contoh. Faizal diminta menjawab dahulu sebelum nampak jawapan rakan.');
  addNote(form,
    'Last step: sign in as the instructor and set "Free modules" back to 3. Delete the checkpoint quiz question in module 1. The learner tests need this.',
    'Langkah akhir: log masuk sebagai pengajar dan tetapkan semula "Modul percuma" kepada 3. Padam soalan kuiz titik semak dalam modul 1. Ujian pelajar memerlukan ini.');
  addProblems(form, 'AI3');

  // ---------------------------------------------------------------- App, learner
  var appLearner = form.addPageBreakItem()
    .setTitle('App · Learner / Aplikasi · Pelajar')
    .setHelpText(
      'Start signed out. To sign out: Profile → your picture at the top right → "Sign out".\n' +
      'Mulakan tanpa log masuk. Untuk log keluar: Profil → gambar anda di atas kanan → "Log keluar".'
    );
  addTest(form, 'AL1', 'Try a course for free', 'Cuba kursus secara percuma',
    ['Open Catalog → "School · KPM" → "KSSR Year 1".',
      'Tap "Start free trial".',
      'Tap the module name at the top to see the module list.'],
    'You do not need an account or payment. The first 3 modules open. The others show a lock.',
    ['Buka Katalog → "Sekolah · KPM" → "KSSR Tahun 1".',
      'Ketik "Mula percubaan percuma".',
      'Ketik nama modul di bahagian atas untuk melihat senarai modul.'],
    'Anda tidak perlu akaun atau bayaran. 3 modul pertama boleh dibuka. Modul lain menunjukkan ikon kunci.');
  addTest(form, 'AL2', 'See Mod Ceria', 'Lihat Mod Ceria',
    ['Go back to the "KSSR Year 1" course page.',
      'Then open Catalog → "Professional · UUM" → the CAPM course.'],
    'Year 1 has a rainbow "Mod Ceria" badge and cartoon characters. CAPM does not. You did not have to turn anything on.',
    ['Kembali ke halaman kursus "KSSR Tahun 1".',
      'Kemudian buka Katalog → "Profesional · UUM" → kursus CAPM.'],
    'Tahun 1 ada lencana pelangi "Mod Ceria" dan watak kartun. CAPM tiada. Anda tidak perlu membuka apa-apa tetapan.');
  addTest(form, 'AL3', 'Use Paper Scan', 'Guna Imbasan Kertas',
    ['Open "KSSR Year 1" → module 3 (Subtraction) → the last step "Worksheet & Quiz" → "Paper Scan".',
      'Type 1. Take a photo of any paper. Tap "Submit & Check Working".',
      'Change the answer to: 86 and 56. Tap "Submit & Check Working" again.'],
    'The first answer is not correct yet. The second answer is correct. Only the typed answer is checked, not the photo.',
    ['Buka "KSSR Tahun 1" → modul 3 (Operasi Tolak) → langkah terakhir "Latihan & Kuiz" → "Imbasan Kertas".',
      'Taip 1. Tangkap gambar sebarang kertas. Ketik "Hantar & Semak Jalan Kerja".',
      'Tukar jawapan kepada: 86 dan 56. Ketik "Hantar & Semak Jalan Kerja" sekali lagi.'],
    'Jawapan pertama belum tepat. Jawapan kedua betul. Hanya jawapan yang ditaip disemak, bukan gambar.');
  addTest(form, 'AL4', 'Open an uploaded file', 'Buka fail yang dimuat naik',
    ['Do this only if an instructor uploaded a file on this phone. If not, choose "Could not test".',
      'Open "KSSR Year 1" → module 1. Scroll down to "Materials" and tap the file.'],
    'The file opens in another app. If the phone has no suitable app, a message tells you.',
    ['Buat ujian ini hanya jika pengajar telah memuat naik fail dalam telefon ini. Jika tidak, pilih "Tidak dapat diuji".',
      'Buka "KSSR Tahun 1" → modul 1. Tatal ke bawah hingga "Bahan" dan ketik fail itu.'],
    'Fail dibuka dalam aplikasi lain. Jika telefon tiada aplikasi yang sesuai, satu mesej dipaparkan.');
  // An earlier tester (Samsung A07, Android 16) could not use the fullscreen button.
  addTest(form, 'AL5', 'Watch a video in full screen', 'Tonton video dalam skrin penuh',
    ['Open "KSSR Year 1" → module 1. Scroll down and tap "Tap to play video inside app".',
      'When it plays, tap "Tap fullscreen for landscape view" below the video.',
      'Press the Back button of the phone.'],
    'The video fills the whole screen sideways. Back returns you to the lesson.',
    ['Buka "KSSR Tahun 1" → modul 1. Tatal ke bawah dan ketik "Ketik untuk mainkan video dalam aplikasi".',
      'Apabila video dimainkan, ketik "Ketik skrin penuh untuk paparan melintang" di bawah video.',
      'Tekan butang Kembali pada telefon.'],
    'Video memenuhi seluruh skrin secara melintang. Butang Kembali membawa anda semula ke pelajaran.');
  addTest(form, 'AL6', 'Learn without internet', 'Belajar tanpa internet',
    ['Stay in module 1. Turn on airplane mode, and make sure Wi-Fi is off.',
      'Look at the top of the screen and at the video. Then tap "More" at the bottom.',
      'Turn airplane mode off again.'],
    'The top says "Offline mode · Progress saved on device". The video says "No internet connection". The lesson still moves to the next picture.',
    ['Kekal dalam modul 1. Buka mod pesawat, dan pastikan Wi-Fi ditutup.',
      'Lihat bahagian atas skrin dan video. Kemudian ketik "Lagi" di bahagian bawah.',
      'Tutup semula mod pesawat.'],
    'Bahagian atas menyebut "Mod luar talian · Kemajuan disimpan pada peranti". Video menyebut "Tiada sambungan internet". Pelajaran masih bergerak ke gambar seterusnya.');
  addTest(form, 'AL7', 'Enroll in a course', 'Daftar kursus',
    ['Sign in: Profile → "Sign in or create account" → "Demo Quick Access" → Ahmad Abbas.',
      'Open Catalog → "School · KPM" → "KSSR Year 1" → "Enroll Now".',
      'Open the course and look at the module list.'],
    'You are enrolled for free, and no module has a lock.',
    ['Log masuk: Profil → "Log masuk atau daftar akaun" → "Akses Pantas Demo" → Ahmad Abbas.',
      'Buka Katalog → "Sekolah · KPM" → "KSSR Tahun 1" → "Daftar Kursus".',
      'Buka kursus itu dan lihat senarai modul.'],
    'Anda didaftarkan secara percuma, dan tiada modul yang berkunci.');
  addTest(form, 'AL8', 'Share your certificate', 'Kongsi sijil anda',
    ['Sign out, then sign in with "Demo Quick Access" → Faizal Rosli. Open Courses → "Continue Learning".',
      'For each of the 5 modules: tap Quiz → "Test: fill in right answers" → "Check Answer" → "Next Module". On the last one, tap "Complete Course & Get Certificate".',
      'Open Profile. Tap "Share PDF", choose WhatsApp and send it to yourself.'],
    'WhatsApp receives a PDF certificate with the name Faizal Rosli, not only text.',
    ['Log keluar, kemudian log masuk melalui "Akses Pantas Demo" → Faizal Rosli. Buka Kursus → "Sambung Belajar".',
      'Bagi setiap 5 modul: ketik Kuiz → "Ujian: isi jawapan betul" → "Semak Jawapan" → "Modul Seterusnya". Pada modul terakhir, ketik "Tamat Kursus & Dapatkan Sijil".',
      'Buka Profil. Ketik "Kongsi PDF", pilih WhatsApp dan hantar kepada diri sendiri.'],
    'WhatsApp menerima sijil PDF dengan nama Faizal Rosli, bukan teks sahaja.');
  addTest(form, 'AL9', 'See the CAPM topics', 'Lihat topik CAPM',
    ['Open Catalog → "Professional · UUM" → the CAPM course.',
      'Look at the names in the module list.'],
    'The modules are called Topic 1 to Topic 4, not Domain.',
    ['Buka Katalog → "Profesional · UUM" → kursus CAPM.',
      'Lihat nama dalam senarai modul.'],
    'Modul dinamakan Topic 1 hingga Topic 4, bukan Domain.');
  addProblems(form, 'AL3');

  // ---------------------------------------------------------------- Website, instructor
  var webInstructor = form.addPageBreakItem()
    .setTitle('Website · Instructor / Laman Web · Pengajar')
    .setHelpText(
      'Use the laptop of the test organiser. Ask them to sign in to the instructor account.\n' +
      'You also need your own learner account to check the result: click "Register", then choose "All" → "Continue". ' +
      'Do not enroll in Tahun 1 before test WI5. Tip: keep the learner in an Incognito window, so you can use both accounts.\n\n' +
      'Guna komputer riba penganjur ujian. Minta penganjur log masuk ke akaun pengajar.\n' +
      'Anda juga perlu akaun pelajar sendiri untuk menyemak hasilnya: klik "Register", kemudian pilih "All" → "Continue". ' +
      'Jangan daftar kursus Tahun 1 sebelum ujian WI5. Petua: buka akaun pelajar dalam tetingkap Incognito, supaya anda boleh guna kedua-dua akaun.'
    );
  addTest(form, 'WI1', 'Turn Mod Ceria off', 'Tutup Mod Ceria',
    ['On the Dashboard, find "Matematik Tahun 1 KSSR" and click "Open Studio".',
      'Open "Course Settings". Turn Mod Ceria off. Click "Save All Course Info".',
      'As the learner, open "Browse Catalog" and find Tahun 1.'],
    'Tahun 1 has no rainbow "MOD CERIA" badge. Tahun 2 still has one.',
    ['Pada Dashboard, cari "Matematik Tahun 1 KSSR" dan klik "Open Studio".',
      'Buka "Course Settings". Tutup Mod Ceria. Klik "Save All Course Info".',
      'Sebagai pelajar, buka "Browse Catalog" dan cari Tahun 1.'],
    'Tahun 1 tiada lencana pelangi "MOD CERIA". Tahun 2 masih ada.');
  addTest(form, 'WI2', 'Set the number of free modules', 'Tetapkan bilangan modul percuma',
    ['In "Course Settings", open "Enrollment & Access".',
      'Change "Free modules" to 1. Click "Save All Course Info".',
      'As the learner, click "Enroll Now (Free)" on Tahun 1. This opens the course page. It does not enroll you yet.'],
    'The course page says "Try 1 of 9 modules free".',
    ['Dalam "Course Settings", buka "Enrollment & Access".',
      'Tukar "Free modules" kepada 1. Klik "Save All Course Info".',
      'Sebagai pelajar, klik "Enroll Now (Free)" pada Tahun 1. Ini membuka halaman kursus. Anda belum didaftarkan.'],
    'Halaman kursus menyebut "Try 1 of 9 modules free".');
  addTest(form, 'WI3', 'Upload a PDF or Word file', 'Muat naik fail PDF atau Word',
    ['Open "Topic Outline". Click the arrow beside topic 1, then "+ Add an activity or resource" → "Slide / PDF Document".',
      'Type a title. Choose a PDF or Word file smaller than 15 MB. Click "Add Subtopic".',
      'As the learner, click "Try 1 of 9 modules free" and open your new subtopic.'],
    'Your file is in the list, and the learner can open it.',
    ['Buka "Topic Outline". Klik anak panah di sebelah topik 1, kemudian "+ Add an activity or resource" → "Slide / PDF Document".',
      'Taip tajuk. Pilih fail PDF atau Word yang lebih kecil daripada 15 MB. Klik "Add Subtopic".',
      'Sebagai pelajar, klik "Try 1 of 9 modules free" dan buka subtopik baharu anda.'],
    'Fail anda ada dalam senarai, dan pelajar boleh membukanya.');
  addTest(form, 'WI4', 'Write your own Imbasan Kertas question', 'Tulis soalan Imbasan Kertas sendiri',
    ['In "Topic Outline", click "Edit topic" on topic 1 → "Latihan Kertas & Kuiz" → "Imbasan Kertas" → "My own task".',
      'Question: 12 + 30 = ?  Accepted answer: 42. Click "Save Imbasan Kertas".',
      'As the learner, refresh the lesson. Open "Latihan Kertas & Kuiz" → "Imbasan Kertas". Answer 42 with any picture.'],
    'Your question appears, and 42 is correct.',
    ['Dalam "Topic Outline", klik "Edit topic" pada topik 1 → "Latihan Kertas & Kuiz" → "Imbasan Kertas" → "My own task".',
      'Soalan: 12 + 30 = ?  Jawapan yang diterima: 42. Klik "Save Imbasan Kertas".',
      'Sebagai pelajar, muat semula pelajaran itu. Buka "Latihan Kertas & Kuiz" → "Imbasan Kertas". Jawab 42 dengan sebarang gambar.'],
    'Soalan anda dipaparkan, dan 42 adalah betul.');
  addTest(form, 'WI5', 'Add your own dates', 'Tambah tarikh anda sendiri',
    ['On the Dashboard, click "Open Studio" on Tahun 1. Open "Dates".',
      'Type a title, such as Quiz 1. Choose a date next week. Click "Add date".',
      'As the learner, enroll in Tahun 1 now. Open the course, then "Dates".'],
    'The learner sees your title and date, and how many days are left.',
    ['Pada Dashboard, klik "Open Studio" pada Tahun 1. Buka "Dates".',
      'Taip tajuk, seperti Kuiz 1. Pilih tarikh minggu depan. Klik "Add date".',
      'Sebagai pelajar, daftar kursus Tahun 1 sekarang. Buka kursus itu, kemudian "Dates".'],
    'Pelajar nampak tajuk dan tarikh anda, serta bilangan hari yang tinggal.');
  addNote(form,
    'Last step: turn Mod Ceria on again and set "Free modules" back to 3 for Tahun 1. Delete the subtopic and the date you added.',
    'Langkah akhir: buka semula Mod Ceria dan tetapkan semula "Free modules" kepada 3 bagi Tahun 1. Padam subtopik dan tarikh yang anda tambah.');
  addProblems(form, 'WI3');

  // ---------------------------------------------------------------- Website, learner
  var webLearner = form.addPageBreakItem()
    .setTitle('Website · Learner / Laman Web · Pelajar')
    .setHelpText(
      'Use the laptop of the test organiser. Click "Register" and make a new account. Any made-up email works, such as penguji1@example.com. ' +
      'Then choose "All" → "Continue".\n\n' +
      'Guna komputer riba penganjur ujian. Klik "Register" dan buat akaun baharu. Emel rekaan boleh digunakan, seperti penguji1@example.com. ' +
      'Kemudian pilih "All" → "Continue".'
    );
  addTest(form, 'WL1', 'Try a course for free', 'Cuba kursus secara percuma',
    ['Open "Browse Catalog". On "Matematik Tahun 2 KSSR", click "Enroll Now (Free)". This opens the course page. It does not enroll you yet.',
      'Click "Try 3 of 6 modules free".',
      'Look at the course menu on the left.'],
    'The first 3 units open. The others show a lock.',
    ['Buka "Browse Catalog". Pada "Matematik Tahun 2 KSSR", klik "Enroll Now (Free)". Ini membuka halaman kursus. Anda belum didaftarkan.',
      'Klik "Try 3 of 6 modules free".',
      'Lihat menu kursus di sebelah kiri.'],
    '3 unit pertama boleh dibuka. Unit lain menunjukkan ikon kunci.');
  addTest(form, 'WL2', 'See Mod Ceria', 'Lihat Mod Ceria',
    ['Open "Browse Catalog". Compare Tahun 2 with the CAPM course.'],
    'Tahun 2 has a rainbow "MOD CERIA" badge. CAPM does not. You did not have to turn anything on.',
    ['Buka "Browse Catalog". Bandingkan Tahun 2 dengan kursus CAPM.'],
    'Tahun 2 ada lencana pelangi "MOD CERIA". CAPM tiada. Anda tidak perlu membuka apa-apa tetapan.');
  addTest(form, 'WL3', 'Enroll in a course', 'Daftar kursus',
    ['Open the free trial of Tahun 2 again. Click "Enroll to continue" → "Enroll in Course".',
      'In "My Courses", click "Begin Course".'],
    'You are enrolled for free, and no unit has a lock.',
    ['Buka semula percubaan percuma Tahun 2. Klik "Enroll to continue" → "Enroll in Course".',
      'Dalam "My Courses", klik "Begin Course".'],
    'Anda didaftarkan secara percuma, dan tiada unit yang berkunci.');
  addTest(form, 'WL4', 'Use Imbasan Kertas (Paper Scan)', 'Guna Imbasan Kertas',
    ['In Tahun 2, open "Latihan Kertas & Kuiz" → "Imbasan Kertas".',
      'Type 1. Upload any picture. Click "Hantar & Semak Jalan Kerja".',
      'Change the answer to 8.40 and click it again.'],
    'The first answer is not correct yet. The second answer is correct. Only the typed answer is checked, not the picture.',
    ['Dalam Tahun 2, buka "Latihan Kertas & Kuiz" → "Imbasan Kertas".',
      'Taip 1. Muat naik sebarang gambar. Klik "Hantar & Semak Jalan Kerja".',
      'Tukar jawapan kepada 8.40 dan klik sekali lagi.'],
    'Jawapan pertama belum tepat. Jawapan kedua betul. Hanya jawapan yang ditaip disemak, bukan gambar.');
  addTest(form, 'WL5', 'Open a PDF in a lesson', 'Buka PDF dalam pelajaran',
    ['In Tahun 2, unit 1, open subtopic 1.3 (Rujukan Buku Teks).'],
    'You can read the PDF.',
    ['Dalam Tahun 2, unit 1, buka subtopik 1.3 (Rujukan Buku Teks).'],
    'Anda boleh membaca PDF itu.');
  addTest(form, 'WL6', 'Share a certificate', 'Kongsi sijil',
    ['Ask the test organiser to sign in to the demo learner account.',
      'In "My Courses", click "View Certificate PDF", then "Share PDF".',
      'Choose an app, such as WhatsApp or email.'],
    'The app receives the PDF. If this browser cannot share files, the PDF downloads and a message tells you to attach it.',
    ['Minta penganjur ujian log masuk ke akaun pelajar demo.',
      'Dalam "My Courses", klik "View Certificate PDF", kemudian "Share PDF".',
      'Pilih aplikasi, seperti WhatsApp atau emel.'],
    'Aplikasi itu menerima PDF. Jika pelayar ini tidak boleh berkongsi fail, PDF dimuat turun dan satu mesej meminta anda melampirkannya.');
  addProblems(form, 'WL4');

  // ---------------------------------------------------------------- End
  var end = form.addPageBreakItem().setTitle('Your opinion / Pendapat anda');
  form.addScaleItem()
    .setTitle('How easy was it to use? / Adakah ia mudah digunakan?')
    .setBounds(1, 5)
    .setLabels('Very hard / Sangat susah', 'Very easy / Sangat mudah')
    .setRequired(true);
  form.addMultipleChoiceItem()
    .setTitle('Is it ready for other people to use? / Adakah ia sedia untuk digunakan orang lain?')
    .setChoiceValues([
      'Yes / Ya',
      'Yes, after small fixes / Ya, selepas pembaikan kecil',
      'No, there is a serious problem / Tidak, ada masalah serius'
    ])
    .setRequired(true);
  form.addParagraphTextItem()
    .setTitle('What should we fix or improve first? / Apa yang perlu kami baiki dahulu?')
    .setHelpText('If nothing, write "none". / Jika tiada, tulis "tiada".')
    .setRequired(true);

  // Each tester sees one part, then the last page. setGoToPage acts on the page BEFORE the break.
  route.setChoices([
    route.createChoice('App as an instructor / Aplikasi sebagai pengajar', appInstructor),
    route.createChoice('App as a learner / Aplikasi sebagai pelajar', appLearner),
    route.createChoice('Website as an instructor / Laman web sebagai pengajar', webInstructor),
    route.createChoice('Website as a learner / Laman web sebagai pelajar', webLearner)
  ]);
  appLearner.setGoToPage(end);
  webInstructor.setGoToPage(end);
  webLearner.setGoToPage(end);

  Logger.log('Edit URL: ' + form.getEditUrl());
  Logger.log('Link for testers: ' + form.getPublishedUrl());
}

/** One test: numbered steps, what the tester should see, and a result. */
function addTest(form, id, titleEn, titleMs, stepsEn, seeEn, stepsMs, seeMs) {
  var number = function (step, i) { return (i + 1) + '. ' + step; };
  form.addMultipleChoiceItem()
    .setTitle(id + ' · ' + titleEn + ' / ' + titleMs)
    .setHelpText(
      stepsEn.map(number).join('\n') + '\nYou should see: ' + seeEn + '\n\n' +
      stepsMs.map(number).join('\n') + '\nAnda sepatutnya nampak: ' + seeMs
    )
    .setChoiceValues(['Pass / Lulus', 'Fail / Gagal', 'Could not test / Tidak dapat diuji'])
    .setRequired(true);
}

/** One box for each part, so the form stays short. */
function addProblems(form, example) {
  form.addParagraphTextItem()
    .setTitle('Did anything fail or look wrong? / Ada yang gagal atau nampak salah?')
    .setHelpText(
      'Write the test number and what happened. Example: ' + example + ', I tapped the button and nothing happened.\n' +
      'Tulis nombor ujian dan apa yang berlaku. Contoh: ' + example + ', saya ketik butang itu tetapi tiada apa-apa berlaku.'
    );
}

function addNote(form, en, ms) {
  form.addSectionHeaderItem().setTitle(en + ' / ' + ms);
}
