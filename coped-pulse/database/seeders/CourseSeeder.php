<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Seeder;

class CourseSeeder extends Seeder
{
    public const KSSM_F4_TITLE = 'Matematik Tingkatan 4 KSSM: Fungsi & Persamaan Kuadratik, Asas Nombor & Penaakulan Logik';

    public function run(): void
    {
        $staffA = User::where('email', 'instruct@gmail.com')->first()
            ?? User::where('role', 'staff')->first()
            ?? User::first();

        if (! $staffA) {
            $staffA = User::factory()->staff()->create([
                'email' => 'instruct@gmail.com',
                'name' => 'Default Instructor',
            ]);
        }

        $staffB = User::where('email', 'instructor@coped.org')->first()
            ?? $staffA;

        $staffId = $staffA->id;
        $staffBId = $staffB ? $staffB->id : $staffId;

        // -------------------------------------------------------------
        // 2. Pengurusan Projek Profesional (CAPM® Exam Preparation) - Flagship Certification
        // -------------------------------------------------------------
        $capmCourse = Course::updateOrCreate(
            ['title' => 'Pengurusan Projek Profesional (CAPM® Exam Preparation)'],
            [
                'description' => 'Program persediaan pensijilan antarabangsa Certified Associate in Project Management (CAPM)® berpandukan PMBOK® Guide edisi terkini untuk pengurus projek dan pentadbir industri.',
                'instructor_id' => $staffId,
                'status' => 'published',
                'academic_year' => '2026 / 2027 · Cohort 1',
                'category_logo' => 'capm',
                'billing_type' => 'subscription',
                'price' => 2500.00,
                'cert_title' => 'CAPM® · Certified Associate in Project Management',
                'cert_url' => 'https://www.pmi.org/certifications/certified-associate-capm',
                'bundle_title' => 'PMI-CAPM® Complete Study Kit & Practice Exam Simulation Pack',
                'bundle_url' => 'https://drive.google.com/drive/folders/coped-capm-study-kit-demo',
            ]
        );

        // 12. KPM KSSR Primary Mathematics Pilot: Tahun 2 (Jilid 2)
        // -------------------------------------------------------------
        $kssrTahun2 = Course::updateOrCreate(
            ['title' => 'Matematik Tahun 2 KSSR (Jilid 2): Pecahan, Wang, Masa, Ukuran & Bentuk'],
            [
                'description' => 'Program Rintis Sekolah Rendah KSSR berdasarkan Buku Teks Rasmi KPM Matematik Tahun 2 (Jilid 2). Merangkumi Pecahan & Perpuluhan, Wang Hingga RM100, Masa & Waktu, Ukuran Metrik, Bentuk 3D/2D, dan Carta Palang.',
                'instructor_id' => $staffId,
                'status' => 'published',
                'course_mode' => 'school',
                'academic_year' => 'KSSR Rendah · Tahun 2',
                'category_logo' => 'emerald',
                'billing_type' => 'free',
                'price' => 0.00,
                'cert_title' => 'Sijil Kemahiran Matematik KSSR · Tahun 2 (KPM)',
                'cert_url' => '/books/Buku Teks Matematik Tahun 2 Jilid 2.pdf',
                'bundle_title' => 'Buku Teks Rasmi KPM: Matematik Tahun 2 KSSR (Jilid 2) PDF',
                'bundle_url' => '/books/Buku Teks Matematik Tahun 2 Jilid 2.pdf',
            ]
        );

        $t2Mod1 = $kssrTahun2->modules()->updateOrCreate(
            ['course_id' => $kssrTahun2->id, 'order' => 1],
            [
                'title' => 'Unit 3 & 4 - Pecahan, Perpuluhan & Wang Hingga RM100',
                'description' => 'Kenali Pecahan Wajar (1/2 hingga 9/10), tukar pecahan persepuluh kepada perpuluhan (0.1 hingga 0.9), dan operasi Wang hingga RM100.',
                'duration' => 1400,
                'content_type' => 'link',
                'media_url' => 'https://www.youtube.com/watch?v=n0FZhQ_GkKw',
                'transcript' => "### Nota Ceria Unit 3 & 4: Pecahan, Perpuluhan & Wang Hingga RM100\n\n#### 1. Pecahan Wajar\n- Pecahan terdiri daripada **Pengangka** (nombor di atas) dan **Penyebut** (jumlah bahagian sama besar di bawah).\n- Contoh pecahan wajar: `1/2`, `1/4`, `3/4`, hingga `9/10`.\n\n#### 2. Tukar Pecahan Persepuluh kepada Perpuluhan\n- Pecahan dengan penyebut 10 boleh ditulis dalam bentuk nombor perpuluhan:\n  - `1/10 = 0.1` (sifar perpuluhan satu)\n  - `5/10 = 0.5` (sifar perpuluhan lima)\n  - `7/10 = 0.7` (sifar perpuluhan tujuh)\n\n#### 3. Banding Pecahan & Perpuluhan\n- Gunakan gambar rajah jalur atau garis nombor untuk membandingkan nilai yang lebih besar atau lebih kecil (contoh: `0.7` lebih besar daripada `0.3`).\n\n#### 4. Operasi Wang Hingga RM100 & Celik Wang\n- Pastikan titik perpuluhan antara **Ringgit (RM)** dan **Sen** disusun sebaris dalam bentuk lazim semasa menambah atau menolak wang.\n- Contoh: `RM90.00 - RM54.60 - RM27.00 = RM8.40`.",
            ]
        );

        $t2Mod1->lessons()->updateOrCreate(
            ['module_id' => $t2Mod1->id, 'order' => 1],
            [
                'title' => 'Subtopik 1.1: Pecahan Wajar, Perpuluhan & Pengiraan Wang RM100',
                'content_type' => 'video',
                'content_url' => 'https://www.youtube.com/watch?v=n0FZhQ_GkKw',
                'duration' => 700,
                'content' => "### Subtopik 1.1: Pecahan Persepuluh & Wang\n\n- **Pecahan kepada Perpuluhan**: `1/10 = 0.1`, `3/10 = 0.3`, `7/10 = 0.7`, `9/10 = 0.9`.\n- **Pengiraan Baki Wang**: Apabila menolak wang seperti `RM90.00 - RM54.60`, tulis `.00` pada nilai sen supaya mudah mengumpul semula 1 ringgit kepada 100 sen.",
                'transcript' => 'Video pembelajaran Pecahan, Perpuluhan, dan Wang Tahun 2.',
            ]
        );

        $t2Mod1->lessons()->updateOrCreate(
            ['module_id' => $t2Mod1->id, 'order' => 2],
            [
                'title' => 'Subtopik 1.2: Rujukan Buku Teks KPM Matematik Tahun 2 Jilid 2 (PDF)',
                'content_type' => 'pdf',
                'content_url' => '/books/Buku Teks Matematik Tahun 2 Jilid 2.pdf',
                'duration' => 700,
                'content' => "### Buku Teks Rasmi KPM: Matematik Tahun 2 Jilid 2\n\nBaca dan muat turun Buku Teks Rasmi KPM Matematik Tahun 2 Jilid 2 untuk melihat ilustrasi penuh Pecahan, Perpuluhan, dan Wang.",
                'transcript' => 'Dokumen PDF Buku Teks KPM Matematik Tahun 2 Jilid 2.',
            ]
        );

        if ($kssrTahun2->assessments()->where('module_id', $t2Mod1->id)->count() === 0) {
            $kssrTahun2->assessments()->create([
                'module_id' => $t2Mod1->id,
                'question' => 'Tukarkan pecahan persepuluh 7/10 kepada nombor perpuluhan.',
                'option_a' => '0.07',
                'option_b' => '0.7',
                'option_c' => '7.0',
                'option_d' => '1.7',
                'correct_option' => 'b',
            ]);
            $kssrTahun2->assessments()->create([
                'module_id' => $t2Mod1->id,
                'question' => 'Antara 0.8 dan 0.4, nombor perpuluhan manakah yang lebih besar?',
                'option_a' => '0.8',
                'option_b' => '0.4',
                'option_c' => 'Kedua-duanya sama besar',
                'option_d' => 'Tiada jawapan',
                'correct_option' => 'a',
            ]);
        }

        $t2Mod2 = $kssrTahun2->modules()->updateOrCreate(
            ['course_id' => $kssrTahun2->id, 'order' => 2],
            [
                'title' => 'Unit 5 & 6 - Masa dan Waktu & Panjang, Jisim, Isi Padu Cecair',
                'description' => 'Kenali senggatan minit pada muka jam (suku jam, setengah jam, 1 jam) dan unit ukuran metrik (cm, m, g, kg, ml, l).',
                'duration' => 1400,
                'content_type' => 'link',
                'media_url' => 'https://www.youtube.com/watch?v=HrxZWNu72WI',
                'transcript' => "### Nota Ceria Unit 5 & 6: Masa dan Waktu & Ukuran Metrik\n\n#### 1. Kenali Senggatan Minit & Perkaitan Waktu\n- Setiap selang antara dua nombor pada muka jam bernilai **5 minit**.\n- **Suku jam** = `15 minit` (jarum minit bergerak dari 12 ke 3).\n- **Setengah jam** = `30 minit` (jarum minit bergerak setengah pusingan dari 12 ke 6).\n- **1 jam** = `60 minit` (satu pusingan lengkap).\n- **1 hari** = `24 jam`.\n\n#### 2. Ukuran Metrik (Panjang, Jisim & Isi Padu Cecair)\n- **Panjang**: Sentimeter (`cm`) untuk objek pendek (pensel, buku) dan Meter (`m`) untuk objek panjang (papan tulis, bilik darjah).\n- **Jisim**: Gram (`g`) untuk objek ringan dan Kilogram (`kg`) untuk objek berat (kampit beras).\n- **Isi Padu Cecair**: Mililiter (`ml`) untuk cecair sedikit (sebotol kecil ubat vitamin, sudu sirap) dan Liter (`l`) untuk cecair banyak (botol air besar, baldi).",
            ]
        );

        $t2Mod2->lessons()->updateOrCreate(
            ['module_id' => $t2Mod2->id, 'order' => 1],
            [
                'title' => 'Subtopik 2.1: Membaca Muka Jam Minit & Sukatan Metrik (cm, m, g, kg, ml, l)',
                'content_type' => 'video',
                'content_url' => 'https://www.youtube.com/watch?v=HrxZWNu72WI',
                'duration' => 800,
                'content' => "### Subtopik 2.1: Muka Jam & Unit Sukatan\n\n- Bilang gandaan 5 pada nombor jam: Nombor 1 = 5 minit, Nombor 3 = 15 minit (suku jam), Nombor 6 = 30 minit (setengah jam).\n- Pilih unit yang sesuai: Ubat cecair dalam botol kecil disukat menggunakan **mililiter (ml)**.",
                'transcript' => 'Video penerangan masa dan sukatan metrik Tahun 2.',
            ]
        );

        if ($kssrTahun2->assessments()->where('module_id', $t2Mod2->id)->count() === 0) {
            $kssrTahun2->assessments()->create([
                'module_id' => $t2Mod2->id,
                'question' => 'Berapa minitkah bagi suku jam apabila jarum minit bergerak dari nombor 12 ke nombor 3?',
                'option_a' => '5 minit',
                'option_b' => '15 minit',
                'option_c' => '30 minit',
                'option_d' => '45 minit',
                'correct_option' => 'b',
            ]);
        }

        $t2Mod3 = $kssrTahun2->modules()->updateOrCreate(
            ['course_id' => $kssrTahun2->id, 'order' => 3],
            [
                'title' => 'Unit 7 & 8 - Bentuk 3D/2D & Pengumpulan Data (Carta Palang)',
                'description' => 'Kenali ciri bentuk 3D (Kubus, Kuboid, Piramid, Kon, Silinder & Bentangan), bentuk 2D, cara kumpul data (gundal), dan membaca Carta Palang.',
                'duration' => 1400,
                'content_type' => 'link',
                'media_url' => 'https://www.youtube.com/watch?v=guNdJ5MtX1A',
                'transcript' => "### Nota Ceria Unit 7 & 8: Bentuk 3D/2D & Pengumpulan Data\n\n#### 1. Ciri-Ciri Bentuk Tiga Dimensi (3D) & Bentangan\n- **Kubus**: 6 permukaan rata yang semuanya sama besar (segi empat sama), 8 bucu, dan 12 sisi lurus.\n- **Kuboid**: 6 permukaan rata berbentuk segi empat tepat/sama, 8 bucu, dan 12 sisi lurus.\n- **Piramid Tapak Segi Empat Sama**: 5 permukaan rata (1 tapak segi empat sama + 4 segi tiga), 5 bucu, dan 8 sisi lurus.\n- **Silinder**: 2 permukaan rata berbentuk bulatan, 1 permukaan melengkung, tiada bucu.\n- **Kon**: 1 permukaan rata (bulatan), 1 permukaan melengkung, dan 1 bucu.\n\n#### 2. Bentuk Dua Dimensi (2D)\n- Bulatan, Segi Tiga, Segi Empat Sama (4 sisi sama panjang), dan Segi Empat Tepat.\n\n#### 3. Kumpul Data (Gundal) & Membaca Carta Palang\n- Gunakan tanda **gundal** (ikat 5-5) untuk mengira kekerapan objek.\n- Baca tajuk, paksi mendatar, dan paksi mencancang pada **Carta Palang** untuk menjawab soalan.",
            ]
        );

        $t2Mod3->lessons()->updateOrCreate(
            ['module_id' => $t2Mod3->id, 'order' => 1],
            [
                'title' => 'Subtopik 3.1: Kenali Ciri Bentuk 3D, Bentangan & Carta Palang',
                'content_type' => 'video',
                'content_url' => 'https://www.youtube.com/watch?v=guNdJ5MtX1A',
                'duration' => 800,
                'content' => "### Subtopik 3.1: Bentuk 3D & Carta Palang\n\n- **Kubus** mempunyai 6 permukaan rata sama besar, 8 bucu, dan 12 sisi lurus.\n- **Carta Palang** memaparkan bilangan data menggunakan palang mencancang atau mendatar supaya mudah dibandingkan.",
                'transcript' => 'Video pembelajaran Bentuk 3D/2D dan Carta Palang Tahun 2.',
            ]
        );

        if ($kssrTahun2->assessments()->where('module_id', $t2Mod3->id)->count() === 0) {
            $kssrTahun2->assessments()->create([
                'module_id' => $t2Mod3->id,
                'question' => 'Bentuk 3D manakah yang mempunyai 1 permukaan rata berbentuk bulatan, 1 permukaan melengkung, dan 1 bucu?',
                'option_a' => 'Kubus',
                'option_b' => 'Kon',
                'option_c' => 'Silinder',
                'option_d' => 'Kuboid',
                'correct_option' => 'b',
            ]);
        }

        if ($kssrTahun2->assessments()->whereNull('module_id')->count() === 0) {
            $kssrTahun2->assessments()->create([
                'question' => 'Tukarkan pecahan 7/10 kepada nombor perpuluhan.',
                'option_a' => '0.07',
                'option_b' => '0.7',
                'option_c' => '7.10',
                'option_d' => '1.7',
                'correct_option' => 'b',
            ]);

            $kssrTahun2->assessments()->create([
                'question' => 'Siti ada RM90. Dia membeli sebiji kek berharga RM54.60 dan hadiah berharga RM27. Berapakah baki wangnya?',
                'option_a' => 'RM8.40',
                'option_b' => 'RM9.40',
                'option_c' => 'RM18.40',
                'option_d' => 'RM35.40',
                'correct_option' => 'a',
            ]);

            $kssrTahun2->assessments()->create([
                'question' => 'Jarum minit bergerak setengah pusingan dari nombor 12 hingga nombor 6. Berapa minitkah itu?',
                'option_a' => '15 minit',
                'option_b' => '30 minit',
                'option_c' => '45 minit',
                'option_d' => '60 minit',
                'correct_option' => 'b',
            ]);

            $kssrTahun2->assessments()->create([
                'question' => 'Bentuk 3D manakah yang mempunyai 6 permukaan rata yang semuanya sama besar, 8 bucu, dan 12 sisi lurus?',
                'option_a' => 'Kubus',
                'option_b' => 'Kon',
                'option_c' => 'Silinder',
                'option_d' => 'Sfera',
                'correct_option' => 'a',
            ]);

            $kssrTahun2->assessments()->create([
                'question' => 'Apakah unit yang paling sesuai digunakan untuk menyukat isi padu sebotol kecil ubat vitamin adik?',
                'option_a' => 'Kilogram (kg)',
                'option_b' => 'Meter (m)',
                'option_c' => 'Mililiter (ml)',
                'option_d' => 'Liter (l)',
                'correct_option' => 'c',
            ]);
        }

        // -------------------------------------------------------------
        // 14. KSSM Secondary Mathematics Pilot: Tingkatan 4 (10 bab)
        // Chapter content lives in kssm_curriculum.php
        // -------------------------------------------------------------
        foreach (require __DIR__.'/kssm_curriculum.php' as $def) {
            $course = Course::updateOrCreate(
                ['title' => $def['title']],
                [
                    'description' => $def['description'],
                    'instructor_id' => $staffId,
                    'status' => 'published',
                    'course_mode' => 'school',
                    'academic_year' => $def['academic_year'],
                    'category_logo' => $def['category_logo'],
                    'billing_type' => 'free',
                    'price' => 0.00,
                    'cert_title' => $def['cert_title'],
                    'cert_url' => $def['pdf'],
                    'bundle_title' => $def['bundle_title'],
                    'bundle_url' => $def['pdf'],
                ]
            );

            foreach ($def['chapters'] as $i => $chapter) {
                $this->seedKssmChapter($course, $i + 1, $chapter, $def['pdf']);
            }
            $this->seedKssmFinal($course, $def['final']);
        }

        // Ensure all adult/professional courses default to 'certification' and KSSR courses to 'school'
        Course::whereNull('course_mode')->update(['course_mode' => 'certification']);
        Course::where('title', 'like', '%KSSR%')
            ->orWhere('academic_year', 'like', '%KSSR%')
            ->update(['course_mode' => 'school']);
    }

    private function seedKssmChapter(Course $course, int $order, array $chapter, string $pdf): void
    {
        $video = 'https://www.youtube.com/watch?v='.$chapter['v'];
        $notes = implode("\n", array_map(fn ($n) => "- {$n}", $chapter['notes']));

        $module = $course->modules()->updateOrCreate(
            ['course_id' => $course->id, 'order' => $order],
            [
                'title' => $chapter['title'],
                'description' => $chapter['sub'],
                'duration' => 1500,
                'content_type' => 'link',
                'media_url' => $video,
                'transcript' => "### Nota {$chapter['title']}\n\n{$notes}",
            ]
        );

        $lessons = [
            ['title' => "Subtopik {$order}.1: {$chapter['sub']}", 'type' => 'video', 'url' => $video, 'content' => $notes],
            ['title' => "Subtopik {$order}.2: Rujukan Buku Teks Bab {$order} (PDF)", 'type' => 'pdf', 'url' => $pdf, 'content' => "Rujuk Bab {$order} dalam buku teks rasmi KPM."],
        ];
        foreach ($lessons as $i => $lesson) {
            $module->lessons()->updateOrCreate(
                ['module_id' => $module->id, 'order' => $i + 1],
                [
                    'title' => $lesson['title'],
                    'content_type' => $lesson['type'],
                    'content_url' => $lesson['url'],
                    'duration' => 750,
                    'content' => "### {$lesson['title']}\n\n{$lesson['content']}",
                    'transcript' => $lesson['title'],
                ]
            );
        }

        // Replace (not append) so reseeding never leaves stale questions from an older chapter layout.
        $course->assessments()->where('module_id', $module->id)->delete();
        foreach ($chapter['quiz'] as $q) {
            $course->assessments()->create($this->kssmQuestion($q) + ['module_id' => $module->id]);
        }
    }

    private function seedKssmFinal(Course $course, array $questions): void
    {
        if ($course->assessments()->whereNull('module_id')->count() === 0) {
            foreach ($questions as $q) {
                $course->assessments()->create($this->kssmQuestion($q));
            }
        }
    }

    private function kssmQuestion(array $q): array
    {
        [$question, $options, $correct] = $q;

        return [
            'question' => $question,
            'option_a' => $options[0],
            'option_b' => $options[1],
            'option_c' => $options[2],
            'option_d' => $options[3],
            'correct_option' => $correct,
        ];
    }
}
