import type { DiveSpot } from '../types';

const spot: DiveSpot = {
  slug: 'karimunjawa',
  name: 'Karimunjawa',
  province: 'Jawa Tengah',
  region: 'jawa',
  coordinates: { lat: -5.86, lng: 110.43 },
  activities: ['snorkeling', 'scuba', 'freediving'],
  levels: ['pemula', 'menengah'],
  bestMonths: [4, 5, 6, 7, 8, 9, 10],
  waterTempC: { min: 27, max: 30 },
  // No reputable source gives a metre range here; the copy describes it qualitatively.
  visibilityM: null,
  current: 'bervariasi',
  gear: {
    categories: ['fins', 'masker', 'snorkel', 'wetsuit', 'aksesoris', 'bcd', 'regulator'],
    wetsuitMm: { min: 1, max: 3 },
  },
  image: '/freediving-banner.webp',
  nearby: ['pulau-seribu', 'menjangan'],
  sources: [
    {
      title: 'Karimun Jawa Marine National Park: Idyllic Paradise in the Java Sea',
      publisher: 'Wonderful Indonesia (Kementerian Pariwisata)',
      url: 'https://www.indonesia.travel/gb-en/destination/java/central-java/karimun-jawa-marine-national-park-idyllic-paradise-in-the-java-sea/',
    },
    {
      title: 'Snorkeling',
      publisher: 'Visit Jawa Tengah (Pemerintah Provinsi Jawa Tengah)',
      url: 'https://visitjawatengah.jatengprov.go.id/en/outdoors/snorkeling',
    },
    {
      title: 'Fauna Echinodermata di Indonoor Wreck, Pulau Kemujan, Kepulauan Karimunjawa',
      publisher: 'ILMU KELAUTAN: Indonesian Journal of Marine Sciences, Universitas Diponegoro',
      url: 'https://ejournal.undip.ac.id/index.php/ijms/article/view/2280',
    },
    {
      title: 'Cuaca Buruk, Kapal Besar Berlindung di Pulau Panjang',
      publisher: 'Pemerintah Provinsi Jawa Tengah',
      url: 'https://jatengprov.go.id/beritadaerah/cuaca-buruk-kapal-besar-berlindung-di-pulau-panjang/',
    },
  ],
  content: {
    id: {
      summary:
        'Taman nasional laut di Laut Jawa, utara Jepara, dengan karang dangkal untuk snorkeling, penyu, dan bangkai kapal di dekat Pulau Kemujan.',
      intro: [
        'Karimunjawa adalah kepulauan di Laut Jawa, sekitar 90 km di barat laut pesisir Kabupaten Jepara, Jawa Tengah. Kepulauan ini terdiri dari 17 pulau, lima di antaranya berpenghuni: Karimunjawa, Kemujan, Nyamuk, Parang, dan Genting. Kawasannya dilindungi sebagai Taman Nasional Karimunjawa.',
        'Perairan di sekitar pulau-pulau ini menyimpan terumbu karang yang beragam, padang lamun, dan hutan bakau. Banyak lokasi snorkeling berada di perairan dangkal dekat pantai, sehingga Karimunjawa cocok untuk pemula, keluarga, dan siapa saja yang ingin berlatih freediving di air yang tenang.',
        'Karena populer, beberapa lokasi snorkeling menerima banyak pengunjung, dan penelitian mencatat kerusakan karang akibat kontak fisik wisatawan. Menjaga jarak dari karang ikut menentukan apakah karang di sini tetap sehat.',
      ],
      highlights: [
        'Pulau Menjangan Kecil, salah satu lokasi snorkeling paling terkenal di Karimunjawa.',
        'Lokasi snorkeling lain yang sering disebut antara lain Pulau Gosong, Pulau Tengah, Pulau Cilik, Tanjung Gelam, dan Pulau Cemara.',
        'Sekitar 176 jenis karang dan 444 jenis ikan tercatat di kawasan ini, termasuk karang hitam dan karang pipa organ yang dilindungi.',
        'Penyu sisik dan penyu hijau hidup di perairan Karimunjawa dan bertelur di pulau-pulaunya.',
        'Bangkai kapal Indonoor (juga sering ditulis Indono atau Indonor) yang tenggelam pada 1960 di lereng terumbu Pulau Kemujan dan kini menjadi rumah bagi biota laut.',
      ],
      conditions: [
        'Suhu air umumnya sekitar 27 sampai 30 derajat Celsius. Musim kemarau, kira-kira April sampai Oktober, biasanya membawa laut yang lebih tenang dan air yang lebih jernih. Jarak pandang bisa berkurang saat musim hujan atau setelah gelombang besar.',
        'Musim angin barat, kira-kira Desember sampai Februari, sering membawa gelombang tinggi di perairan Jepara. Pada periode ini syahbandar beberapa kali tidak mengeluarkan izin berlayar, dan wisatawan bisa tertahan di pulau sampai cuaca membaik. Kondisi bisa berubah, jadi pantau prakiraan BMKG dan tanyakan kepada operator lokal sebelum berangkat.',
      ],
      gettingThere: [
        'Cara paling umum adalah naik kapal dari pelabuhan di Jepara. Kapal cepat membutuhkan sekitar 2 jam, sedangkan kapal feri sekitar 4 jam. Jadwalnya tidak setiap hari dan bisa berubah, jadi cek jadwal terbaru sebelum merencanakan perjalanan.',
        'Ada juga Bandara Dewandaru di Pulau Kemujan dengan penerbangan kecil yang terbatas dari Semarang dan Surabaya. Di kepulauan ini, lokasi snorkeling dan selam dicapai dengan perahu.',
      ],
      gearNotes: [
        'Air yang hangat membuat wetsuit tipis 1 sampai 3 mm atau rash guard sudah cukup. Pakaian berlengan panjang juga melindungi dari sengatan matahari saat lama snorkeling di permukaan.',
        'Masker yang pas dan snorkel yang nyaman membuat snorkeling lebih santai. Fin membantu bergerak tanpa harus berdiri di atas karang, yang sangat penting di lokasi dangkal.',
        'Gunakan tabir surya yang ramah terumbu karang. Untuk penyelaman di bangkai kapal, dive computer dan senter kecil membantu memantau kedalaman dan melihat bagian yang gelap.',
      ],
      safety: [
        'Jangan berdiri, menginjak, atau menyentuh karang; kontak fisik wisatawan termasuk penyebab kerusakan karang di lokasi snorkeling.',
        'Untuk freediving, selalu gunakan sistem buddy dan jangan menyelam sendirian.',
        'Waspadai perahu wisata yang lalu-lalang di lokasi snorkeling populer.',
        'Ikuti aturan zonasi taman nasional dan jangan mengganggu penyu.',
        'Siapkan waktu cadangan di musim angin barat, karena kapal bisa batal berangkat karena gelombang tinggi.',
      ],
    },
    en: {
      summary:
        'A marine national park in the Java Sea north of Jepara, with shallow reefs for snorkelling, turtles and a shipwreck off Kemujan Island.',
      intro: [
        'Karimunjawa is an archipelago in the Java Sea, about 90 km northwest of the coast of Jepara Regency in Central Java. It has 17 islands, five of them inhabited: Karimunjawa, Kemujan, Nyamuk, Parang and Genting. The area is protected as Karimunjawa National Park.',
        'The waters around the islands hold varied coral reefs, seagrass beds and mangroves. Many snorkelling sites are in shallow water close to shore, which makes Karimunjawa a good fit for beginners, families and anyone who wants to practise freediving in calm water.',
        'Because it is popular, some snorkelling sites see a lot of visitors, and research has recorded coral damage caused by physical contact from tourists. Keeping your distance from the reef helps keep it healthy.',
      ],
      highlights: [
        'Menjangan Kecil Island, one of the best-known snorkelling spots in Karimunjawa.',
        'Other frequently named snorkelling spots include Gosong Island, Tengah Island, Cilik Island, Tanjung Gelam and Cemara Island.',
        'Around 176 coral species and 444 fish species are recorded in the area, including protected black coral and organ pipe coral.',
        'Hawksbill and green turtles live in Karimunjawa waters and nest on the islands.',
        'The Indonoor wreck (also spelled Indono or Indonor), which sank in 1960 on a reef slope off Kemujan Island and is now home to marine life.',
      ],
      conditions: [
        'Water temperature is usually around 27 to 30 degrees Celsius. The dry season, roughly April to October, usually brings calmer seas and clearer water. Visibility can drop in the rainy season or after big swells.',
        'The west monsoon, roughly December to February, often brings high waves to the waters off Jepara. During this period the harbour master has several times stopped issuing sailing permits, and visitors can be stuck on the islands until the weather improves. Conditions change, so check the BMKG forecast and ask local operators before you go.',
      ],
      gettingThere: [
        'The most common route is by boat from the harbour in Jepara. A fast boat takes about 2 hours and the ferry about 4 hours. Neither runs every day and schedules can change, so check the latest timetable before planning your trip.',
        'There is also Dewandaru Airport on Kemujan Island, with limited small-plane flights from Semarang and Surabaya. Within the islands, snorkelling and dive sites are reached by boat.',
      ],
      gearNotes: [
        'The warm water means a thin 1 to 3 mm wetsuit or a rash guard is enough. Long sleeves also protect against sunburn during long snorkelling sessions at the surface.',
        'A well-fitting mask and comfortable snorkel make snorkelling more relaxed. Fins help you move without standing on the reef, which matters a lot at shallow sites.',
        'Use reef-safe sunscreen. For wreck dives, a dive computer and a small torch help you track depth and look into darker areas.',
      ],
      safety: [
        'Do not stand on, step on or touch the coral; physical contact from visitors is one of the causes of reef damage at snorkelling sites.',
        'When freediving, always use the buddy system and never dive alone.',
        'Watch out for tour boats moving around popular snorkelling sites.',
        'Follow the national park zoning rules and do not disturb turtles.',
        'Allow spare days during the west monsoon, since boats can be cancelled because of high waves.',
      ],
    },
  },
};

export default spot;
