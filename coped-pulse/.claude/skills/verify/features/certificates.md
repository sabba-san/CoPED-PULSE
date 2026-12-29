# Certificates

When a learner completes a course, the "Congratulations!" sheet appears. The certificate is listed under Profile → Official Certificates, where it can be previewed and downloaded (a PDF in the APK).

## Sub-features

- `celebration`: the completion sheet with "Later" and "View certificate".
- `list`: Profile → "Official Certificates (N)", each with "View Certificate" and Share.
- `download`: the preview → download button. The APK saves a PDF to Downloads/CoPED-PULSE and opens it. In Chrome it falls back to a PNG download.
- `pass-mark`: the final quiz needs 5 questions and a 100% score. 4 out of 5 shows "Not Passed Yet (Need 100%)" and "Retry Quiz". Only Vibe Coding (`web-25`) passes at 80% (`passMarkFor` in `learningConfig.js`).
- `gate`: required assignments must be passed (by best grade) before the certificate is issued.

## How to get to it (user POV)

- Finish the last stage of the last chapter, which shows the celebration sheet.
- Or Profile tab → View Certificate.

## Driving it with drive.mjs

- Sign in as `t1`. The seed data gives `t1` two certificates on Profile.
- Run `$D click-text '/^(Profile|Profil)$/'`, then `$D click-text '/View Certificate|Lihat Sijil/'`. The preview opens.
- **Proof:** a screenshot of the preview, plus `coped_pulse_learner_state_v2.certificates` in a storage dump.
- **Gate check:** for a course with a required assignment that isn't passed yet, finishing all chapters must **not** add a certificate. The header pill points to Tasks instead.

## Gotchas

- The PDF save is native (`CopedNative.saveCertificatePdf`), so Chrome only shows the PNG fallback. Prove the PDF on a device with adb, or say it is unproven.
- **The toast is not proof.** In Chrome, and on the error path, the app still shows "Certificate PDF saved to Downloads." (`profile.toastPdf`), although no PDF was made (ProfileTab.jsx:201-208).

Proven on 2026-12-20 (the list shows 2 certificates, preview, and the download button "Download Certificate PDF") in `.verify-evidence/20261220-084835/` (a02, a03). The celebration and the gate need a course finished end to end and have not been driven.
The 100% pass mark (4/5 fails, 5/5 gives a certificate on Profile) proven on 2026-12-24 as `t1` on `web-20` in `.verify-evidence/20261224-093945/` (w4, x1, x2).
