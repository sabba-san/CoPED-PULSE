# Certificates

When a learner completes a course, the "Congratulations!" sheet appears. The certificate is listed under Profile → Official Certificates, where it can be previewed and downloaded (a PDF in the APK).

## Sub-features

- `celebration`: the completion sheet with "Later" and "View certificate".
- `list`: Profile → "Official Certificates (N)", each with "View Certificate" and "Share PDF" (`[data-action="share-certificate"]`).
- `share`: the APK opens the phone's share sheet with the PDF (`CopedNative.shareCertificatePdf`). A browser shares text only.
- `download`: the preview → download button. The APK saves a PDF to Downloads/CoPED-PULSE and opens it. In Chrome it falls back to a PNG download.
- `coming-soon`: a coming-soon course (Vibe Coding) gives no certificate, like the website's test version. Its last button says "Complete", and the Completed tab and course page say "Certificate opens after testing". Proven on 2027-01-02 in `.verify-evidence/20270102-123851/`. A final with fewer than 5 questions never runs, so the modules' own quizzes decide instead.
- `pass-mark`: the final quiz needs 5 questions and a 100% score. 4 out of 5 shows "Not Passed Yet (Need 100%)" and "Retry Quiz". Only Vibe Coding (`web-25`) passes at 80% (`passMarkFor` in `learningConfig.js`).
- `gate`: every module done and the quiz rules met. Assignments never hold it back. A learner left waiting by an old required assignment gets the certificate the next time the app opens.

## How to get to it (user POV)

- Finish the last stage of the last chapter, which shows the celebration sheet.
- Or Profile tab → View Certificate.

## Driving it with drive.mjs

- No demo account starts with a certificate, so earn one. Shortest way: as `instructor`, delete modules 1-4 of `web-16`; as `capm`, open the quiz, `$D click '[data-action="demo-fill-quiz"]'`, Check Answer, Complete Course & Get Certificate.
- Run `$D click-text '/^(Profile|Profil)$/'`, then `$D click-text '/View Certificate|Lihat Sijil/'`. The preview opens.
- **Proof:** a screenshot of the preview, plus `coped_pulse_learner_state_v2.certificates` in a storage dump.
- **Gate check:** `android/web/tests/certificate-gating.test.mjs` covers it in real Chrome, including old required assignments (T03, T17, T19). It reads the built bundle, so run `npx vite build` first.

## Gotchas

- The PDF save is native (`CopedNative.saveCertificatePdf`), so Chrome only shows the PNG fallback. Prove the PDF and the share sheet on a device with adb, or say it is unproven.
- **The toast is not proof.** In Chrome the app still shows "Certificate PDF saved to Downloads." (`profile.toastPdf`), although it saved a PNG. When Android fails, it says "The PDF was not made. Try again." and keeps the viewer open.

Share, download and the failure message proven on 2026-12-30 with a stand-in for `CopedNative` in `.verify-evidence/20261230-191019/` (b3-09, b3-10).

Proven on 2026-12-20 (the list shows 2 certificates, preview, and the download button "Download Certificate PDF") in `.verify-evidence/20261220-084835/` (a02, a03). The celebration and the gate need a course finished end to end and have not been driven.
The 100% pass mark (4/5 fails, 5/5 gives a certificate on Profile) proven on 2026-12-24 as `t1` on `web-20` in `.verify-evidence/20261224-093945/` (w4, x1, x2).
