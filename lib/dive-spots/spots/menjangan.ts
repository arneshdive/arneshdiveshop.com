import type { DiveSpot } from '../types';

const spot: DiveSpot = {
  slug: 'menjangan',
  name: 'Pulau Menjangan',
  province: 'Bali',
  region: 'bali',
  coordinates: { lat: -8.094, lng: 114.517 },
  activities: ['scuba', 'snorkeling'],
  levels: ['pemula', 'menengah', 'mahir'],
  bestMonths: [4, 5, 6, 7, 8, 9, 10, 11],
  waterTempC: { min: 26, max: 29 },
  visibilityM: { min: 15, max: 50 },
  current: 'ringan',
  gear: {
    categories: ['fins', 'masker', 'snorkel', 'wetsuit', 'aksesoris', 'bcd', 'regulator'],
    wetsuitMm: { min: 2, max: 3 },
  },
  image: '/lab/clownfish.jpg',
  nearby: ['tulamben', 'amed'],
  sources: [
    {
      title: 'Menjangan Island',
      publisher: 'Indonesia Travel (Kementerian Pariwisata)',
      url: 'https://www.indonesia.travel/au-en/destination/bali-nusa-tenggara/bali/bali---menjangan-island',
    },
    {
      title: 'Location in Bali That Divers Will Love',
      publisher: 'Indonesia Travel (Kementerian Pariwisata)',
      url: 'https://www.indonesia.travel/gb/en/travel-ideas/marine/location-in-bali-that-diver-s-will-love',
    },
    {
      title: 'Active Pursuits in Taman Nasional Bali Barat',
      publisher: "Frommer's",
      url: 'https://www.frommers.com/destinations/taman-nasional-bali-barat/active-pursuits/',
    },
    {
      title: 'Freediving in Bali: 9 Things You Need to Know',
      publisher: 'SSI (Scuba Schools International)',
      url: 'https://www.divessi.com/en/blog/freediving-in-bali-guide-2424',
    },
  ],
  content: {
    id: {
      summary:
        'Pulau kecil di Taman Nasional Bali Barat yang terkenal dengan dinding karang terbaik di Bali, air jernih, dan arus yang umumnya tenang.',
      intro: [
        'Pulau Menjangan terletak sekitar 10 kilometer di lepas pantai barat laut Bali dan termasuk dalam kawasan Taman Nasional Bali Barat. Nama "menjangan" berarti rusa, diambil dari rusa liar yang terlihat berenang menyeberang ke pulau ini.',
        'Menjangan sering disebut sebagai lokasi dengan dinding karang (wall dive) terbaik di Bali. Penyelaman serius di Bali bahkan disebut bermula di sini sekitar tahun 1978. Terumbu di sekeliling pulau turun tajam hingga kedalaman mendekati 60 meter, dihiasi kipas laut, spons, karang lunak, dan gua-gua kecil.',
        'Karena terlindung dari angin kencang dan arusnya umumnya sedang hingga tenang, Menjangan nyaman untuk penyelam berbagai tingkat. Bagian atas dinding yang dangkal juga menarik untuk snorkeling.',
      ],
      highlights: [
        'Dinding karang yang dimulai dari sekitar 10 meter dan menurun hingga puluhan meter, dengan banyak kipas laut gorgonian.',
        'POS II: dinding karang yang bisa dicapai dari pantai atau perahu, dengan barakuda, penyu, ikan buntal, pari elang, dan hiu karang.',
        'Garden Eel: belut taman, ikan Napoleon, penyu, dan hiu sirip putih.',
        'Anchor Wreck (Kapal Budak): bangkai kapal kayu tua di kedalaman sekitar 45 meter, khusus untuk penyelam berpengalaman dengan pelatihan menyelam dalam.',
        'Kehidupan laut yang melimpah seperti kerapu, belut moray, kakap, ikan kelelawar, spons barel, dan penyu, serta hiu sesekali di sudut-sudut luar pulau.',
      ],
      conditions: [
        'Menjangan bisa diselami sepanjang tahun, tetapi musim yang umumnya disebut paling baik adalah April sampai November, dengan visibilitas terbaik sekitar Oktober sampai November. Saat kondisi terbaik, visibilitas bisa mencapai 50 meter atau lebih. Di perairan Bali secara umum, visibilitas sering sekitar 15 sampai 30 meter.',
        'Suhu air di Bali umumnya sekitar 26 sampai 29 derajat Celsius hampir sepanjang tahun. Arus di sekitar Menjangan umumnya sedang hingga tenang, tetapi kondisi tetap bisa berubah. Tanyakan kondisi terbaru kepada operator lokal sebelum berangkat.',
      ],
      gettingThere: [
        'Menjangan berada di barat laut Bali, sekitar 30 menit naik perahu dari daratan Bali. Banyak operator selam berbasis di kawasan Pemuteran. Bandara terdekat adalah Bandara I Gusti Ngurah Rai di Denpasar, dilanjutkan perjalanan darat yang cukup jauh, jadi sisihkan waktu yang cukup.',
        'Karena pulau ini berada di kawasan taman nasional, ada izin dan aturan yang berlaku. Tanyakan operator lokal atau kantor taman nasional tentang izin, pemandu, dan biaya terbaru.',
      ],
      gearNotes: [
        'Wetsuit 2 sampai 3 mm umumnya cukup untuk air Bali yang hangat. Wetsuit juga melindungi kulit dari goresan saat berada dekat dinding karang.',
        'Masker yang jernih dan nyaman membantu menikmati pemandangan dinding dan visibilitas yang bagus. Untuk snorkeling, pastikan snorkel dan fins nyaman dipakai lama.',
        'Dive computer penting di dinding karang yang dalam, karena mudah sekali turun lebih dalam dari rencana tanpa terasa, terutama saat air jernih dan tenang.',
        'Gunakan tabir surya yang ramah terumbu karang, apalagi di kawasan konservasi seperti ini.',
      ],
      safety: [
        'Pantau kedalaman dengan disiplin di dinding karang. Air jernih dan tenang bisa membuat kedalaman terasa lebih dangkal dari sebenarnya.',
        'Selalu menyelam atau snorkeling bersama buddy, jangan pernah sendirian.',
        'Menjangan termasuk kawasan taman nasional. Jangan menyentuh karang, jangan mengambil apa pun, dan ikuti aturan taman nasional.',
        'Anchor Wreck dan bagian dinding yang dalam hanya untuk penyelam dengan pelatihan menyelam dalam. Perhatikan batas dekompresi dan pertimbangkan asuransi selam seperti DAN.',
        'Waspadai lalu lintas perahu di sekitar titik selam dan ikuti arahan pemandu lokal.',
      ],
    },
    en: {
      summary:
        "A small island in West Bali National Park known for Bali's best wall diving, clear water and generally gentle currents.",
      intro: [
        "Menjangan Island lies about 10 kilometres off Bali's north-west coast and is part of West Bali National Park. \"Menjangan\" means deer, after wild deer seen swimming across to the island.",
        "Menjangan is often called Bali's best wall diving. Serious diving on Bali is even said to have started here around 1978. The reef around the island drops steeply to nearly 60 metres, decorated with sea fans, sponges, soft corals and small caves.",
        'Because it is sheltered from strong winds and currents are generally moderate to gentle, Menjangan is comfortable for divers of many levels. The shallow tops of the walls are also good for snorkelling.',
      ],
      highlights: [
        'Walls starting at about 10 metres and dropping to several tens of metres, with plenty of gorgonian sea fans.',
        'POS II: a wall reachable from shore or by boat, with barracuda, turtles, pufferfish, eagle rays and reef sharks.',
        'Garden Eel: garden eels, Napoleon wrasse, turtles and whitetip reef sharks.',
        'Anchor Wreck (Kapal Budak): an old wooden wreck at about 45 metres, only for experienced divers trained for deep diving.',
        'Abundant life such as groupers, moray eels, snappers, batfish, barrel sponges and turtles, with occasional sharks off the outer corners of the island.',
      ],
      conditions: [
        'Menjangan can be dived year-round, but April to November is usually named as the best season, with the best visibility around October to November. In the best conditions visibility can reach 50 metres or more. Across Bali in general, visibility is often around 15 to 30 metres.',
        'Water in Bali is generally around 26 to 29 °C for most of the year. Currents around Menjangan are generally moderate to gentle, but conditions can still change. Check current conditions with local operators before you go.',
      ],
      gettingThere: [
        'Menjangan is in north-west Bali, about 30 minutes by boat from the Bali mainland. Many dive operators are based around Pemuteran. The nearest airport is I Gusti Ngurah Rai International Airport in Denpasar, followed by a long drive, so allow plenty of time.',
        'As the island is inside a national park, permits and rules apply. Ask local operators or the national park office about current permits, guides and fees.',
      ],
      gearNotes: [
        "A 2 to 3 mm wetsuit is generally enough for Bali's warm water. It also protects your skin from scrapes when you are close to the wall.",
        'A clear, comfortable mask helps you enjoy the walls and the good visibility. For snorkelling, make sure your snorkel and fins are comfortable for long sessions.',
        'A dive computer matters on deep walls, because it is easy to drift deeper than planned without noticing, especially in clear, calm water.',
        'Use reef-safe sunscreen, especially in a protected area like this.',
      ],
      safety: [
        'Watch your depth carefully on the walls. Clear, calm water can make depth feel shallower than it is.',
        'Always dive or snorkel with a buddy, never alone.',
        'Menjangan is inside a national park. Do not touch coral, do not take anything, and follow the park rules.',
        'The Anchor Wreck and the deeper parts of the walls are only for divers trained for deep diving. Respect no-decompression limits and consider dive insurance such as DAN.',
        "Watch for boat traffic around the sites and follow your local guide's instructions.",
      ],
    },
  },
};

export default spot;
