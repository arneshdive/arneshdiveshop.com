import type { DiveSpot } from '../types';

const spot: DiveSpot = {
  slug: 'derawan',
  name: 'Kepulauan Derawan',
  province: 'Kalimantan Timur',
  region: 'kalimantan',
  coordinates: { lat: 2.29, lng: 118.25 },
  activities: ['snorkeling', 'scuba', 'freediving'],
  levels: ['pemula', 'menengah', 'mahir'],
  bestMonths: [4, 5, 6, 7, 8, 9, 10],
  waterTempC: { min: 27, max: 30 },
  // No reputable source gives a metre range here; the copy describes it qualitatively.
  visibilityM: null,
  current: 'bervariasi',
  gear: {
    categories: ['fins', 'masker', 'snorkel', 'wetsuit', 'aksesoris', 'bcd', 'regulator'],
    wetsuitMm: { min: 1, max: 3 },
  },
  image: '/lab/whale.jpg',
  nearby: ['bunaken', 'lembeh'],
  sources: [
    {
      title: 'Derawan Archipelago: Kakaban Island',
      publisher: 'Wonderful Indonesia (Kementerian Pariwisata)',
      url: 'https://www.indonesia.travel/us/en/destination/kalimantan/east-kalimantan/derawan-archipelago---kakaban-island',
    },
    {
      title: 'Borneo',
      publisher: 'DAN Alert Diver',
      url: 'https://dan.org/alert-diver/article/borneo/',
    },
    {
      title: 'Habitat Pari Manta dan Penyu di Derawan Masih Rawan Perburuan Ilegal',
      publisher: 'Mongabay Indonesia',
      url: 'https://mongabay.co.id/2013/08/31/habitat-pari-manta-dan-penyu-di-derawan-masih-rawan-perburuan-ilegal/',
    },
    {
      title: 'Derawan Diving Guide',
      publisher: 'LiveAboard.com',
      url: 'https://www.liveaboard.com/diving/indonesia/derawan',
    },
  ],
  content: {
    id: {
      summary:
        'Kepulauan di Berau, Kalimantan Timur: tempat bertelur penyu hijau, pari manta di Sangalaki, dan danau ubur-ubur tak menyengat di Kakaban.',
      intro: [
        'Kepulauan Derawan berada di lepas pantai timur Kalimantan, di Kabupaten Berau, Kalimantan Timur. Gugusan ini terdiri dari sekitar 31 pulau, termasuk Derawan, Sangalaki, Kakaban, dan Maratua, masing-masing dengan daya tarik yang berbeda.',
        'Derawan dikenal sebagai rumah bagi penyu. Penyu hijau dan penyu sisik sering terlihat saat menyelam maupun snorkeling, dan perairan Sangalaki menjadi jalur lintas penyu dan pari manta. Banyak penyelam datang ke Berau khusus untuk melihat keduanya.',
        'Karena ada lokasi tenang untuk snorkeling sekaligus titik berarus untuk penyelam berpengalaman, kepulauan ini cocok untuk berbagai tingkat kemampuan. Namun aksesnya butuh waktu, jadi rencanakan perjalanan dengan longgar.',
      ],
      highlights: [
        'Pulau Sangalaki, dengan tempat pembersihan (cleaning station) di mana pari manta biasanya bisa ditemui hampir sepanjang tahun.',
        'Sangalaki juga melindungi kawasan bertelur penyu hijau yang disebut terbesar di Asia Tenggara, dengan tempat penetasan telur yang dijaga petugas.',
        'Danau di Pulau Kakaban, danau air payau yang mengisi hampir dua pertiga pulau dan dihuni jutaan ubur-ubur yang tidak menyengat. Danau ini berstatus cagar alam.',
        'Empat jenis ubur-ubur hidup di danau Kakaban, termasuk ubur-ubur Cassiopea yang berenang terbalik untuk menghadapkan alganya ke sinar matahari.',
        'Penyu hijau dan penyu sisik yang menetap di sekitar Pulau Derawan dan sering terlihat oleh snorkeler di perairan dangkal.',
        'Pulau Maratua, salah satu pulau berpenghuni di gugusan ini, yang juga memiliki danau ubur-ubur.',
      ],
      conditions: [
        'Suhu air biasanya sekitar 27 sampai 30 derajat Celsius sepanjang tahun. Musim kemarau, kira-kira April sampai Oktober, umumnya membawa laut yang lebih tenang. Jarak pandang sangat bervariasi, dari cukup baik hingga terbatas, terutama di lokasi yang dekat daratan Kalimantan atau saat musim hujan.',
        'Arus di sekitar Pulau Derawan umumnya ringan, tetapi beberapa titik, termasuk di Sangalaki, bisa berarus cukup kuat dan berubah arah. Pasang surut juga bisa cukup besar dan membuat karang dangkal muncul ke permukaan. Kondisi selalu berubah, jadi tanyakan kepada operator lokal sebelum menyelam.',
      ],
      gettingThere: [
        'Pintu masuk utama adalah Bandara Kalimarau di Tanjung Redeb, Berau, dengan penerbangan dari kota-kota seperti Balikpapan, Jakarta, dan Surabaya. Dari Berau, perjalanan dengan speedboat ke Kepulauan Derawan memakan waktu sekitar 2 jam. Pilihan lain adalah jalan darat ke pelabuhan Tanjung Batu, lalu menyeberang dengan perahu ke Pulau Derawan.',
        'Tidak ada penginapan di Kakaban, jadi pengunjung biasanya datang dari Derawan, Maratua, atau Sangalaki. Dengan perahu, Kakaban sekitar 20 menit dari Sangalaki, 30 menit dari Maratua, dan 45 menit dari Derawan.',
      ],
      gearNotes: [
        'Air yang hangat membuat wetsuit tipis 1 sampai 3 mm sudah cukup. Wetsuit atau pakaian renang lengan panjang juga berguna di danau Kakaban sebagai pengganti tabir surya.',
        'Di danau ubur-ubur, cukup gunakan masker dan snorkel. Laporan menyebut tabir surya pengunjung telah membunuh banyak ubur-ubur, jadi jangan memakai tabir surya di danau, dan tanyakan aturan terbaru, termasuk soal penggunaan fin.',
        'Untuk menyelam di titik berarus, bawa surface marker buoy (SMB) dan reel atau finger spool agar mudah terlihat oleh perahu. Dive computer membantu memantau kedalaman dan waktu di beberapa penyelaman sehari.',
      ],
      safety: [
        'Jangan menyentuh, mengejar, atau menunggangi penyu dan pari manta; beri mereka ruang.',
        'Di Sangalaki, ikuti arahan petugas dan tetap di luar jalur yang ditandai di pantai agar sarang penyu tidak rusak.',
        'Di danau Kakaban, bergerak pelan dan hindari menendang atau memegang ubur-ubur.',
        'Waspadai arus yang bisa kuat dan berubah arah; selalu bawa SMB dan ikuti arahan pemandu.',
        'Untuk freediving dan snorkeling, gunakan sistem buddy dan waspadai lalu lintas perahu.',
        'Lokasi ini cukup terpencil, jadi pertimbangkan asuransi selam seperti dari DAN dan menyelam dengan konservatif.',
      ],
    },
    en: {
      summary:
        'Islands off Berau, East Kalimantan: green turtle nesting beaches, manta rays at Sangalaki and a lake of stingless jellyfish on Kakaban.',
      intro: [
        'The Derawan Islands lie off the east coast of Borneo, in Berau Regency, East Kalimantan. The group has around 31 islands, including Derawan, Sangalaki, Kakaban and Maratua, each with something different to offer.',
        'Derawan is known as a home for turtles. Green and hawksbill turtles are seen often by divers and snorkellers, and the waters around Sangalaki are a passage for turtles and manta rays. Many divers come to Berau specifically to see both.',
        'With calm spots for snorkelling as well as current-swept sites for experienced divers, the islands suit a range of levels. Getting there takes time, though, so plan your trip with some slack.',
      ],
      highlights: [
        'Sangalaki Island, with a cleaning station where manta rays can usually be found for much of the year.',
        'Sangalaki also protects what is described as the largest green turtle nesting area in Southeast Asia, with a guarded hatchery.',
        'The lake on Kakaban Island, a brackish lake filling almost two-thirds of the island and home to millions of stingless jellyfish. The lake is a nature reserve.',
        'Four jellyfish species live in Kakaban lake, including the Cassiopea, which floats upside down to turn its algae towards the sun.',
        'Resident green and hawksbill turtles around Derawan Island, often seen by snorkellers in shallow water.',
        'Maratua Island, one of the inhabited islands in the group, which also has a jellyfish lake.',
      ],
      conditions: [
        'Water temperature is usually around 27 to 30 degrees Celsius all year. The dry season, roughly April to October, generally brings calmer seas. Visibility varies a lot, from fairly good to limited, especially at sites near the Borneo mainland or in the rainy season.',
        'Currents around Derawan Island are usually light, but some sites, including Sangalaki, can be fairly strong and shifting. Tides can also be large enough to expose shallow coral. Conditions always change, so check with local operators before you dive.',
      ],
      gettingThere: [
        'The main gateway is Kalimarau Airport in Tanjung Redeb, Berau, with flights from cities such as Balikpapan, Jakarta and Surabaya. From Berau, a speedboat to the Derawan Islands takes about 2 hours. Another option is to travel by road to the port of Tanjung Batu, then cross by boat to Derawan Island.',
        'There is no accommodation on Kakaban, so visitors usually come from Derawan, Maratua or Sangalaki. By boat, Kakaban is about 20 minutes from Sangalaki, 30 minutes from Maratua and 45 minutes from Derawan.',
      ],
      gearNotes: [
        'The warm water means a thin 1 to 3 mm wetsuit is enough. A wetsuit or long-sleeved swimwear is also useful in Kakaban lake as a replacement for sunscreen.',
        'In the jellyfish lake, a mask and snorkel are all you need. Reports say sunscreen from visitors has killed many of the jellyfish, so do not wear sunscreen in the lake, and ask about the current rules, including whether fins are allowed.',
        'For current-swept dive sites, carry a surface marker buoy (SMB) and a reel or finger spool so boats can see you. A dive computer helps you track depth and time over several dives a day.',
      ],
      safety: [
        'Do not touch, chase or ride turtles and manta rays; give them space.',
        'On Sangalaki, follow the rangers and stay outside the marked lanes on the beach so turtle nests are not damaged.',
        'In Kakaban lake, move slowly and avoid kicking or handling the jellyfish.',
        'Watch for currents that can be strong and change direction; always carry an SMB and follow your guide.',
        'When freediving and snorkelling, use the buddy system and watch for boat traffic.',
        'The area is fairly remote, so consider dive insurance such as DAN and dive conservatively.',
      ],
    },
  },
};

export default spot;
