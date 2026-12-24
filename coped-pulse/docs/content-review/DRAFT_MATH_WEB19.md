# DRAFT: Matematik Tahun 1 (`web-19`), modul `m-26`, `m-27` dan `m-28`

> **STATUS: DRAFT. The product owner approved the format. Do not copy into `webCourses.json` until a Tahun 1 teacher has reviewed the content.**

**Course ID:** `web-19` (unchanged)

# Modul `m-26`: Nombor Hingga 100

* Module ID: `m-26` (unchanged)
* Tajuk modul: **Nombor Hingga 100**
* Lesson IDs: `l-16` and `l-17` are reused. The third subtopic needs a new ID, shown here as `NEW-LESSON`.
* Quiz IDs: `q-31` and `q-32` are reused. The other three are shown as `NEW-Q3` to `NEW-Q5`.
* Activities: they use the existing website modes `counting-box` and `place-value`. The Android app has its own tens-and-ones activities with the same three answers (37, 62, 50).

***

## Subtopik 1 (`l-16`): Banding dan Bilang

### Nota

Ada dua kumpulan benda? Padankan satu dengan satu. Kumpulan yang masih ada baki ialah kumpulan yang **lebih banyak**. Jika tiada baki, dua kumpulan itu **sama banyak**.

Ada banyak benda? Buat kumpulan **sepuluh** dahulu. Bilang 10, 20, 30. Setiap nombor bertambah 10. Ini ialah **pola nombor**. Kemudian, sambung bilang benda yang tinggal.

### Contoh

Kakak ada 9 pasu dan 7 anak pokok cili. Yang manakah lebih banyak?

* Tanam satu anak pokok dalam satu pasu.
* 7 pasu sudah ada pokok.
* 2 pasu masih kosong.
* Jadi, **pasu lebih banyak**. Pasu lebih 2 daripada anak pokok.

### Gambar (SVG asal)

Sembilan pasu coklat sebaris. Tujuh pasu pertama ada pokok hijau. Dua pasu terakhir kosong.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 80" role="img" aria-label="9 pasu, 7 ada pokok">
  <path d="M20 45v25M50 45v25M80 45v25M110 45v25M140 45v25M170 45v25M200 45v25M230 45v25M260 45v25" stroke="#B45309" stroke-width="18"/>
  <path d="M20 15v30M50 15v30M80 15v30M110 15v30M140 15v30M170 15v30M200 15v30" stroke="#22C55E" stroke-width="8"/>
</svg>
```

### Aktiviti (`counting-box`)

* `prompt`: Abah beli satay. Ada 3 bungkus dan 7 cucuk lagi. Satu bungkus ada 10 cucuk. Masukkan semua satay ke dalam kotak.
* `target`: 37
* `icon`: 🍢
* `unitLabel`: cucuk satay
* `hint`: Tekan \[+10] untuk setiap bungkus. Kemudian, tambah satay yang tinggal.

***

## Subtopik 2 (`l-17`): Puluh dan Sa

### Nota

Nombor seperti 83 ada dua digit. Digit di kiri duduk di tempat **puluh**. Digit di kanan duduk di tempat **sa**.

Tempat digit memberitahu **nilainya**. Digit yang sama boleh ada nilai yang lain. Dalam 77, digit 7 di kiri bernilai 70. Digit 7 di kanan bernilai 7.

### Contoh

Kavitha naik bas sekolah nombor 83. Apakah nilai setiap digit?

* Digit 8 di tempat puluh. 8 puluh ialah **80**.
* Digit 3 di tempat sa. 3 sa ialah **3**.
* Semak: 80 + 3 = 83.

### Gambar (SVG asal)

Lapan batang hijau tinggi untuk 8 puluh. Tiga petak kuning kecil untuk 3 sa.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 90" role="img" aria-label="8 puluh dan 3 sa">
  <path d="M15 10v70M35 10v70M55 10v70M75 10v70M95 10v70M115 10v70M135 10v70M155 10v70" stroke="#10B981" stroke-width="12"/>
  <path d="M200 45h14M225 45h14M250 45h14" stroke="#FACC15" stroke-width="14"/>
</svg>
```

### Aktiviti (`place-value`)

* `prompt`: Pak Mat jual kacang panjang. Ada 6 ikat dan 2 batang lagi. Satu ikat ada 10 batang. Bina jumlah kacang panjang dengan blok.
* `target`: 62
* `hint`: Satu ikat sama dengan satu blok Puluh. Satu batang sama dengan satu blok Sa.

***

## Subtopik 3 (`NEW-LESSON`): Bundar kepada Puluh Terdekat

### Nota

Kadang-kadang kita mahu nombor yang mudah disebut. Kita cari nombor puluh yang **paling dekat**.

Lihat digit sa:

* Digit 1 hingga 4: undur ke puluh **sebelum**.
* Digit 6 hingga 9: maju ke puluh **selepas**.
* Digit 5: ada di tengah-tengah. Kita juga maju ke puluh **selepas**.
* Digit 0: nombor itu tidak berubah.

### Contoh

Atuk ada 72 biji kelapa. Kira-kira berapa biji? Bundarkan 72.

* 72 berada antara 70 dan 80.
* Dari 72 ke 70 ada 2 langkah.
* Dari 72 ke 80 ada 8 langkah.
* 70 lebih dekat. Jadi, 72 menjadi **70**.

### Gambar (SVG asal)

Garis nombor dari 70 hingga 80 dengan 11 tanda. Bulatan merah berada pada 72.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 80" role="img" aria-label="Garis nombor 70 hingga 80, tanda pada 72">
  <path d="M20 40h250M20 30v20M45 34v12M70 34v12M95 34v12M120 34v12M145 34v12M170 34v12M195 34v12M220 34v12M245 34v12M270 30v20" stroke="#334155" stroke-width="2"/>
  <circle cx="70" cy="40" r="7" fill="#EF4444"/>
  <text x="20" y="70" text-anchor="middle" font-size="14">70</text>
  <text x="70" y="22" text-anchor="middle" font-size="14">72</text>
  <text x="270" y="70" text-anchor="middle" font-size="14">80</text>
</svg>
```

### Aktiviti (`place-value`)

* `prompt`: Rak buku kelas ada 47 buah buku cerita. Bundarkan 47 kepada puluh terdekat. Bina jawapannya dengan blok.
* `target`: 50
* `hint`: Cari nombor puluh sebelum dan selepas 47. Yang manakah lebih dekat?

***

## Kuiz

### Soalan 1 (`q-31`)

Hujan turun. Ada 12 orang murid dan 9 payung. Seorang murid guna satu payung. Ayat manakah yang betul?

* `conceptHint`: Beri satu payung kepada seorang murid. Kemudian, bilang yang tiada pasangan.
* **A.** Payung lebih 3 daripada murid. *(Belum tepat. Bezanya memang 3, tetapi payung yang habis dahulu.)*
* **B.** Murid dan payung sama banyak. *(Belum tepat. Ada murid yang tidak dapat payung.)*
* **C (Correct).** Murid lebih 3 daripada payung. *(Betul! 9 orang murid dapat payung. 3 orang lagi tiada payung.)*
* **D.** Murid lebih 2 daripada payung. *(Hampir! Murid memang lebih banyak. Cuba bilang dari 9 ke 12 sekali lagi.)*

### Soalan 2 (`q-32`)

Cikgu Lim susun kerusi di dewan. Ada 5 baris. Satu baris ada 10 kerusi. Ada 3 kerusi lagi di tepi pintu. Berapakah jumlah kerusi?

* `conceptHint`: Bilang baris sepuluh-sepuluh dahulu. Kemudian, sambung bilang yang tinggal.
* **A (Correct).** 53 *(Betul! 5 baris ialah 50 kerusi. Tambah 3 kerusi lagi, jadi 53.)*
* **B.** 35 *(Belum tepat. Tempat digit sudah terbalik. Baris sepuluh ada 5, bukan 3.)*
* **C.** 50 *(Hampir! Ini kerusi dalam baris sahaja. Kerusi di tepi pintu belum dikira.)*
* **D.** 8 *(Belum tepat. Ini 5 tambah 3. Ingat, satu baris ada 10 kerusi.)*

### Soalan 3 (`NEW-Q3`)

Suresh masuk acara lari. Nombor pada bajunya ialah 92. Berapakah nilai digit 9?

* `conceptHint`: Lihat di mana digit itu duduk. Tempat puluh atau tempat sa?
* **A.** 9 *(Belum tepat. 9 ialah digitnya. Nilainya bergantung pada tempat digit itu.)*
* **B.** 2 *(Belum tepat. Ini nilai digit yang satu lagi, di tempat sa.)*
* **C.** 92 *(Belum tepat. Ini nilai seluruh nombor, bukan nilai satu digit.)*
* **D (Correct).** 90 *(Betul! Digit 9 di tempat puluh. 9 puluh ialah 90.)*

### Soalan 4 (`NEW-Q4`)

Farah main boling. Digit sa pada markahnya ialah 4. Digit puluh ialah 6. Berapakah markah Farah?

* `conceptHint`: Baca perlahan-lahan. Digit yang manakah perlu ditulis di sebelah kiri?
* **A.** 46 *(Belum tepat. Ini 4 puluh dan 6 sa. Tempatnya sudah bertukar.)*
* **B (Correct).** 64 *(Betul! 6 puluh ialah 60. Tambah 4 sa, jadi 64.)*
* **C.** 10 *(Belum tepat. Ini 6 tambah 4. Tetapi 6 puluh bernilai 60, bukan 6.)*
* **D.** 604 *(Hampir! 60 dan 4 perlu ditambah, bukan ditulis sebelah-menyebelah.)*

### Soalan 5 (`NEW-Q5`)

Ada 78 buah basikal di tempat letak basikal sekolah. Bundarkan 78 kepada puluh terdekat.

* `conceptHint`: Cari nombor puluh sebelum dan selepas nombor ini. Kira langkah ke setiap satu.
* **A.** 70 *(Belum tepat. Dari 78 ke 70 ada 8 langkah. Ada puluh yang lebih dekat.)*
* **B.** 75 *(Belum tepat. 75 memang dekat, tetapi 75 bukan nombor puluh.)*
* **C.** 90 *(Belum tepat. Ini nombor puluh, tetapi terlalu jauh dari 78.)*
* **D (Correct).** 80 *(Betul! Dari 78 ke 80 hanya 2 langkah.)*

**Kedudukan jawapan betul:** C, A, D, B, D.

***

# Modul `m-27`: Tambah Dalam Lingkungan 100

* Module ID: `m-27` (unchanged)
* Lesson IDs: `l-18` is reused for subtopik 1. The other two are shown as `NEW-LESSON-2` and `NEW-LESSON-3`.
* Quiz IDs: `q-33` and `q-34` are reused. The other three are shown as `NEW-Q3` to `NEW-Q5`.
* Regrouping is included, because the current module already covers it.

***

## Subtopik 1 (`l-18`): Maksud Tambah

### Nota

Ada dua kumpulan? Satukan, kemudian cari **jumlah**. Ini dinamakan **tambah**.

Tanda **+** dibaca “tambah”. Tanda **=** dibaca “sama dengan”.

Mula dengan nombor yang lebih besar. Kemudian, bilang terus. Jika susunan nombor ditukar, jumlahnya tetap sama.

### Contoh

Ada 13 biji cawan di atas meja kenduri. Mei Xin letak 4 biji lagi. Berapakah jumlah cawan?

* Mula dengan 13.
* Bilang terus 4 langkah: 14, 15, 16, 17.
* Ayat matematik: 13 + 4 = 17.
* Jadi, jumlahnya **17 biji cawan**.

### Gambar (SVG asal)

Tiga belas petak biru untuk cawan yang sudah ada. Empat petak jingga untuk cawan yang baru.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 56" role="img" aria-label="13 petak biru dan 4 petak jingga">
  <path d="M12 20v16M27 20v16M42 20v16M57 20v16M72 20v16M87 20v16M102 20v16M117 20v16M132 20v16M147 20v16M162 20v16M177 20v16M192 20v16" stroke="#2563EB" stroke-width="10"/>
  <path d="M222 20v16M237 20v16M252 20v16M267 20v16" stroke="#F97316" stroke-width="10"/>
</svg>
```

### Aktiviti (`counting-box`)

* `prompt`: Arjun sapu halaman. Dia kumpul 24 helai daun kering. Adiknya kumpul 5 helai lagi. Masukkan semua daun ke dalam kotak.
* `target`: 29
* `icon`: 🍂
* `unitLabel`: helai daun
* `hint`: Masukkan daun Arjun dahulu. Kemudian, tambah daun adiknya satu demi satu.

***

## Subtopik 2 (`NEW-LESSON-2`): Tambah Tanpa Mengumpul Semula

### Nota

Tulis nombor dalam **bentuk lazim**. Letak sa di bawah sa. Letak puluh di bawah puluh.

Tambah **sa** dahulu. Selepas itu, tambah **puluh**.

Jika jumlah sa ialah 9 atau kurang, tulis terus jumlah itu.

### Contoh

Rak kiri di surau ada 41 pasang kasut. Rak kanan ada 26 pasang. Hafiz kira semuanya. Berapakah jumlah kasut?

* Tambah sa: 1 + 6 = 7.
* Tambah puluh: 4 + 2 = 6.
* 6 puluh dan 7 sa ialah 67.
* Jadi, jumlahnya **67 pasang kasut**.

### Gambar (SVG asal)

Bentuk lazim 41 + 26 = 67. Digit puluh sebaris di kiri. Digit sa sebaris di kanan.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 170" role="img" aria-label="Bentuk lazim 41 tambah 26 sama dengan 67">
  <g font-size="14" text-anchor="middle" fill="#334155"><text x="90" y="16">puluh</text><text x="140" y="16">sa</text></g>
  <g font-size="28" text-anchor="middle" fill="#0F172A"><text x="90" y="66">4</text><text x="140" y="66">1</text><text x="45" y="102">+</text><text x="90" y="102">2</text><text x="140" y="102">6</text><text x="90" y="150">6</text><text x="140" y="150">7</text></g>
  <path d="M60 114h110M60 160h110" stroke="#334155" stroke-width="2"/>
</svg>
```

### Aktiviti (`place-value`)

* `prompt`: Mak Cik Rohani goreng 32 keping keropok. Dia goreng 16 keping lagi. Bina jumlah keropok dengan blok.
* `target`: 48
* `hint`: Tambah sa dengan sa. Kemudian, tambah puluh dengan puluh.

***

## Subtopik 3 (`NEW-LESSON-3`): Tambah Dengan Mengumpul Semula

### Nota

Kadang-kadang jumlah sa ialah **10 atau lebih**. Tempat sa hanya boleh ada satu digit.

Kumpulkan 10 sa. Jadikannya **1 puluh**. Ini dinamakan **mengumpul semula**.

Tulis baki sa di tempat sa. Tulis 1 kecil di atas tempat puluh. Tambah 1 itu bersama puluh yang lain.

### Contoh

Pak Cik Zaki pasang 46 keping jubin biru dan 28 keping jubin putih. Berapakah jumlah jubin?

* Tambah sa: 6 + 8 = 14.
* Dalam 14 ada 1 puluh dan 4 sa. Tulis 4. Bawa 1 puluh.
* Tambah puluh: 1 + 4 + 2 = 7.
* Jadi, jumlahnya **74 keping jubin**.

### Gambar (SVG asal)

Bentuk lazim 46 + 28 = 74. Angka 1 kecil berwarna merah berada di atas tempat puluh.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 170" role="img" aria-label="Bentuk lazim 46 tambah 28 sama dengan 74, dengan 1 puluh dibawa">
  <g font-size="14" text-anchor="middle" fill="#334155"><text x="90" y="16">puluh</text><text x="140" y="16">sa</text></g>
  <g font-size="28" text-anchor="middle" fill="#0F172A"><text x="90" y="66">4</text><text x="140" y="66">6</text><text x="45" y="102">+</text><text x="90" y="102">2</text><text x="140" y="102">8</text><text x="90" y="150">7</text><text x="140" y="150">4</text></g>
  <path d="M60 114h110M60 160h110" stroke="#334155" stroke-width="2"/>
  <text x="90" y="38" font-size="17" text-anchor="middle" fill="#DC2626">1</text>
</svg>
```

### Aktiviti (`place-value`)

* `prompt`: Aina kutip 27 kulit siput di pantai. Adik kutip 45 lagi. Bina jumlah kulit siput dengan blok.
* `target`: 72
* `hint`: Jumlah sa lebih daripada 9. Kumpulkan 10 sa untuk dapat 1 puluh.

***

## Kuiz

### Soalan 1 (`q-33`)

Pak Cik Zaki ada 15 ekor ayam dan 4 ekor kambing. Ayat manakah yang betul untuk jumlah haiwan itu?

* `conceptHint`: Dua kumpulan disatukan. Mula dengan nombor yang lebih besar, kemudian bilang terus.
* **A.** 15 − 4 = 11 *(Belum tepat. Ini tolak. Untuk mencari jumlah, kita perlu tambah.)*
* **B (Correct).** 15 + 4 = 19 *(Betul! Mula di 15. Melangkah 4 kali, dan kita sampai di 19.)*
* **C.** 15 + 4 = 18 *(Hampir! Nombor 15 sudah dikira sebagai langkah pertama. Langkah pertama ialah 16.)*
* **D.** 15 + 4 = 55 *(Belum tepat. 4 sa sudah ditambah di tempat puluh. Tambah 4 di tempat sa.)*

### Soalan 2 (`q-34`)

Sebuah feri bawa 52 orang dewasa dan 34 orang kanak-kanak. Berapakah jumlah penumpang?

* `conceptHint`: Susun dalam bentuk lazim. Tambah sa dahulu, kemudian puluh.
* **A.** 18 *(Belum tepat. Ini 52 tolak 34. Soalan ini mencari jumlah, jadi kita tambah.)*
* **B.** 84 *(Hampir! Puluh sudah betul, tetapi 2 sa pada 52 terlupa ditambah.)*
* **C.** 96 *(Belum tepat. Ada 1 puluh yang terlebih. 2 sa tambah 4 sa hanya 6, jadi tidak perlu mengumpul semula.)*
* **D (Correct).** 86 *(Betul! 2 sa tambah 4 sa ialah 6 sa. 5 puluh tambah 3 puluh ialah 8 puluh.)*

### Soalan 3 (`NEW-Q3`)

Aina buat 58 keping kad ucapan. Hafiz buat 17 keping. Berapakah jumlah kad mereka?

* `conceptHint`: Lihat jumlah sa. Adakah lebih daripada 9?
* **A (Correct).** 75 *(Betul! 8 + 7 = 15. Tulis 5 dan bawa 1 puluh. Kemudian, 1 + 5 + 1 = 7.)*
* **B.** 65 *(Hampir! 1 puluh yang dibawa terlupa ditambah di tempat puluh.)*
* **C.** 615 *(Belum tepat. 15 ditulis terus di tempat sa. Ini terlupa mengumpul semula.)*
* **D.** 41 *(Belum tepat. Ini 58 tolak 17. Untuk mencari jumlah, kita tambah.)*

### Soalan 4 (`NEW-Q4`)

Divya mengira 49 + 27. Dia dapat 16 sa. Apakah yang perlu dia buat?

* `conceptHint`: Tempat sa hanya boleh ada satu digit. Fikirkan berapa puluh dan berapa sa dalam 16.
* **A.** Tulis 16 di tempat sa. *(Belum tepat. Ini terlupa mengumpul semula. Tempat sa hanya boleh ada satu digit.)*
* **B.** Tulis 1 di tempat sa. Bawa 6 ke tempat puluh. *(Hampir! Digitnya sudah tertukar. 16 ada 1 puluh dan 6 sa.)*
* **C (Correct).** Tulis 6 di tempat sa. Bawa 1 ke tempat puluh. *(Betul! 1 puluh dibawa, dan 6 sa tinggal. Jawapan akhirnya 76.)*
* **D.** Tulis 6 di tempat sa. Buang 1 itu. *(Belum tepat. 1 itu bernilai 1 puluh. Jika dibuang, jumlahnya kurang 10.)*

### Soalan 5 (`NEW-Q5`)

Balang merah ada 36 biji asam. Balang hijau ada 54 biji asam. Berapakah jumlah asam?

* `conceptHint`: Tambah sa dahulu. Jika jumlah sa ialah 10, apakah digit yang tinggal di tempat sa?
* **A.** 80 *(Hampir! 6 + 4 = 10, tetapi 1 puluh yang dibawa terlupa ditambah.)*
* **B (Correct).** 90 *(Betul! 6 + 4 = 10. Tulis 0 dan bawa 1 puluh. Kemudian, 1 + 3 + 5 = 9.)*
* **C.** 18 *(Belum tepat. Ini beza antara dua balang. Soalan ini mencari jumlah.)*
* **D.** 100 *(Belum tepat. 1 puluh yang dibawa sudah ditambah dua kali. Tambah sekali sahaja.)*

**Kedudukan jawapan betul:** B, D, A, C, B.

***

# Modul `m-28`: Tolak Dalam Lingkungan 100

* Module ID: `m-28` (unchanged)
* Lesson IDs: `l-19` is reused for subtopik 1. The other two are shown as `NEW-LESSON-2` and `NEW-LESSON-3`.
* Quiz IDs: `q-35` and `q-36` are reused. The other three are shown as `NEW-Q3` to `NEW-Q5`.
* Regrouping is included, because the current module already covers it.

***

## Subtopik 1 (`l-19`): Baki dan Beza

### Nota

Tanda **−** dibaca “tolak”. Kita tolak untuk mencari **baki** atau **beza**.

**Baki** ialah bilangan yang tinggal selepas sebahagian diambil.

**Beza** memberitahu berapa lebih atau berapa kurang satu kumpulan daripada yang lain.

Mula dengan nombor yang lebih besar. Kemudian, bilang undur.

### Contoh

Danial lompat tali 18 kali. Priya lompat 5 kali. Berapakah beza lompatan mereka?

* Mula dengan nombor yang lebih besar, iaitu 18.
* Bilang undur 5 langkah: 17, 16, 15, 14, 13.
* Ayat matematik: 18 − 5 = 13.
* Jadi, bezanya **13 kali**. Danial lompat lebih banyak.

### Gambar (SVG asal)

Baris atas ada lapan belas petak biru untuk Danial. Baris bawah ada lima petak jingga untuk Priya. Petak biru yang tiada pasangan ialah beza.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 72" role="img" aria-label="18 petak biru di atas, 5 petak jingga di bawah">
  <path d="M12 12v16M27 12v16M42 12v16M57 12v16M72 12v16M87 12v16M102 12v16M117 12v16M132 12v16M147 12v16M162 12v16M177 12v16M192 12v16M207 12v16M222 12v16M237 12v16M252 12v16M267 12v16" stroke="#2563EB" stroke-width="10"/>
  <path d="M12 44v16M27 44v16M42 44v16M57 44v16M72 44v16" stroke="#F97316" stroke-width="10"/>
</svg>
```

### Aktiviti (`counting-box`)

* `prompt`: Ada 28 ekor itik di tasik. 4 ekor naik ke darat. Masukkan itik yang masih berenang ke dalam kotak.
* `target`: 24
* `icon`: 🦆
* `unitLabel`: ekor itik
* `hint`: Mula dengan semua itik. Kemudian, bilang undur untuk itik yang naik ke darat.

***

## Subtopik 2 (`NEW-LESSON-2`): Tolak Tanpa Mengumpul Semula

### Nota

Nombor yang **lebih besar** duduk di atas. Letak sa di bawah sa. Letak puluh di bawah puluh.

Tolak **sa** dahulu. Selepas itu, tolak **puluh**.

Mahu semak? Tambah jawapan dengan nombor yang ditolak. Kamu mesti dapat nombor di atas semula.

### Contoh

Ada 69 orang menunggu kereta api. 37 orang sudah naik. Berapa orang masih menunggu?

* Tolak sa: 9 − 7 = 2.
* Tolak puluh: 6 − 3 = 3.
* Semak: 32 + 37 = 69.
* Jadi, **32 orang** masih menunggu.

### Gambar (SVG asal)

Bentuk lazim 69 − 37 = 32. Digit puluh sebaris di kiri. Digit sa sebaris di kanan.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 170" role="img" aria-label="Bentuk lazim 69 tolak 37 sama dengan 32">
  <g font-size="14" text-anchor="middle" fill="#334155"><text x="90" y="16">puluh</text><text x="140" y="16">sa</text></g>
  <g font-size="28" text-anchor="middle" fill="#0F172A"><text x="90" y="66">6</text><text x="140" y="66">9</text><text x="45" y="102">−</text><text x="90" y="102">3</text><text x="140" y="102">7</text><text x="90" y="150">3</text><text x="140" y="150">2</text></g>
  <path d="M60 114h110M60 160h110" stroke="#334155" stroke-width="2"/>
</svg>
```

### Aktiviti (`place-value`)

* `prompt`: Ada 68 biji belon di padang. 25 biji terbang ke langit. Bina baki belon dengan blok.
* `target`: 43
* `hint`: Tolak sa daripada sa. Kemudian, tolak puluh daripada puluh.

***

## Subtopik 3 (`NEW-LESSON-3`): Tolak Dengan Mengumpul Semula

### Nota

Kadang-kadang digit sa di atas **tidak cukup** untuk ditolak. Jangan terbalikkan digit itu.

Ambil **1 puluh**. Leraikannya menjadi **10 sa**. Sekarang, sa sudah cukup.

Ingat, tempat puluh sudah kurang 1. Tolak sa dahulu. Selepas itu, tolak puluh.

### Contoh

Wei Jie kumpul 74 botol kosong. 45 botol sudah dihantar untuk dikitar semula. Berapakah baki botol?

* Lihat sa. 4 lebih kecil daripada 5, jadi sa tidak cukup.
* Ambil 1 puluh. Sekarang ada 6 puluh dan 14 sa.
* Tolak sa: 14 − 5 = 9.
* Tolak puluh: 6 − 4 = 2.
* Jadi, bakinya **29 botol**.

### Gambar (SVG asal)

Bentuk lazim 74 − 45 = 29. Digit 7 dipotong dan menjadi 6. Digit 4 dipotong dan menjadi 14. Nombor baharu berwarna merah.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 170" role="img" aria-label="Bentuk lazim 74 tolak 45 sama dengan 29, dengan 1 puluh diambil">
  <g font-size="14" text-anchor="middle" fill="#334155"><text x="90" y="16">puluh</text><text x="140" y="16">sa</text></g>
  <g font-size="28" text-anchor="middle" fill="#0F172A"><text x="90" y="66">7</text><text x="140" y="66">4</text><text x="45" y="102">−</text><text x="90" y="102">4</text><text x="140" y="102">5</text><text x="90" y="150">2</text><text x="140" y="150">9</text></g>
  <path d="M60 114h110M60 160h110" stroke="#334155" stroke-width="2"/>
  <path d="M78 68L102 44M128 68L152 44" stroke="#DC2626" stroke-width="2"/>
  <g font-size="17" text-anchor="middle" fill="#DC2626"><text x="90" y="38">6</text><text x="140" y="38">14</text></g>
</svg>
```

### Aktiviti (`place-value`)

* `prompt`: Sebuah lori bawa 82 kotak ubi. 47 kotak sudah diturunkan. Bina baki kotak dengan blok.
* `target`: 35
* `hint`: 2 lebih kecil daripada 7, jadi sa tidak cukup. Ambil 1 puluh dahulu.

***

## Kuiz

### Soalan 1 (`q-35`)

Pasukan Merah dapat 17 mata. Pasukan Biru dapat 6 mata. Berapakah beza mata mereka?

* `conceptHint`: Beza ialah berapa lebih satu pasukan daripada yang lain. Bilang undur dari nombor yang lebih besar.
* **A.** 23 *(Belum tepat. Mata dua pasukan sudah ditambah. Untuk mencari beza, kita tolak.)*
* **B.** 12 *(Hampir! Nombor 17 sudah dikira sebagai langkah pertama. Langkah pertama ialah 16.)*
* **C.** 17 *(Belum tepat. Ini mata Pasukan Merah sahaja. Mata Pasukan Biru terlupa ditolak.)*
* **D (Correct).** 11 *(Betul! 17 − 6 = 11. Pasukan Merah lebih 11 mata.)*

### Soalan 2 (`q-36`)

Sebuah sarang lebah ada 96 petak. 54 petak sudah berisi madu. Berapa petak masih kosong?

* `conceptHint`: Susun dalam bentuk lazim. Tolak sa dahulu, kemudian puluh.
* **A.** 24 *(Hampir! Digitnya sudah tertukar tempat. 4 ialah puluh dan 2 ialah sa.)*
* **B (Correct).** 42 *(Betul! 6 sa tolak 4 sa ialah 2 sa. 9 puluh tolak 5 puluh ialah 4 puluh.)*
* **C.** 46 *(Belum tepat. Puluh sudah ditolak, tetapi 4 sa terlupa ditolak.)*
* **D.** 92 *(Belum tepat. Sa sudah ditolak, tetapi 5 puluh terlupa ditolak.)*

### Soalan 3 (`NEW-Q3`)

Priya ada 61 helai kertas warna. Dia guna 24 helai untuk buat tanglung. Berapakah baki kertas?

* `conceptHint`: Lihat tempat sa. Adakah digit di atas cukup untuk ditolak?
* **A.** 47 *(Hampir! 1 puluh sudah ditukar, tetapi tempat puluh terlupa dikurangkan 1.)*
* **B.** 43 *(Belum tepat. Digit sa sudah diterbalikkan menjadi 4 − 1. Kita perlu mengumpul semula.)*
* **C (Correct).** 37 *(Betul! 11 sa tolak 4 sa ialah 7 sa. 5 puluh tolak 2 puluh ialah 3 puluh.)*
* **D.** 85 *(Belum tepat. Ini 61 tambah 24. Kertas sudah diguna, jadi bakinya mesti kurang daripada 61.)*

### Soalan 4 (`NEW-Q4`)

Danial mengira 52 − 36. Di tempat sa, 2 lebih kecil daripada 6. Apakah yang perlu dia buat?

* `conceptHint`: Tempat puluh boleh membantu tempat sa. Fikirkan nilai 1 puluh.
* **A (Correct).** Ambil 1 puluh. Tempat sa jadi 12 dan tempat puluh jadi 4. *(Betul! 12 − 6 = 6 dan 4 − 3 = 1. Jawapan akhirnya 16.)*
* **B.** Terbalikkan. Kira 6 − 2 dan tulis 4. *(Belum tepat. Digit sa tidak boleh diterbalikkan. Kita perlu mengumpul semula.)*
* **C.** Tulis 0 di tempat sa. *(Belum tepat. Sa yang tidak cukup bukan bermaksud 0. Kita perlu mengumpul semula.)*
* **D.** Tempat sa jadi 12. Tempat puluh kekal 5. *(Hampir! Tempat puluh terlupa dikurangkan 1. 1 puluh itu sudah diambil.)*

### Soalan 5 (`NEW-Q5`)

Mak Long ada 80 helai daun pisang. Dia guna 53 helai untuk bungkus nasi lemak. Berapakah baki daun pisang?

* `conceptHint`: Tempat sa ada 0. Dari manakah kita boleh dapatkan 10 sa?
* **A.** 37 *(Hampir! 1 puluh sudah ditukar, tetapi tempat puluh terlupa dikurangkan 1.)*
* **B.** 33 *(Belum tepat. Digit sa sudah diterbalikkan menjadi 3 − 0. Kita perlu mengumpul semula.)*
* **C (Correct).** 27 *(Betul! 10 sa tolak 3 sa ialah 7 sa. 7 puluh tolak 5 puluh ialah 2 puluh.)*
* **D.** 30 *(Belum tepat. Hanya 5 puluh yang ditolak. 3 sa terlupa ditolak.)*

**Kedudukan jawapan betul:** D, B, C, A, C.

***

## Before this can ship

1. **Teacher check:** a Tahun 1 teacher should review all three modules with `TEACHER_REVIEW_TAHUN1.md`.
2. **Final assessment (`q-37` to `q-41`):** not changed by this draft. `q-39` asks about counting in fives, which no module teaches; `m-26` only shows counting in tens. `q-37`, `q-38`, `q-40` and `q-41` reuse textbook numbers, and `q-41` also reuses a textbook story.
3. **Website activities:** the modes already work, but their questions are a fixed list inside `MathPlayground.jsx`. These activities need a small data edit there.
4. **Android activities:** `m-26` has the same three answers as this draft. `m-27` and `m-28` share the answers 48, 72, 43 and 35, but some stories differ, and the first activity in each module here (29 and 24) is new. One Android hint in `m-27` still says "campur".
5. **Pictures:** the Android lesson text cannot show SVG or images yet.
6. **Existing phones:** the app keeps its first saved copy of the lessons, so new lesson text will not reach phones that already have the app until an update step is built.
7. **Topics left out:** number combinations, number order and counting in twos or fives (`m-26`), and making up addition and subtraction stories (`m-28`).
