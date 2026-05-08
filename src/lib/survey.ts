export type CategoryKey =
  | "Karakter & Integritas"
  | "Keteladanan & Spiritual"
  | "Visi & Strategi"
  | "Komunikasi & Influence"
  | "Manajemen Tim & Ketahanan";

export type SurveyQuestion = {
  id: number;
  category: CategoryKey;
  text: string;
};

export const QUESTIONS: SurveyQuestion[] = [
  { id: 1, category: "Karakter & Integritas", text: "Saya berani menegur atau mengingatkan teman secara langsung jika melihat sesuatu yang salah/melanggar." },
  { id: 2, category: "Karakter & Integritas", text: "Saya tetap menjaga diri dari maksiat meskipun sedang sendirian dan tidak ada orang lain yang melihat." },
  { id: 3, category: "Karakter & Integritas", text: "Saya berani mengakui kesalahan, meminta maaf, dan bertanggung jawab memperbaikinya jika berbuat salah." },
  { id: 4, category: "Karakter & Integritas", text: "Saya berani menolak dengan tegas jika ada teman yang mengajak melakukan hal yang salah/negatif." },
  { id: 5, category: "Karakter & Integritas", text: "Saya menyadari bahwa lingkungan pergaulan sangat mempengaruhi diri saya, sehingga saya selektif dalam memilih teman dekat." },
  { id: 6, category: "Keteladanan & Spiritual", text: "Saya berusaha menjaga ibadah wajib dan sunnah tepat waktu sebagai bentuk tanggung jawab pribadi." },
  { id: 7, category: "Keteladanan & Spiritual", text: "Saya merasa tidak nyaman jika perkataan saya tidak sesuai dengan perbuatan yang saya lakukan." },
  { id: 8, category: "Keteladanan & Spiritual", text: "Ketika saya diberikan amanah, saya akan menyelesaikannya tepat waktu meskipun tanpa pengawasan." },
  { id: 9, category: "Keteladanan & Spiritual", text: "Saya berani berkata jujur meskipun hal tersebut berisiko bagi posisi saya." },
  { id: 10, category: "Visi & Strategi", text: "Saya memiliki ide inovasi kegiatan dakwah agar lebih menarik bagi siswa umum." },
  { id: 11, category: "Visi & Strategi", text: "Saya mampu memetakan kekuatan dan kelemahan Rohis saat ini secara objektif." },
  { id: 12, category: "Visi & Strategi", text: "Saya selalu memikirkan solusi alternatif sebelum memutuskan sebuah langkah organisasi." },
  { id: 13, category: "Visi & Strategi", text: "Saya memahami cara menyinkronkan program Rohis dengan kebijakan sekolah/OSIS." },
  { id: 14, category: "Komunikasi & Influence", text: "Saya percaya diri saat menyampaikan materi atau berbicara di depan audiens yang banyak." },
  { id: 15, category: "Komunikasi & Influence", text: "Saya mampu menjelaskan program kerja secara persuasif sehingga teman-teman tertarik membantu." },
  { id: 16, category: "Komunikasi & Influence", text: "Saya aktif mendengar keluhan atau masukan dari anggota tanpa memotong pembicaraan." },
  { id: 17, category: "Komunikasi & Influence", text: "Saya bisa menyesuaikan gaya bicara saat menghadapi siswa dengan latar belakang berbeda." },
  { id: 18, category: "Manajemen Tim & Ketahanan", text: "Saya lebih suka bekerja bersama tim (delegasi) daripada mengerjakan semuanya sendirian." },
  { id: 19, category: "Manajemen Tim & Ketahanan", text: "Saya peduli pada perkembangan kondisi spiritual dan mental anggota tim saya." },
  { id: 20, category: "Manajemen Tim & Ketahanan", text: "Saya mampu mengelola konflik antaranggota dengan kepala dingin dan tidak memihak." },
  { id: 21, category: "Manajemen Tim & Ketahanan", text: "Saya siap meluangkan waktu lebih untuk membimbing adik kelas (kaderisasi)." },
  { id: 22, category: "Manajemen Tim & Ketahanan", text: "Saya tetap konsisten menjalankan tugas organisasi meskipun sedang sibuk dengan urusan akademik." },
  { id: 23, category: "Manajemen Tim & Ketahanan", text: "Saya tidak mudah terbawa emosi saat rencana kegiatan tidak berjalan sesuai harapan." },
  { id: 24, category: "Manajemen Tim & Ketahanan", text: "Saya terbuka terhadap kritik keras dan menjadikannya bahan evaluasi diri." }
];

export const CATEGORIES: CategoryKey[] = [
  "Karakter & Integritas",
  "Keteladanan & Spiritual",
  "Visi & Strategi",
  "Komunikasi & Influence",
  "Manajemen Tim & Ketahanan"
];

export function getCategory(total: number): string {
  if (total >= 105) return "Strong Visionary Leader";
  if (total >= 85) return "Reliable Manager";
  if (total >= 65) return "Potential Leader";
  return "Supporting Member";
}

export type AyatItem = {
  arabic: string;
  latin: string;
  terjemah: string;
  surah: string;
};

export type QuoteItem = {
  text: string;
  source: string;
};

/**
 * Pool ayat Al-Quran per kategori — 5 ayat per kategori.
 * Satu ayat dipilih secara deterministik berdasarkan total skor peserta
 * sehingga setiap orang bisa mendapat ayat yang berbeda meski level sama.
 */
export const AYAT_POOL: Record<string, AyatItem[]> = {
  "Strong Visionary Leader": [
    {
      arabic: "وَجَعَلْنَاهُمْ أَئِمَّةً يَهْدُونَ بِأَمْرِنَا وَأَوْحَيْنَا إِلَيْهِمْ فِعْلَ الْخَيْرَاتِ",
      latin: "Wa ja'alnāhum a'immatan yahdūna bi amrinā wa awḥaynā ilayhim fi'lal khayrāt",
      terjemah: "Dan Kami jadikan mereka pemimpin-pemimpin yang memberi petunjuk dengan perintah Kami, dan Kami wahyukan kepada mereka agar berbuat kebaikan.",
      surah: "QS. Al-Anbiya: 73"
    },
    {
      arabic: "إِنَّ اللَّهَ يُحِبُّ الَّذِينَ يُقَاتِلُونَ فِي سَبِيلِهِ صَفًّا كَأَنَّهُم بُنْيَانٌ مَّرْصُوصٌ",
      latin: "Innallāha yuḥibbullażīna yuqātilūna fī sabīlihī ṣaffan ka'annahum bunyānun marṣūṣ",
      terjemah: "Sesungguhnya Allah mencintai orang-orang yang berjuang di jalan-Nya dalam barisan yang teratur, seakan-akan mereka seperti bangunan yang tersusun kokoh.",
      surah: "QS. As-Saff: 4"
    },
    {
      arabic: "وَشَاوِرْهُمْ فِي الْأَمْرِ ۖ فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ",
      latin: "Wa syāwirhum fil amr, fa iżā 'azamta fatawakkal 'alallāh",
      terjemah: "Dan bermusyawarahlah dengan mereka dalam urusan itu. Kemudian apabila kamu telah membulatkan tekad, maka bertawakallah kepada Allah.",
      surah: "QS. Ali Imran: 159"
    },
    {
      arabic: "يَا دَاوُودُ إِنَّا جَعَلْنَاكَ خَلِيفَةً فِي الْأَرْضِ فَاحْكُم بَيْنَ النَّاسِ بِالْحَقِّ",
      latin: "Yā Dāwūdu innā ja'alnāka khalīfatan fil arḍi faḥkum baynan nāsi bil ḥaqq",
      terjemah: "Wahai Dawud, sesungguhnya Kami menjadikanmu khalifah di bumi, maka berilah keputusan di antara manusia dengan adil.",
      surah: "QS. Sad: 26"
    },
    {
      arabic: "الَّذِينَ إِن مَّكَّنَّاهُمْ فِي الْأَرْضِ أَقَامُوا الصَّلَاةَ وَآتَوُا الزَّكَاةَ وَأَمَرُوا بِالْمَعْرُوفِ وَنَهَوْا عَنِ الْمُنكَرِ",
      latin: "Allażīna im makkannāhum fil arḍi aqāmuṣ ṣalāta wa ātawuz zakāta wa amarū bil ma'rūfi wa nahaw 'anil munkar",
      terjemah: "Orang-orang yang jika Kami beri kedudukan di bumi, mereka mendirikan shalat, menunaikan zakat, menyuruh berbuat kebaikan, dan mencegah kemungkaran.",
      surah: "QS. Al-Hajj: 41"
    }
  ],
  "Reliable Manager": [
    {
      arabic: "إِنَّ اللَّهَ يَأْمُرُكُمْ أَن تُؤَدُّوا الْأَمَانَاتِ إِلَىٰ أَهْلِهَا",
      latin: "Innallāha ya'murukum an tu'addūl amānāti ilā ahlihā",
      terjemah: "Sesungguhnya Allah menyuruh kamu menyampaikan amanat kepada yang berhak menerimanya.",
      surah: "QS. An-Nisa: 58"
    },
    {
      arabic: "وَالَّذِينَ هُمْ لِأَمَانَاتِهِمْ وَعَهْدِهِمْ رَاعُونَ",
      latin: "Wallażīna hum li amānātihim wa 'ahdihim rā'ūn",
      terjemah: "Dan orang-orang yang memelihara amanat-amanat dan janjinya.",
      surah: "QS. Al-Mu'minun: 8"
    },
    {
      arabic: "يَا أَيُّهَا الَّذِينَ آمَنُوا أَوْفُوا بِالْعُقُودِ",
      latin: "Yā ayyuhallażīna āmanū aufū bil 'uqūd",
      terjemah: "Wahai orang-orang yang beriman, penuhilah janji-janji.",
      surah: "QS. Al-Ma'idah: 1"
    },
    {
      arabic: "إِنَّ خَيْرَ مَنِ اسْتَأْجَرْتَ الْقَوِيُّ الْأَمِينُ",
      latin: "Inna khayra man ista'jarta al qawiyyul amīn",
      terjemah: "Sesungguhnya orang yang paling baik yang kamu ambil untuk bekerja adalah orang yang kuat lagi dapat dipercaya.",
      surah: "QS. Al-Qasas: 26"
    },
    {
      arabic: "وَأَوْفُوا بِالْعَهْدِ ۖ إِنَّ الْعَهْدَ كَانَ مَسْئُولًا",
      latin: "Wa aufū bil 'ahd, innal 'ahda kāna mas'ūlā",
      terjemah: "Dan penuhilah janji, sesungguhnya janji itu pasti diminta pertanggungjawabannya.",
      surah: "QS. Al-Isra: 34"
    }
  ],
  "Potential Leader": [
    {
      arabic: "وَقُل رَّبِّ زِدْنِي عِلْمًا",
      latin: "Wa qur rabbi zidnī 'ilmā",
      terjemah: "Dan katakanlah: Ya Tuhanku, tambahkanlah ilmu kepadaku.",
      surah: "QS. Taha: 114"
    },
    {
      arabic: "إِنَّ مَعَ الْعُسْرِ يُسْرًا",
      latin: "Inna ma'al 'usri yusrā",
      terjemah: "Sesungguhnya bersama kesulitan ada kemudahan.",
      surah: "QS. Al-Insyirah: 6"
    },
    {
      arabic: "وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ",
      latin: "Wa al laysa lil insāni illā mā sa'ā",
      terjemah: "Dan bahwa manusia hanya memperoleh apa yang telah diusahakannya.",
      surah: "QS. An-Najm: 39"
    },
    {
      arabic: "وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا",
      latin: "Wallażīna jāhadū fīnā lanahdiyannahum subulanā",
      terjemah: "Dan orang-orang yang bersungguh-sungguh di jalan Kami, benar-benar akan Kami tunjukkan kepada mereka jalan-jalan Kami.",
      surah: "QS. Al-Ankabut: 69"
    },
    {
      arabic: "فَإِذَا فَرَغْتَ فَانصَبْ ۝ وَإِلَىٰ رَبِّكَ فَارْغَب",
      latin: "Fa iżā faraghta fanṣab, wa ilā rabbika farghab",
      terjemah: "Maka apabila kamu telah selesai dari suatu urusan, tetaplah bekerja keras untuk urusan yang lain. Dan hanya kepada Tuhanmulah kamu berharap.",
      surah: "QS. Al-Insyirah: 7-8"
    }
  ],
  "Supporting Member": [
    {
      arabic: "وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ",
      latin: "Wa ta'āwanū 'alal birri wat taqwā",
      terjemah: "Dan tolong-menolonglah kamu dalam kebaikan dan ketakwaan.",
      surah: "QS. Al-Ma'idah: 2"
    },
    {
      arabic: "وَاصْبِرْ فَإِنَّ اللَّهَ لَا يُضِيعُ أَجْرَ الْمُحْسِنِينَ",
      latin: "Waṣbir fa innallāha lā yuḍī'u ajral muḥsinīn",
      terjemah: "Dan bersabarlah, sesungguhnya Allah tidak menyia-nyiakan pahala orang-orang yang berbuat kebaikan.",
      surah: "QS. Hud: 115"
    },
    {
      arabic: "إِنَّ اللَّهَ لَا يُغَيِّرُ مَا بِقَوْمٍ حَتَّىٰ يُغَيِّرُوا مَا بِأَنفُسِهِمْ",
      latin: "Innallāha lā yughayyiru mā biqawmin ḥattā yughayyirū mā bi anfusihim",
      terjemah: "Sesungguhnya Allah tidak akan mengubah keadaan suatu kaum sebelum mereka mengubah keadaan diri mereka sendiri.",
      surah: "QS. Ar-Ra'd: 11"
    },
    {
      arabic: "وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا ۝ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ",
      latin: "Wa man yattaqillāha yaj'al lahū makhrajan, wa yarzuqhu min ḥaythu lā yaḥtasib",
      terjemah: "Barangsiapa bertakwa kepada Allah, niscaya Dia akan membukakan jalan keluar baginya, dan Dia memberinya rezeki dari arah yang tidak disangka-sangka.",
      surah: "QS. At-Talaq: 2-3"
    },
    {
      arabic: "يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ",
      latin: "Yarfa'illāhullażīna āmanū minkum wallażīna ūtul 'ilma darajāt",
      terjemah: "Allah akan mengangkat derajat orang-orang yang beriman di antara kamu dan orang-orang yang diberi ilmu beberapa derajat.",
      surah: "QS. Al-Mujadilah: 11"
    }
  ]
};

/**
 * Pool quotes motivasi per kategori — 5 quotes per kategori.
 * Dipilih dari tokoh Islam dan ulama.
 */
export const QUOTE_POOL: Record<string, QuoteItem[]> = {
  "Strong Visionary Leader": [
    { text: "Pemimpin sejati bukan yang paling banyak bicara, tapi yang paling banyak memberi contoh.", source: "Umar bin Khattab" },
    { text: "Jadilah pemimpin yang membawa orang lain lebih dekat kepada Allah, bukan hanya lebih dekat kepadamu.", source: "Hasan Al-Banna" },
    { text: "Kekuatan seorang pemimpin bukan pada otoritasnya, tapi pada kepercayaan yang diberikan orang kepadanya.", source: "Ali bin Abi Thalib" },
    { text: "Visi tanpa tindakan hanyalah mimpi. Tindakan tanpa visi hanyalah membuang waktu. Visi dengan tindakan bisa mengubah dunia.", source: "Ibnu Khaldun" },
    { text: "Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia lainnya.", source: "HR. Ahmad" }
  ],
  "Reliable Manager": [
    { text: "Amanah adalah mahkota seorang pemimpin. Jaga ia lebih dari menjaga nyawamu.", source: "Ali bin Abi Thalib" },
    { text: "Orang yang dapat dipercaya dalam hal kecil, akan dipercaya pula dalam hal besar.", source: "Imam Syafi'i" },
    { text: "Konsistensi dalam kebaikan lebih dicintai Allah daripada kebaikan yang besar tapi sesekali.", source: "HR. Bukhari & Muslim" },
    { text: "Jadilah orang yang ketika berjanji, ia menepati. Ketika diberi amanah, ia menjaga.", source: "Umar bin Khattab" },
    { text: "Keteraturan dalam pekerjaan adalah separuh dari keberhasilan.", source: "Imam Al-Ghazali" }
  ],
  "Potential Leader": [
    { text: "Jangan takut melangkah. Lautan yang dalam pun dimulai dari tepi pantai.", source: "Imam Syafi'i" },
    { text: "Potensi yang tidak diasah adalah amanah yang disia-siakan.", source: "Ibnu Qayyim Al-Jauziyyah" },
    { text: "Setiap orang besar pernah menjadi pemula. Mulailah hari ini, bukan besok.", source: "Hasan Al-Banna" },
    { text: "Ilmu tanpa amal seperti pohon tanpa buah. Amal tanpa ilmu seperti berjalan tanpa arah.", source: "Imam Al-Ghazali" },
    { text: "Kamu tidak harus hebat untuk memulai, tapi kamu harus memulai untuk menjadi hebat.", source: "Ibnu Taimiyyah" }
  ],
  "Supporting Member": [
    { text: "Setiap batu bata yang kokoh adalah fondasi gedung yang megah. Jadilah batu bata terbaik di tempatmu.", source: "Umar bin Khattab" },
    { text: "Jangan meremehkan peranmu. Bintang kecil pun menerangi langit yang gelap.", source: "Imam Syafi'i" },
    { text: "Keikhlasan dalam peran kecil lebih bernilai dari ambisi besar yang penuh riya.", source: "Ibnu Qayyim Al-Jauziyyah" },
    { text: "Mulailah dari dirimu sendiri, kemudian keluargamu, kemudian masyarakatmu.", source: "Hasan Al-Banna" },
    { text: "Orang yang sabar dan ikhlas dalam posisi apapun, dialah yang sesungguhnya kuat.", source: "Ali bin Abi Thalib" }
  ]
};

/**
 * Pilih satu item dari pool secara deterministik berdasarkan total skor.
 * Orang dengan skor berbeda dalam kategori yang sama akan mendapat item berbeda.
 */
export function pickByScore<T>(pool: T[], total: number): T {
  return pool[total % pool.length];
}

export function computeCategoryAverages(scores: number[]): Record<CategoryKey, number> {
  const grouped: Record<CategoryKey, number[]> = {
    "Karakter & Integritas": [],
    "Keteladanan & Spiritual": [],
    "Visi & Strategi": [],
    "Komunikasi & Influence": [],
    "Manajemen Tim & Ketahanan": []
  };

  QUESTIONS.forEach((q, index) => {
    grouped[q.category].push(scores[index] ?? 0);
  });

  return {
    "Karakter & Integritas": average(grouped["Karakter & Integritas"]),
    "Keteladanan & Spiritual": average(grouped["Keteladanan & Spiritual"]),
    "Visi & Strategi": average(grouped["Visi & Strategi"]),
    "Komunikasi & Influence": average(grouped["Komunikasi & Influence"]),
    "Manajemen Tim & Ketahanan": average(grouped["Manajemen Tim & Ketahanan"])
  };
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return Number((values.reduce((acc, val) => acc + val, 0) / values.length).toFixed(2));
}
