import type { DiveSpot } from '../types';

const spot: DiveSpot = {
  slug: 'komodo',
  name: 'Taman Nasional Komodo',
  province: 'Nusa Tenggara Timur',
  region: 'nusa-tenggara',
  coordinates: { lat: -8.55, lng: 119.49 },
  activities: ['scuba', 'snorkeling'],
  levels: ['menengah', 'mahir'],
  bestMonths: [4, 5, 6, 7, 8, 9, 10, 11],
  waterTempC: { min: 18, max: 30 },
  visibilityM: { min: 10, max: 30 },
  current: 'kuat',
  gear: {
    categories: ['fins', 'masker', 'snorkel', 'wetsuit', 'aksesoris', 'bcd', 'regulator'],
    wetsuitMm: { min: 3, max: 5 },
  },
  image: '/lab/shark.jpg',
  nearby: ['alor', 'gili', 'nusa-penida'],
  sources: [
    {
      title: 'Dragons, Pygmies and Mantas',
      publisher: 'Divers Alert Network (Alert Diver)',
      url: 'https://dan.org/alert-diver/article/dragons-pygmies-and-mantas/',
    },
    {
      title: 'Go Scuba Diving in Komodo',
      publisher: 'Divernet',
      url: 'https://divernet.com/world-dives/current-diving-in-komodo/',
    },
    {
      title: 'Diving Komodo National Park: Aboard the Elegant Tiaré Liveaboard',
      publisher: 'Divernet',
      url: 'https://divernet.com/scuba-diving/diving-komodo-tiare-liveaboard-indonesia/',
    },
    {
      title: '10 Reasons to Visit the Magnificent Komodo National Park',
      publisher: 'Indonesia Travel (Kementerian Pariwisata RI)',
      url: 'https://www.indonesia.travel/jp/en/travel-ideas/adventure/10-reasons-to-visit-the-magnificent-komodo-national-park/',
    },
  ],
  content: {
    id: {
      summary:
        'Taman Nasional Komodo: arus kuat, manta, hiu karang, dan ikan dalam jumlah besar. Cocok untuk penyelam berpengalaman.',
      intro: [
        'Taman Nasional Komodo di Nusa Tenggara Timur adalah Situs Warisan Dunia UNESCO. Kawasan ini terkenal karena komodo di darat, tetapi di bawah airnya juga termasuk salah satu tujuan selam paling terkenal di Indonesia.',
        'Taman ini berada di antara Laut Flores di utara dan Laut Sawu di selatan. Saat pasang surut berganti, air terdorong melewati selat-selat sempit di antara pulau. Arusnya kuat dan membawa banyak makanan, sehingga terumbu di sini dipenuhi kawanan ikan, hiu, dan manta.',
        'Kondisinya bisa sangat berbeda dari utara ke selatan. Wilayah utara umumnya lebih hangat dan jernih, sedangkan wilayah selatan lebih dingin dan lebih kaya plankton.',
      ],
      highlights: [
        'Batu Bolong: batu kecil di tengah arus deras, dengan taman karang di kedua sisinya dan banyak ikan di bagian yang terlindung.',
        'Castle Rock: gunung bawah laut dengan arus kuat, kawanan ikan besar, giant trevally, dan hiu karang.',
        'Karang Makassar (Makassar Reef): drift dive di atas dasar pecahan karang, terkenal sebagai tempat melihat manta.',
        'Manta Alley di selatan: stasiun pembersihan manta. Biasanya penyelam diminta diam dan menunggu manta mendekat.',
        'Cannibal Rock di selatan: puncak karang yang penuh kehidupan kecil, seperti kipas laut, krinoid, dan teripang.',
        'Di darat, komodo hidup liar di Pulau Komodo dan Rinca.',
      ],
      conditions: [
        'Penyelaman bisa dilakukan sepanjang tahun. Banyak sumber menyebut April sampai November sebagai masa dengan jarak pandang terbaik dan laut yang lebih tenang. Sementara itu, manta paling sering terlihat sekitar Desember sampai Februari, terutama di bagian selatan.',
        'Suhu air sangat bervariasi. Di utara bisa sekitar 28 sampai 30 derajat Celsius, sedangkan di beberapa situs selatan bisa turun hingga sekitar 18 sampai 22 derajat karena air dingin naik dari kedalaman. Jarak pandang umumnya 10 sampai 30 meter. Di utara biasanya lebih jernih, sedangkan di selatan air bisa lebih hijau karena plankton.',
        'Arus paling kuat terjadi sekitar bulan baru dan bulan purnama. Arusnya bisa berupa arus ke bawah, arus ke atas, atau pusaran. Jadwal penyelaman biasanya disesuaikan dengan pasang surut. Kondisi selalu berubah, jadi pastikan ke operator lokal sebelum menyelam.',
      ],
      gettingThere: [
        'Pintu masuk utamanya adalah Labuan Bajo di ujung barat Flores. Bandara Komodo di Labuan Bajo melayani penerbangan langsung dari Jakarta, Surabaya, dan Bali.',
        'Dari Labuan Bajo, kawasan taman nasional dicapai dengan kapal. Perahu cepat butuh sekitar satu jam untuk sampai ke taman nasional, sementara situs di selatan lebih jauh. Tanyakan operator lokal soal rute dan izin masuk kawasan terbaru.',
      ],
      gearNotes: [
        'Fins yang kuat dan pas di kaki penting karena hampir semua penyelaman di sini berupa drift dive. Kadang Anda juga perlu berenang melawan arus ke tempat yang terlindung. Masker yang nyaman dan tidak bocor membantu Anda tetap tenang saat air bergolak.',
        'Karena suhunya berbeda jauh antar lokasi, siapkan pakaian berlapis. Wetsuit 3 mm cukup untuk utara. Untuk selatan, sering dipakai wetsuit 5 mm, bahkan dengan rompi berkerudung (hooded vest). Membawa dua ketebalan memudahkan Anda menyesuaikan diri.',
        'Surface marker buoy (SMB) yang bisa dikembangkan dari kedalaman dan alat sinyal suara sangat dianjurkan. Di beberapa situs seperti Castle Rock, pemandu memakai reef hook untuk menahan posisi di arus. Gunakan hanya bila pemandu mengizinkan, dan kaitkan ke batu mati, bukan ke karang hidup.',
        'Komputer selam membantu memantau profil saat arus naik-turun. Untuk snorkeling di pantai atau perairan dangkal, pakai sunscreen yang ramah terumbu dan baju lengan panjang.',
      ],
      safety: [
        'Arus di Komodo bisa berubah cepat, termasuk arus ke bawah. Selalu ikuti briefing pemandu, menyelam berkelompok, dan pilih situs yang sesuai dengan kemampuan.',
        'Tidak ada fasilitas hiperbarik di Komodo. Chamber terdekat ada di Bali dan Manado, jadi pakai profil penyelaman yang konservatif.',
        'Pertimbangkan asuransi selam seperti DAN, karena evakuasi dari daerah terpencil bisa memakan waktu dan biaya besar.',
        'Jangan menyentuh, mengejar, atau memberi makan satwa. Di stasiun manta, tetap diam dan biarkan manta mendekat.',
        'Di darat, komodo adalah predator liar. Pengunjung wajib didampingi ranger resmi, menjaga jarak, tetap dalam rombongan, dan tidak memberi makan satwa.',
        'Rencanakan jeda yang cukup antara penyelaman terakhir dan penerbangan pulang.',
      ],
    },
    en: {
      summary:
        'Komodo National Park: strong currents, mantas, reef sharks and huge fish schools. Best suited to experienced divers.',
      intro: [
        'Komodo National Park in East Nusa Tenggara is a UNESCO World Heritage Site. It is famous for the Komodo dragons on land, but its waters are also among the best-known dive destinations in Indonesia.',
        'The park sits between the Flores Sea to the north and the Savu Sea to the south. When the tide turns, water is pushed through narrow channels between the islands. The currents are strong and carry plenty of food, so the reefs are packed with fish schools, sharks and mantas.',
        'Conditions can differ a lot from north to south. The north is generally warmer and clearer, while the south is colder and richer in plankton.',
      ],
      highlights: [
        'Batu Bolong: a small rock in a fast current, with coral gardens on both sides and plenty of fish in the sheltered areas.',
        'Castle Rock: a seamount with strong currents, big fish schools, giant trevally and reef sharks.',
        'Makassar Reef (Karang Makassar): a drift dive over a rubble reef, well known for manta sightings.',
        'Manta Alley in the south: a manta cleaning station. Divers are usually asked to stay still and let the mantas approach.',
        'Cannibal Rock in the south: a pinnacle covered in small life such as sea fans, crinoids and sea cucumbers.',
        'On land, Komodo dragons live wild on Komodo and Rinca islands.',
      ],
      conditions: [
        'Diving is possible year-round. Many sources name April to November as the period with the best visibility and calmer seas. Mantas are seen most often around December to February, especially in the south.',
        'Water temperature varies a lot. The north can be around 28 to 30°C, while some southern sites can drop to around 18 to 22°C because cold water rises from depth. Visibility is generally 10 to 30 metres, usually clearer in the north, while the south can be greener with plankton.',
        'Currents are strongest around the new and full moon and can include down-currents, up-currents and whirlpools. Dives are usually timed around the tides. Conditions always change, so confirm with local operators before diving.',
      ],
      gettingThere: [
        'The main gateway is Labuan Bajo on the western tip of Flores. Komodo Airport in Labuan Bajo has direct flights from Jakarta, Surabaya and Bali.',
        'From Labuan Bajo the park is reached by boat. A speedboat takes about an hour to reach the park, and southern sites are further away. Check with local operators about routes and the latest park entry requirements.',
      ],
      gearNotes: [
        'Strong, well-fitting fins matter because almost every dive here is a drift dive, and you sometimes need to kick against the current to reach shelter. A comfortable mask that does not leak helps you stay calm in rough water.',
        'Because temperatures differ so much between sites, plan to layer up. A 3 mm wetsuit is enough in the north. In the south, divers often wear a 5 mm suit, sometimes with a hooded vest. Bringing two thicknesses makes it easy to adjust.',
        'A surface marker buoy (SMB) that can be deployed from depth, plus an audible signalling device, is strongly recommended. At some sites such as Castle Rock, guides use a reef hook to hold position in the current. Use one only when your guide allows it, and hook onto dead rock, never live coral.',
        'A dive computer helps you track your profile when the current moves you up and down. For snorkelling on beaches and shallow reefs, use reef-safe sunscreen and a long-sleeved top.',
      ],
      safety: [
        'Currents in Komodo can change quickly and include down-currents. Always follow the guide briefing, stay with your group and pick sites that match your experience.',
        'There is no hyperbaric facility in Komodo. The nearest chambers are in Bali and Manado, so dive conservative profiles.',
        'Consider dive insurance such as DAN, because evacuation from a remote area can be slow and expensive.',
        'Do not touch, chase or feed wildlife. At manta stations, stay still and let the mantas come to you.',
        'On land, Komodo dragons are wild predators. Visitors must be accompanied by an official ranger, keep their distance, stay in a group and never feed animals.',
        'Leave enough time between your last dive and your flight home.',
      ],
    },
  },
};

export default spot;
