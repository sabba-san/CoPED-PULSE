/**
 * CoPED-PULSE Pilot Testing Guided Walkthrough & Feedback Form Generator
 *
 * How to use:
 * 1. Open https://script.new in your browser (signed into Google).
 * 2. Paste this entire file into Code.gs and click Save.
 * 3. Select `createPilotTestingForm` in the toolbar and click Run.
 * 4. Authorize once when prompted, then check Execution Log for the
 *    Edit URL and Shareable Responder URL.
 */

function createPilotTestingForm() {
  var form = FormApp.create('CoPED-PULSE · Pilot Testing Guide & Feedback Form (BM / EN)');
  form.setDescription(
    'Terima kasih kerana menyertai Ujian Rintis (Pilot Test) CoPED-PULSE!\n' +
    'Sila ikuti langkah demi langkah di bawah, tandakan pencapaian bagi setiap langkah, ' +
    'dan kongsikan maklum balas anda di akhir borang ini.\n\n' +
    'Thank you for joining the CoPED-PULSE Pilot Test! Follow each step below, mark whether ' +
    'you achieved it, and share your feedback at the end.'
  );
  form.setProgressBar(true);
  form.setConfirmationMessage(
    'Terima kasih! Maklum balas anda telah direkodkan untuk penambahbaikan CoPED-PULSE.\n' +
    'Thank you! Your feedback has been recorded.'
  );

  // =========================================================================
  // SECTION 1: Participant Profile
  // =========================================================================
  form.addSectionHeaderItem()
    .setTitle('Bahagian 1 · Maklumat Peserta / Participant Profile')
    .setHelpText('Maklumat asas tentang peranan dan peranti yang anda gunakan.');

  form.addTextItem()
    .setTitle('Nama / Name (Pilihan / Optional)')
    .setRequired(false);

  form.addMultipleChoiceItem()
    .setTitle('Peranan Anda / Your Role')
    .setChoiceValues([
      'Pelajar Sekolah (KSSR / KSSM)',
      'Peserta CAPM® Pilot',
      'Pensyarah / Staf UUM (Lecturer / Staff)',
      'Orang Awam (Public Learner)'
    ])
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('Platform Diuji / Platform Tested')
    .setChoiceValues([
      'Web Application',
      'Android Mobile App (APK)',
      'Kedua-duanya (Both Web & Android)'
    ])
    .setRequired(true);

  form.addCheckboxItem()
    .setTitle('Kursus yang Anda Cuba / Course Track(s) Tested')
    .setChoiceValues([
      'CAPM® Exam Preparation (RM 199 Sandbox)',
      'Matematik KSSR Tahun 1–3 (Fun Kids Theme)',
      'Matematik KSSM Tingkatan 1 & 4 / Add Math',
      'Vibe Coding: Build Apps Faster with AI'
    ])
    .setRequired(true);

  form.addTextItem()
    .setTitle('Model Peranti & Pelayar / Device Model & Browser')
    .setHelpText('Contoh / e.g. Samsung Galaxy A54, Chrome on Windows 11')
    .setRequired(false);

  // =========================================================================
  // SECTION 2: Step-by-Step Guided Walkthrough
  // =========================================================================
  form.addPageBreakItem()
    .setTitle('Bahagian 2 · Panduan Langkah Demi Langkah / Step-by-Step Walkthrough')
    .setHelpText(
      'Ikuti setiap langkah dalam CoPED-PULSE dan tandakan sama ada anda berjaya mencapainya. ' +
      '(Follow each step in CoPED-PULSE and mark whether you achieved it.)'
    );

  var steps = [
    {
      title: 'Langkah 1 · Daftar Akaun & Log Masuk (Register & Sign In)',
      help: 'Buka CoPED-PULSE → klik Create Account / Daftar → isi nama, emel & kata laluan (≥6 aksara) → log masuk.'
    },
    {
      title: 'Langkah 2 · Teroka Katalog Kursus (Browse Course Catalog)',
      help: 'Buka tab Catalog / Katalog. Semak kursus di Professional · UUM (CAPM® & Vibe Coding) dan School · KPM (6 Matematik Percuma).'
    },
    {
      title: 'Langkah 3 · Carian Kursus (Search Courses)',
      help: 'Buka tab Search / Cari, cari "CAPM", "Vibe Coding", atau "Matematik", dan klik satu hasil carian.'
    },
    {
      title: 'Langkah 4 · Lihat Butiran & Modul Kursus (View Course Details & Modules)',
      help: 'Buka satu kursus dan semak tab About, Outcomes, dan Modules (termasuk tema ceria interaktif Pulse & Owie dalam Matematik KSSR & KSSM).'
    },
    {
      title: 'Langkah 5 · Daftar Kursus (Free Enroll / CAPM® Sandbox Checkout)',
      help: 'Klik Enroll Now. Kursus percuma terus berjaya didaftar; CAPM® (RM 199) menggunakan simulasi Sandbox Checkout.'
    },
    {
      title: 'Langkah 6 · Buka Pelajaran, Nota & Aktiviti (Open Lesson Player & Materials)',
      help: 'Klik Start Learning / Mula Belajar. Baca nota, cuba aktiviti interaktif, dan tekan Next Chapter.'
    },
    {
      title: 'Langkah 7 · Semak Kemajuan (Check Progress Bar)',
      help: 'Lengkapkan sekurang-kurangnya satu bab/modul dan pastikan peratusan kemajuan dikemas kini di My Courses.'
    },
    {
      title: 'Langkah 8 · Jawab & Hantar Kuiz Akhir (Attempt & Submit Final Quiz)',
      help: 'Lengkapkan semua bab dalam satu kursus, buka tab Quiz, jawab semua soalan, dan tekan Check Answer / Hantar.'
    },
    {
      title: 'Langkah 9 · Lihat & Muat Turun Sijil (View & Download Certificate)',
      help: 'Selepas lulus kuiz akhir, buka Profile → Official Certificates, lihat sijil anda, dan cuba muat turun PDF / cetak.'
    }
  ];

  var statusChoices = [
    'Berjaya dicapai (Achieved)',
    'Dicapai sebahagian (Partially Achieved)',
    'Belum dicapai / Gagal (Not Achieved)',
    'Tidak berkenaan / Tidak dicuba (N/A)'
  ];

  for (var i = 0; i < steps.length; i++) {
    form.addMultipleChoiceItem()
      .setTitle(steps[i].title)
      .setHelpText(steps[i].help)
      .setChoiceValues(statusChoices)
      .setRequired(true);
  }

  form.addParagraphTextItem()
    .setTitle('Catatan Isu Langkah (Pilihan) / Step Issue Notes (Optional)')
    .setHelpText('Jika mana-mana langkah di atas "Belum dicapai" atau "Sebahagian", nyatakan nombor langkah dan apa yang berlaku.')
    .setRequired(false);

  // =========================================================================
  // SECTION 3: 10 Closed-Ended Feedback Questions (Likert 1–5)
  // =========================================================================
  form.addPageBreakItem()
    .setTitle('Bahagian 3 · Maklum Balas Tertutup (10 Soalan) / Closed-Ended Feedback')
    .setHelpText('1 = Sangat Tidak Setuju (Strongly Disagree) · 5 = Sangat Setuju (Strongly Agree)');

  var closedQuestions = [
    '1. Proses pendaftaran akaun dan log masuk adalah mudah dan jelas. (Registration and sign-in were easy and clear.)',
    '2. Navigasi antara Katalog, Carian, Kursus Saya, dan Profil adalah intuitif. (Navigation across tabs was intuitive.)',
    '3. Maklumat kursus dan susunan modul mudah difahami sebelum mendaftar. (Course details and module outlines were clear.)',
    '4. Antara muka umum/profesional (UUM CoPED / CAPM®) kelihatan kemas dan meyakinkan. (The general/professional interface felt clean and trustworthy.)',
    '5. Tema warna ceria dan maskot interaktif Pulse & Owie dalam modul sekolah (KSSR & KSSM) menarik dan menyeronokkan. (The fun color theme and interactive Pulse & Owie mascot in KSSR & KSSM school modules felt engaging.)',
    '6. Bahan pembelajaran, nota, dan aktiviti mudah dibaca dan digunakan. (Learning materials, notes, and activities were easy to read and interact with.)',
    '7. Proses menjawab kuiz dan paparan keputusan berfungsi dengan lancar. (Quiz submission and score feedback worked smoothly.)',
    '8. Penjejakan kemajuan (progress bar) memaparkan status pembelajaran saya dengan tepat. (Progress tracking accurately reflected completed modules.)',
    '9. Ciri sijil tamat kursus (Certificate) memberi nilai tambah kepada pembelajaran. (The completion certificate adds clear value.)',
    '10. Secara keseluruhan, saya berpuas hati dengan CoPED-PULSE dan akan mengesyorkannya kepada orang lain. (Overall, I am satisfied and would recommend CoPED-PULSE.)'
  ];

  for (var j = 0; j < closedQuestions.length; j++) {
    form.addScaleItem()
      .setTitle(closedQuestions[j])
      .setBounds(1, 5)
      .setLabels('Sangat Tidak Setuju (1)', 'Sangat Setuju (5)')
      .setRequired(true);
  }

  // =========================================================================
  // SECTION 4: Open-Ended Questions
  // =========================================================================
  form.addPageBreakItem()
    .setTitle('Bahagian 4 · Cadangan & Pendapat / Open-Ended Feedback')
    .setHelpText('Pandangan jujur anda amat membantu kami menambah baik CoPED-PULSE.');

  form.addParagraphTextItem()
    .setTitle('Apakah perkara yang paling anda suka tentang CoPED-PULSE? (What did you like most?)')
    .setRequired(false);

  form.addParagraphTextItem()
    .setTitle('Adakah mana-mana bahagian yang mengelirukan atau mempunyai ralat? (Was anything confusing or showing an error?)')
    .setRequired(false);

  form.addParagraphTextItem()
    .setTitle('Cadangan penambahbaikan atau ciri baharu sebelum pelancaran rasmi (Suggestions to improve CoPED-PULSE):')
    .setRequired(true);

  Logger.log('Edit URL: ' + form.getEditUrl());
  Logger.log('Shareable Responder URL: ' + form.getPublishedUrl());
}
