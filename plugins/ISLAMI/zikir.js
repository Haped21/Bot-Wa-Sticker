const ZIKIR_LIST = [
  {
    arab: "سُبْحَانَ اللَّهِ",
    latin: "Subhanallah",
    arti: "Maha Suci Allah",
    keterangan: "Dibaca 33x setelah sholat fardhu",
  },
  {
    arab: "الْحَمْدُ لِلَّهِ",
    latin: "Alhamdulillah",
    arti: "Segala puji bagi Allah",
    keterangan: "Dibaca 33x setelah sholat fardhu",
  },
  {
    arab: "اللَّهُ أَكْبَرُ",
    latin: "Allahu Akbar",
    arti: "Allah Maha Besar",
    keterangan: "Dibaca 33x setelah sholat fardhu",
  },
  {
    arab: "لَا إِلَٰهَ إِلَّا اللَّهُ",
    latin: "Laa ilaaha illallah",
    arti: "Tiada Tuhan selain Allah",
    keterangan: "Zikir utama yang paling ringan di lisan dan berat di timbangan",
  },
  {
    arab: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ",
    latin: "Astaghfirullahal 'azhim",
    arti: "Aku memohon ampun kepada Allah Yang Maha Agung",
    keterangan: "Dibaca setiap saat memohon ampunan",
  },
  {
    arab: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ",
    latin: "Subhanallahi wa bihamdihi, subhanallahil 'azhim",
    arti: "Maha Suci Allah dan segala puji bagi-Nya, Maha Suci Allah Yang Maha Agung",
    keterangan: "Dua kalimat yang dicintai Allah Yang Maha Pengasih (HR. Bukhari & Muslim)",
  },
  {
    arab: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
    latin: "Laa hawla wa laa quwwata illa billah",
    arti: "Tiada daya dan tiada kekuatan melainkan dengan pertolongan Allah",
    keterangan: "Salah satu perbendaharaan surga",
  },
  {
    arab: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
    latin: "Hasbunallahu wa ni'mal wakil",
    arti: "Cukuplah Allah menjadi penolong kami dan Allah adalah sebaik-baik pelindung",
    keterangan: "Dibaca saat menghadapi kesulitan atau ujian",
  },
  {
    arab: "لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ",
    latin: "Laa ilaaha illa anta subhanaka inni kuntu minazh-zhalimin",
    arti: "Tiada Tuhan selain Engkau, Maha Suci Engkau, sungguh aku termasuk orang-orang yang zalim",
    keterangan: "Doa Nabi Yunus AS",
  },
  {
    arab: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ",
    latin: "Allahumma sholli 'ala Muhammad wa 'ala ali Muhammad",
    arti: "Ya Allah, limpahkanlah rahmat kepada Nabi Muhammad dan keluarga Nabi Muhammad",
    keterangan: "Sholawat Nabi SAW",
  },
  {
    arab: "رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ",
    latin: "Rabbighfir lii wa tub 'alayya innaka antat-tawwabur-rahim",
    arti: "Ya Tuhanku, ampunilah aku dan terimalah taubatku, sesungguhnya Engkau Maha Penerima taubat lagi Maha Penyayang",
    keterangan: "Dibaca Rasulullah SAW 100x dalam satu majelis",
  },
  {
    arab: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
    latin: "Bismillahilladzi la yadhurru ma'asmihi syai'un fil ardhi wa la fis-sama'i wa huwas-sami'ul 'alim",
    arti: "Dengan nama Allah yang bila disebut, segala sesuatu di bumi dan langit tidak akan berbahaya, Dialah Yang Maha Mendengar lagi Maha Mengetahui",
    keterangan: "Zikir pagi dan petang (dibaca 3x)",
  },
  {
    arab: "رَضِيتُ بِاللَّهِ رَبًّا وَبِالْإِسْلَامِ دِينًا وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
    latin: "Radhiitu billahi rabba wa bil-islami dina wa bi-Muhammadin shallallahu 'alaihi wasallam nabiyya",
    arti: "Aku ridha Allah sebagai Tuhanku, Islam sebagai agamaku, dan Muhammad SAW sebagai nabiku",
    keterangan: "Zikir pagi dan petang (dibaca 3x)",
  },
  {
    arab: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ",
    latin: "Ya Hayyu Ya Qayyum birahmatika astaghits",
    arti: "Wahai Dzat Yang Maha Hidup lagi Maha Berdiri Sendiri, dengan rahmat-Mu aku memohon pertolongan",
    keterangan: "Zikir saat membutuhkan pertolongan Allah",
  },
  {
    arab: "سُبْحَانَ اللَّهِ الْعَظِيمِ وَبِحَمْدِهِ",
    latin: "Subhanallahil 'azhimi wa bihamdih",
    arti: "Maha Suci Allah Yang Maha Agung dan dengan memuji-Nya",
    keterangan: "Ditanamkan baginya pohon kurma di surga",
  },
  {
    arab: "اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ",
    latin: "Allahumma a'inni 'ala dzikrika wa syukrika wa husni 'ibadatik",
    arti: "Ya Allah, tolonglah aku untuk selalu mengingat-Mu, bersyukur kepada-Mu, dan beribadah dengan baik kepada-Mu",
    keterangan: "Doa yang diajarkan Nabi SAW kepada Mu'adz bin Jabal",
  },
  {
    arab: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    latin: "Laa ilaaha illallahu wahdahu laa syariikalah, lahul mulku wa lahul hamdu wa huwa 'ala kulli syai'in qadiir",
    arti: "Tiada Tuhan selain Allah Yang Maha Esa tanpa sekutu, milik-Nya kerajaan dan segala pujian, dan Dia Maha Kuasa atas segala sesuatu",
    keterangan: "Dibaca 10x atau 100x sehari",
  },
  {
    arab: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا طَيِّبًا وَعَمَلًا مُتَقَبَّلًا",
    latin: "Allahumma inni as'aluka 'ilman nafi'an wa rizqan thayyiban wa 'amalan mutaqabbalan",
    arti: "Ya Allah, sesungguhnya aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amal yang diterima",
    keterangan: "Dibaca setelah sholat Subuh",
  },
  {
    arab: "إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
    latin: "Inna lillahi wa inna ilaihi raji'un",
    arti: "Sesungguhnya kami milik Allah dan kepada-Nyalah kami kembali",
    keterangan: "Dibaca saat tertimpa musibah",
  },
  {
    arab: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
    latin: "Alhamdulillahi rabbil 'alamin",
    arti: "Segala puji bagi Allah, Tuhan semesta alam",
    keterangan: "Kalimat syukur setiap selesai melakukan kebaikan",
  },
];

async function handle(sock, messageInfo) {
  const { remoteJid, message } = messageInfo;

  const zikir = ZIKIR_LIST[Math.floor(Math.random() * ZIKIR_LIST.length)];
  const zikirMessage =
    `_*Zikir Harian*_:\n\n` +
    `${zikir.arab}\n\n` +
    `*Latin:* _${zikir.latin}_\n` +
    `*Artinya:* _${zikir.arti}_\n\n` +
    `📌 _${zikir.keterangan}_`;

  await sock.sendMessage(remoteJid, { text: zikirMessage }, { quoted: message });
}

export default {
  handle,
  Commands: ["zikir"],
  OnlyPremium: false,
  OnlyOwner: false,
};
