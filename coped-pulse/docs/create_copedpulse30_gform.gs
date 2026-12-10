/**
 * CoPED PULSE (copedpulse30.apk · v2.5.0) — Google Form Auto-Generator
 *
 * How to create the live Google Form in 10 seconds:
 * 1. Open https://script.new in your browser (signed into your Google account).
 * 2. Paste this entire file into Code.gs and click Save.
 * 3. Select "createCopedPulseQaForm" in the toolbar and click Run (grant permissions once).
 * 4. Copy the "Published Form URL (Share with Testers)" printed in the Execution Log.
 */
function createCopedPulseQaForm() {
  var form = FormApp.create('CoPED PULSE Internal QA Testing Form (copedpulse30.apk · v2.5.0)');
  form.setDescription(
    'Internal QA checklist for copedpulse30.apk (v2.5.0, versionCode 30).\n\n' +
    'Demo Accounts (Password: coped2026):\n' +
    '• KSSM T1: ahmad.t1@moe-dl.edu.my\n' +
    '• KSSM T4: aisyah.t4@moe-dl.edu.my\n' +
    '• Career AI: nadia.rahman@uum.edu.my\n' +
    '• Career CAPM: faizal.rosli@uum.edu.my\n\n' +
    'Sandbox Voucher Codes (for Paid Courses):\n' +
    '• UUM2026 (20% discount)\n' +
    '• JLMFREE (100% agency sponsorship)\n\n' +
    'Mark each test item Pass, Fail, or Blocked / Not Tested, and note any bugs in the section comment box.'
  );
  form.setCollectEmail(true);
  form.setProgressBar(true);

  var STATUS_CHOICES = ['Pass', 'Fail', 'Blocked / Not Tested'];

  function addCheck(id, title, expected) {
    form.addMultipleChoiceItem()
      .setTitle(id + ' — ' + title)
      .setHelpText(expected)
      .setChoiceValues(STATUS_CHOICES)
      .setRequired(true);
  }

  function addNotes(sectionLabel) {
    form.addParagraphTextItem()
      .setTitle(sectionLabel + ' — Issues / Notes (optional)')
      .setHelpText('Describe any Fail/Blocked item, steps to reproduce, or UI glitches.');
  }

  // Section 0: Tester & Device Info
  form.addSectionHeaderItem().setTitle('Tester & Device Info');
  form.addTextItem().setTitle('Tester Name').setRequired(true);
  form.addTextItem()
    .setTitle('Android Phone Model & OS Version')
    .setHelpText('Example: Samsung Galaxy A54 · Android 14')
    .setRequired(true);
  form.addCheckboxItem()
    .setTitle('Network Modes Tested')
    .setChoiceValues(['Wi-Fi', 'Mobile Data (4G/5G)', 'Offline / Airplane Mode'])
    .setRequired(true);

  // Section 1: Install, Auth & Language
  form.addPageBreakItem().setTitle('Section 1 · Installation, Splash, Auth & Language (EN | BM)');
  addCheck(
    'T1.1',
    'Clean APK Install & Launch (No Blank Screen)',
    'Install copedpulse30.apk (3.7 MB) and open app. Splash screen renders with bundled fonts and enters the main shell cleanly with no blank screen or crashes.'
  );
  addCheck(
    'T1.2',
    'Language Switcher (EN | BM) on Sign In',
    'Toggle EN | BM on Sign In. UI labels translate cleanly while course content remains in its native authored language.'
  );
  addCheck(
    'T1.3',
    'Demo Sign In & Session Persistence',
    'Sign in with a demo account (password: coped2026). Close and reopen the app — user remains signed in.'
  );
  addCheck(
    'T1.4',
    'Create New Account & Course Focus Onboarding',
    'Register a new email -> complete Course Focus Onboarding. Starts clean with 0 certificates and only selected courses enrolled.'
  );
  addNotes('Section 1');

  // Section 2: Compact Headers, Profile Avatar Settings & Streak-Only
  form.addPageBreakItem().setTitle('Section 2 · Compact Headers, Profile Settings & Streak-Only UI');
  addCheck(
    'T2.1',
    'Compact Headers on Catalog, Pathways, Courses & Search',
    'Each of these 4 tabs shows page title on the left + bell & avatar on the right (no repeated CoPED PULSE bar, no duplicate H1 below).'
  );
  addCheck(
    'T2.2',
    'Profile Header & Avatar Settings Trigger',
    'Profile tab shows CoPED PULSE on the left and a tiny settings badge on the top-right avatar. Tapping the avatar opens Account Settings. No square gear button on the Profile card.'
  );
  addCheck(
    'T2.3',
    'Zero XP Counters Anywhere',
    'Confirm NO XP counters or +XP popups appear in Profile, My Courses, or Lesson Player. Profile shows only Streak, Certificates/Sijil, and Study/Belajar.'
  );
  addCheck(
    'T2.4',
    'Themes (Warm Day / Soft Dark / System), Language & Photo Cropper',
    'Switch themes and EN | BM inside Account Settings and test uploading/cropping a profile photo. All cards remain legible in Dark mode.'
  );
  addNotes('Section 2');

  // Section 3: Catalog, Pathways, Enrollment & Payment Checkout
  form.addPageBreakItem().setTitle('Section 3 · Catalog, Pathways, Enrollment & Payment Checkout (11 Courses)');
  addCheck(
    'T3.1',
    '11 Bundled Web Courses Visible',
    'Verify all 6 KSSR/KSSM Math courses and 5 UUM CoPED Career courses appear (no Child Protection or draft items).'
  );
  addCheck(
    'T3.2',
    'Category Chips & Search Tab',
    'Filter by AI & Tech, Data & Cyber, Leadership, KSSM Math, Free, and search keywords (e.g., Add Math, CAPM, Python).'
  );
  addCheck(
    'T3.3',
    'Course Detail (4 Tabs) & Bookmarking',
    'Open Course Detail -> check About, Outcomes, Modules, Reviews -> Bookmark course -> verify it appears in My Courses > Saved.'
  );
  addCheck(
    'T3.4a',
    'Free Course Immediate Enrollment',
    'Signed in, open any free course (e.g., Intro to AI) -> tap Enroll Now -> enrolls immediately (no checkout modal) and shows Enrollment Success with #CP-2026-XXXX and Free Access.'
  );
  addCheck(
    'T3.4b',
    'Paid Course Bottom Sheet -> CheckoutScreen',
    'Signed in, open a paid course (Keselamatan Siber RM 150 or CAPM RM 199) -> tap Enroll Now -> Confirm Enrollment sheet opens -> tap Pay & Enroll -> opens CheckoutScreen with FPX, DuitNow QR, Card, and e-Wallet.'
  );
  addCheck(
    'T3.4c',
    'Payment Methods, Vouchers & Receipt Accuracy',
    'Test FPX banks, DuitNow QR, Card (Fill Test Card), and e-Wallet. Apply UUM2026 (20% off) or JLMFREE (100% off) -> tap Confirm & Pay -> processing spinner -> Enrollment Success shows #CP-2026-XXXX, actual payment method, and actual paid amount.'
  );
  addCheck(
    'T3.4d',
    'Hardware Back & Guest Auth on Paid Courses',
    'Press Android Back on CheckoutScreen / Confirm Enrollment -> closes overlay without leaving Course Detail. Guest tapping Enroll Now on paid course -> Sign In -> returns to Confirm Enrollment sheet.'
  );
  addCheck(
    'T3.5',
    'Course Actions (Rate, Share, Save, Unenroll)',
    'Test 5-star Rate modal, Share, Save/Unsave, and Unenroll confirmation from My Courses.'
  );
  addNotes('Section 3');

  // Section 4: In-App YouTube Player & Offline Mode
  form.addPageBreakItem().setTitle('Section 4 · In-App YouTube Player & Offline Mode');
  addCheck(
    'T4.1',
    'In-App YouTube Video Playback',
    'Tap a lesson video (e.g., Generative AI or Add Math) -> plays directly inside the 16:9 player with no Error 153 or forced external jump.'
  );
  addCheck(
    'T4.2',
    'Fullscreen Video & Hardware Back Button',
    'Tap fullscreen inside the YouTube player -> enters fullscreen. Press Android Back -> exits fullscreen cleanly back to the lesson.'
  );
  addCheck(
    'T4.3',
    'No Background Audio Leak',
    'While video plays, switch to Lab/Notes/Quiz, change chapters, or leave Lesson Player -> audio stops immediately.'
  );
  addCheck(
    'T4.4',
    'Open in YouTube Fallback Link',
    'Tap "Open in YouTube / Buka di YouTube" below the player -> launches YouTube app/browser cleanly.'
  );
  addCheck(
    'T4.5',
    'Offline / Airplane Mode Experience',
    'Enable Airplane Mode -> video shows themed offline card (no broken WebView error), while articles, transcripts, KPM textbook summaries, labs, notes, and quizzes still work.'
  );
  addNotes('Section 4');

  // Section 5: 4-Stage Lesson Player & Labs
  form.addPageBreakItem().setTitle('Section 5 · 4-Stage Lesson Player & Interactive Labs');
  addCheck(
    'T5.1',
    'Concept Stage (Articles, Sub-Lessons, Transcripts, Textbook Summaries)',
    'Markdown formatting renders cleanly, sub-lesson pills switch items, transcript expands/collapses, and KPM textbook chapter summary cards show.'
  );
  addCheck(
    'T5.2',
    'Interactive Labs',
    'Test Python Loop lab, Algebra Balance lab, Quadratic sliders, Base-2 Binary switches (Form 4 Math Bab 2), and Business Margin lab.'
  );
  addCheck(
    'T5.3',
    'Notes Persistence & Paper-Scan Upload',
    'Notes persist after closing/reopening chapter; Scan Paper Notes opens camera/file picker and attaches an image or PDF.'
  );
  addCheck(
    'T5.4',
    'Studio Guide (?) Modal',
    'Tap ? button in Lesson Player top bar -> Studio Guide modal opens and closes cleanly.'
  );
  addNotes('Section 5');

  // Section 6: Chapter Progress, Certificate Gating & Streak (CRITICAL)
  form.addPageBreakItem().setTitle('Section 6 · Chapter Progress, Strict Certificate Gating & Daily Streak (Critical)');
  addCheck(
    'T6.1',
    'Chapter Progress Pill Visible on All 4 Stages',
    'Confirm "{done}/{total} Chapters" pill + "{count} left for cert" appear above Concept | Lab | Notes | Quiz on all 4 stages, and tapping opens the checkmark Chapter List drawer.'
  );
  addCheck(
    'T6.2',
    'Add Math 1-Chapter Check (Must NOT Grant Certificate)',
    'Enroll in Matematik Tambahan Tingkatan 4 (10 chapters) and pass ONLY Chapter 1 quiz (100%). Confirm 1/10 Chapters (9 left for cert), NO View Certificate button, and NO certificate in Profile.'
  );
  addCheck(
    'T6.3',
    'Skip-to-Chapter-10 Bypass Check (Must NOT Grant Certificate)',
    'In Add Math (1/10 done), jump to Chapter 10 and pass its quiz (100%). Confirm 2/10 Chapters (8 left for cert), NO certificate issued, and Next Chapter jumps to the next unfinished chapter.'
  );
  addCheck(
    'T6.4',
    'Final-Assessment-Only Courses (Intro to AI, Cyber, CAPM, OBE)',
    'On Chapter 1 Stage 3, confirm "Complete All Chapters First" lock card appears (no cert on Chapter 1), and Final Assessment unlocks ONLY on the final remaining chapter.'
  );
  addCheck(
    'T6.5',
    'Full Course Completion Unlocks Certificate',
    'Finish ALL chapters of a short course (e.g., OBE 2/2 or Intro to AI 3/3) with 100% -> course moves to My Courses > Completed and official UUM certificate unlocks in Profile.'
  );
  addCheck(
    'T6.6',
    'Continue Resumes Latest Chapter (lastSession Sync)',
    'Advance from Chapter 1 to Chapter 2, exit to My Courses, tap Continue -> resumes Chapter 2 (not Chapter 1).'
  );
  addCheck(
    'T6.7',
    'Daily Streak Cap (No Duplicate Farming)',
    'Complete 2 chapters or re-submit a quiz on the same day -> confirm Streak in Profile does not increment more than once today.'
  );
  addNotes('Section 6');

  // Section 7: Certificate Viewer & PNG Download
  form.addPageBreakItem().setTitle('Section 7 · Certificate Viewer & PNG Export');
  addCheck(
    'T7.1',
    'Certificate Viewer Modal',
    'Open an earned certificate in Profile -> verify learner name, course title, verify code, date, and 100% grade.'
  );
  addCheck(
    'T7.2',
    'Download Certificate PNG',
    'Tap Download Certificate PNG -> verify a crisp PNG saves to Pictures/CoPED-PULSE (Android 10+) or opens save/share sheet (Android 7–9).'
  );
  addCheck(
    'T7.3',
    'Copy Certificate ID & Share',
    'Tap Copy ID and Share -> verify clipboard copy and native share work cleanly.'
  );
  addNotes('Section 7');

  // Section 8: Final Sign-Off
  form.addPageBreakItem().setTitle('Section 8 · Overall Sign-Off');
  form.addMultipleChoiceItem()
    .setTitle('Overall Verdict for Internal Testing / Pilot')
    .setChoiceValues([
      'Approved — Ready for Internal Testing',
      'Approved with Minor Polish Needed',
      'Blocked — Critical Bugs Must Be Fixed First'
    ])
    .setRequired(true);
  form.addParagraphTextItem()
    .setTitle('Top Bugs / Feedback Summary')
    .setHelpText('List any critical or major bugs, device-specific glitches, or UX suggestions.');

  Logger.log('====================================================');
  Logger.log('Published Form URL (Share with Testers): ' + form.getPublishedUrl());
  Logger.log('Edit Form URL (Owner): ' + form.getEditUrl());
  Logger.log('====================================================');
}

/**
 * Updates the existing CoPED PULSE Google Form in place (preserves link & responses).
 * Select "updateExistingCopedPulseForm" in script.new and click Run.
 */
function updateExistingCopedPulseForm() {
  var FORM_ID = '1Ha-AiIMSB_1cZwD-pfhTRgU43OlcOVHtulL8BbyyGzU';
  var form = FormApp.openById(FORM_ID);
  var STATUS_CHOICES = ['Pass', 'Fail', 'Blocked / Not Tested'];

  form.setTitle('CoPED PULSE Internal QA Testing Form (copedpulse30.apk · v2.5.0)');
  form.setDescription(
    'Internal QA checklist for copedpulse30.apk (v2.5.0, versionCode 30).\n\n' +
    'Demo Accounts (Password: coped2026):\n' +
    '• KSSM T1: ahmad.t1@moe-dl.edu.my\n' +
    '• KSSM T4: aisyah.t4@moe-dl.edu.my\n' +
    '• Career AI: nadia.rahman@uum.edu.my\n' +
    '• Career CAPM: faizal.rosli@uum.edu.my\n\n' +
    'Sandbox Voucher Codes (for Paid Courses):\n' +
    '• UUM2026 (20% discount)\n' +
    '• JLMFREE (100% agency sponsorship)\n\n' +
    'Mark each test item Pass, Fail, or Blocked / Not Tested, and note any bugs in the section comment box.'
  );

  var t34Index = -1;
  var hasT34b = false;
  var items = form.getItems();
  for (var i = 0; i < items.length; i++) {
    var title = items[i].getTitle();
    if (title.indexOf('T1.1') === 0) {
      items[i].asMultipleChoiceItem()
        .setTitle('T1.1 — Clean APK Install & Launch (No Blank Screen)')
        .setHelpText('Install copedpulse30.apk (3.7 MB) and open app. Splash screen renders with bundled fonts and enters the main shell cleanly with no blank screen or crashes.');
    }
    if (title.indexOf('T3.4b') === 0) {
      hasT34b = true;
    }
    if (title.indexOf('T3.4') === 0 && title.indexOf('T3.4b') !== 0 && title.indexOf('T3.4c') !== 0 && title.indexOf('T3.4d') !== 0) {
      items[i].asMultipleChoiceItem()
        .setTitle('T3.4a — Free Course Immediate Enrollment')
        .setHelpText('Signed in, open any free course (e.g., Intro to AI) -> tap Enroll Now -> enrolls immediately (no checkout modal) and shows Enrollment Success with #CP-2026-XXXX and Free Access.');
      t34Index = items[i].getIndex();
    }
  }

  if (t34Index !== -1 && !hasT34b) {
    var newChecks = [
      ['T3.4b — Paid Course Bottom Sheet -> CheckoutScreen',
       'Signed in, open a paid course (Keselamatan Siber RM 150 or CAPM RM 199) -> tap Enroll Now -> Confirm Enrollment sheet opens -> tap Pay & Enroll -> opens CheckoutScreen with FPX, DuitNow QR, Card, and e-Wallet.'],
      ['T3.4c — Payment Methods, Vouchers & Receipt Accuracy',
       'Test FPX banks, DuitNow QR, Card (Fill Test Card), and e-Wallet. Apply UUM2026 (20% off) or JLMFREE (100% off) -> tap Confirm & Pay -> processing spinner -> Enrollment Success shows #CP-2026-XXXX, actual payment method, and actual paid amount.'],
      ['T3.4d — Hardware Back & Guest Auth on Paid Courses',
       'Press Android Back on CheckoutScreen / Confirm Enrollment -> closes overlay without leaving Course Detail. Guest tapping Enroll Now on paid course -> Sign In -> returns to Confirm Enrollment sheet.']
    ];

    for (var j = 0; j < newChecks.length; j++) {
      var item = form.addMultipleChoiceItem()
        .setTitle(newChecks[j][0])
        .setHelpText(newChecks[j][1])
        .setChoiceValues(STATUS_CHOICES)
        .setRequired(true);
      form.moveItem(item, t34Index + 1 + j);
    }
  }

  Logger.log('====================================================');
  Logger.log('Updated Existing Form! Same Share URL: ' + form.getPublishedUrl());
  Logger.log('====================================================');
}
