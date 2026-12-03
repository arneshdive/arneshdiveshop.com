import type { DiveSpot } from '../types';

const spot: DiveSpot = {
  slug: 'pulau-seribu',
  name: 'Kepulauan Seribu',
  province: 'DKI Jakarta',
  region: 'jawa',
  coordinates: { lat: -5.745, lng: 106.614 },
  activities: ['snorkeling', 'scuba', 'freediving'],
  levels: ['pemula', 'menengah'],
  bestMonths: [4, 5, 6, 7, 8, 9, 10],
  waterTempC: { min: 28, max: 31 },
  visibilityM: { min: 3, max: 10 },
  current: 'ringan',
  gear: {
    categories: ['fins', 'masker', 'snorkel', 'wetsuit', 'aksesoris', 'bcd', 'regulator'],
    wetsuitMm: { min: 1, max: 3 },
  },
  image: '/lab/hero-freediver.jpg',
  nearby: ['karimunjawa', 'tulamben'],
  sources: [
    {
      title: 'Kepulauan Seribu National Park',
      publisher: 'ASEAN Centre for Biodiversity',
      url: 'https://www.aseanbiodiversity.org/heritage_park/kepulauan-seribu-national-park/',
    },
    {
      title: 'Snorkeling di Kepulauan Seribu',
      publisher: 'Wonderful Indonesia (Kementerian Pariwisata)',
      url: 'https://www.indonesia.travel/id-id/destination/java/jakarta/snorkeling-thousand-islands/',
    },
    {
      title: 'Studi Ekosistem Terumbu Karang di Taman Nasional Kepulauan Seribu (Noviana dkk., 2019)',
      publisher: 'Jurnal Pengelolaan Sumberdaya Alam dan Lingkungan, IPB University',
      url: 'https://journal.ipb.ac.id/index.php/jpsl/article/download/21956/17338',
    },
    {
      title: 'Penyeberangan Kapal ke Kepulauan Seribu Terganggu Cuaca Buruk',
      publisher: 'CNN Indonesia',
      url: 'https://www.cnnindonesia.com/nasional/20241212165051-20-1176709/penyeberangan-kapal-ke-kepulauan-seribu-terganggu-cuaca-buruk',
    },
  ],
  content: {
    id: {
      summary:
        'Gugusan pulau terdekat dari Jakarta dengan karang dangkal, cocok untuk belajar snorkeling dan menyelam, serta pusat pelestarian penyu di Pulau Pramuka.',
      intro: [
        'Kepulauan Seribu adalah gugusan pulau kecil di utara Teluk Jakarta. Sebagian wilayahnya dilindungi sebagai Taman Nasional Kepulauan Seribu, sekitar 45 km dari Jakarta, dengan luas sekitar 107.489 hektare yang mencakup 78 pulau kecil dan 86 gosong karang. Pada 2017 taman nasional ini ditetapkan sebagai ASEAN Heritage Park.',
        'Karena dekat dengan ibu kota, Kepulauan Seribu menjadi tempat favorit warga Jakarta untuk mencoba snorkeling, belajar menyelam, atau berlatih freediving di akhir pekan. Pulau-pulau kecilnya dikelilingi terumbu karang tepi (fringing reef) di kedalaman sekitar 1 sampai 20 meter.',
        'Kondisi terumbu karang di sini beragam. Ada lokasi yang masih cukup baik, tetapi ada juga yang terdampak pemutihan karang dan sampah, sehingga pengalaman bisa sangat berbeda antar pulau.',
      ],
      highlights: [
        'Pulau Pramuka, pusat kegiatan di Kepulauan Seribu, dengan penangkaran dan pelepasan penyu yang dikelola di Pulau Pramuka dan Pulau Kelapa Dua.',
        'Penyu sisik dan penyu hijau bertelur di beberapa pulau, termasuk Pramuka dan Semak Daun.',
        'Sekitar 134 jenis karang tercatat di taman nasional ini.',
        'Kawasan snorkeling dan selam di sekitar Pulau Panggang, Pramuka, dan pulau-pulau di dekatnya, serta Pulau Sepa dan Pulau Pari yang juga populer.',
        'Perairan dangkal yang tenang membuatnya cocok untuk latihan dasar snorkeling, scuba, dan freediving.',
      ],
      conditions: [
        'Suhu permukaan air umumnya hangat, sekitar 28 sampai 31 derajat Celsius. Jarak pandang biasanya terbatas dibanding destinasi di Indonesia timur; pengukuran di beberapa pulau taman nasional mencatat sekitar 8 sampai 9 meter, dan bisa jauh lebih rendah di lokasi lain atau setelah hujan.',
        'Musim angin barat, kira-kira Desember sampai Maret, membawa angin kencang, hujan, dan gelombang tinggi. Pada periode ini penyeberangan dari Jakarta beberapa kali dihentikan sementara oleh pihak berwenang. Waktu yang lebih aman biasanya di luar musim tersebut. Selalu cek prakiraan cuaca BMKG dan tanyakan kepada operator lokal sebelum berangkat.',
      ],
      gettingThere: [
        'Kapal ke Kepulauan Seribu berangkat dari Jakarta Utara, terutama dari Pelabuhan Muara Angke (Kaliadem) dan Marina Ancol. Dari Marina Ancol, kapal cepat ke Pulau Pari memakan waktu sekitar 1,5 sampai 2 jam.',
        'Jadwal dan izin berlayar bisa berubah mengikuti cuaca, jadi siapkan rencana cadangan jika kapal batal berangkat, terutama di musim angin barat.',
      ],
      gearNotes: [
        'Air yang hangat membuat wetsuit tipis 1 sampai 3 mm atau rash guard sudah cukup. Wetsuit tetap membantu melindungi kulit dari karang, ubur-ubur kecil, dan sengatan matahari saat lama di permukaan.',
        'Untuk pemula, masker yang pas di wajah dan snorkel yang nyaman adalah kunci agar tidak sering kemasukan air. Fin membantu bergerak dengan tenang tanpa harus berdiri di atas karang.',
        'Gunakan tabir surya yang ramah terumbu karang atau tutupi kulit dengan pakaian renang lengan panjang. Bawa tas kering untuk barang-barang selama penyeberangan dengan perahu.',
      ],
      safety: [
        'Jangan berdiri, menginjak, atau menyentuh karang, terutama saat air surut di perairan dangkal.',
        'Untuk freediving, selalu berlatih dengan buddy dan jangan menyelam sendirian.',
        'Waspadai lalu lintas perahu di sekitar pulau; gunakan pelampung penanda saat snorkeling atau freediving.',
        'Hormati aturan taman nasional dan jangan mengganggu penyu maupun sarangnya.',
        'Pantau peringatan cuaca BMKG dan jangan memaksakan berlayar saat gelombang tinggi.',
      ],
    },
    en: {
      summary:
        'The island chain closest to Jakarta, with shallow reefs that suit first-time snorkellers and divers, and a turtle conservation centre on Pramuka Island.',
      intro: [
        'Kepulauan Seribu, the Thousand Islands, is a chain of small islands north of Jakarta Bay. Part of it is protected as Kepulauan Seribu National Park, about 45 km from Jakarta, covering around 107,489 hectares with 78 small islands and 86 reefs. It was declared an ASEAN Heritage Park in 2017.',
        'Being so close to the capital, the islands are a favourite weekend spot for Jakarta residents to try snorkelling, learn to scuba dive or practise freediving. The small islands are ringed by fringing reefs at around 1 to 20 metres.',
        'Reef condition varies. Some sites are still in fairly good shape, while others have been hit by coral bleaching and litter, so the experience can differ a lot from island to island.',
      ],
      highlights: [
        'Pramuka Island, the hub of the area, with turtle hatchery and release programmes run on Pramuka and Kelapa Dua islands.',
        'Hawksbill and green turtles nest on several islands, including Pramuka and Semak Daun.',
        'Around 134 coral species are recorded in the national park.',
        'Snorkelling and diving areas around Panggang, Pramuka and nearby islands, with Sepa and Pari islands also popular.',
        'Calm, shallow water makes it suitable for basic snorkelling, scuba and freediving practice.',
      ],
      conditions: [
        'Surface water is generally warm, around 28 to 31 degrees Celsius. Visibility is usually limited compared with eastern Indonesia; measurements at several national park islands recorded around 8 to 9 metres, and it can be much lower elsewhere or after rain.',
        'The west monsoon, roughly December to March, brings strong winds, rain and high waves. During this period the authorities have several times suspended crossings from Jakarta. The safer window is usually outside that season. Always check the BMKG weather forecast and ask local operators before you go.',
      ],
      gettingThere: [
        'Boats to the islands leave from North Jakarta, mainly Muara Angke (Kaliadem) harbour and Marina Ancol. From Marina Ancol, a fast boat to Pari Island takes about 1.5 to 2 hours.',
        'Schedules and sailing permits can change with the weather, so have a backup plan in case your boat is cancelled, especially during the west monsoon.',
      ],
      gearNotes: [
        'The warm water means a thin 1 to 3 mm wetsuit or a rash guard is enough. It still helps protect your skin from coral, small jellyfish and sunburn during long periods at the surface.',
        'For beginners, a mask that fits well and a comfortable snorkel are the key to not swallowing water. Fins help you move calmly without needing to stand on the reef.',
        'Use reef-safe sunscreen or cover up with long-sleeved swimwear. Bring a dry bag for your belongings on the boat crossing.',
      ],
      safety: [
        'Do not stand on, step on or touch the coral, especially at low tide in shallow water.',
        'When freediving, always train with a buddy and never dive alone.',
        'Watch out for boat traffic around the islands; use a surface marker float when snorkelling or freediving.',
        'Respect national park rules and do not disturb turtles or their nests.',
        'Follow BMKG weather warnings and do not insist on sailing when waves are high.',
      ],
    },
  },
};

export default spot;
