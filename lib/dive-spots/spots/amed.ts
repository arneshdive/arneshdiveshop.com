import type { DiveSpot } from '../types';

const spot: DiveSpot = {
  slug: 'amed',
  name: 'Amed',
  province: 'Bali',
  region: 'bali',
  coordinates: { lat: -8.3383, lng: 115.6608 },
  activities: ['freediving', 'scuba', 'snorkeling'],
  levels: ['pemula', 'menengah', 'mahir'],
  bestMonths: [4, 5, 6, 7, 8, 9, 10],
  waterTempC: { min: 26, max: 29 },
  visibilityM: { min: 15, max: 30 },
  current: 'ringan',
  gear: {
    categories: ['fins', 'masker', 'snorkel', 'wetsuit', 'aksesoris', 'bcd', 'regulator'],
    wetsuitMm: { min: 2, max: 3 },
  },
  image: '/lab/reef.jpg',
  nearby: ['tulamben', 'nusa-penida', 'gili'],
  sources: [
    {
      title: 'Freediving in Bali: 9 Things You Need to Know',
      publisher: 'SSI (Scuba Schools International)',
      url: 'https://www.divessi.com/en/blog/freediving-in-bali-guide-2424',
    },
    {
      title: 'Location in Bali That Divers Will Love',
      publisher: 'Indonesia Travel (Kementerian Pariwisata)',
      url: 'https://www.indonesia.travel/gb/en/travel-ideas/marine/location-in-bali-that-diver-s-will-love',
    },
    {
      title: 'Diving Amed',
      publisher: 'Indonesia Travel (Kementerian Pariwisata)',
      url: 'https://www.indonesia.travel/id/en/destination/bali-nusa-tenggara/bali/diving-amed',
    },
    {
      title: '5 Aktivitas Seru di Amed Beach, Hidden Gem di Bali Timur',
      publisher: 'Indonesia Travel (Kementerian Pariwisata)',
      url: 'https://www.indonesia.travel/gb/en/travel-ideas/adventure/5-aktivitas-seru-di-amed-beach-hidden-gem-di-bali-timur',
    },
  ],
  content: {
    id: {
      summary:
        'Deretan teluk tenang di pesisir timur Bali, populer untuk latihan freediving, snorkeling dari pantai, dan menyelam di Jemeluk serta bangkai kapal Jepang.',
      intro: [
        'Amed adalah kawasan pesisir di ujung timur Bali, berupa deretan desa dan teluk kecil yang menghadap ke timur dengan pemandangan Gunung Agung di kejauhan. Suasananya jauh lebih tenang dibanding Bali selatan.',
        'Airnya yang umumnya tenang dan jernih serta akses mudah dari pantai membuat Amed menjadi salah satu tempat favorit untuk belajar dan berlatih freediving. Teluk Jemeluk, misalnya, memiliki taman karang yang landai dari sekitar 5 hingga 30 meter, sehingga cocok untuk berbagai tingkat kemampuan.',
        'Untuk penyelam scuba, Amed menawarkan perpaduan terumbu dangkal, dinding karang, bangkai kapal kecil, dan terumbu buatan. Banyak titik bisa dicapai langsung dari pantai atau dengan perahu dalam beberapa menit saja.',
      ],
      highlights: [
        'Teluk Jemeluk: penyelaman dari pantai di kedalaman sekitar 12 sampai 22 meter, cocok juga untuk snorkeling dan sangat menarik saat menyelam malam.',
        'Amed Wall: dinding karang dengan kedalaman sekitar 50 meter yang dihiasi kipas laut dan spons barel, sekitar 5 menit naik perahu dari Pantai Amed.',
        'Bangkai kapal Jepang: kapal patroli kecil dari era Perang Dunia II yang kini menjadi terumbu buatan dengan karang keras dan lunak, kerapu, barakuda, dan ikan kelelawar.',
        'Bunutan Point: titik selam sekitar 10 menit naik perahu dari Pantai Amed.',
        'Amed Pyramids: struktur terumbu buatan yang kini menjadi rumah bagi penyu dan ikan tropis.',
        'Makhluk kecil seperti udang, nudibranch, kepiting, dan kuda laut kerdil (pygmy seahorse).',
      ],
      conditions: [
        'Amed bisa dikunjungi sepanjang tahun, tetapi musim kemarau sekitar April sampai Oktober umumnya memberikan air yang lebih jernih. Di perairan Bali, visibilitas sering sekitar 15 sampai 30 meter, terutama di musim kemarau.',
        'Suhu air di Bali umumnya sekitar 26 sampai 29 derajat Celsius hampir sepanjang tahun. Sekitar Juli sampai November, lapisan termoklin di kedalaman bisa terasa lebih dingin, sekitar 21 sampai 25 derajat. Arus di teluk-teluk Amed biasanya tenang, tetapi kondisi tetap bisa berubah. Tanyakan kondisi terbaru kepada operator lokal.',
      ],
      gettingThere: [
        'Amed berada di Kabupaten Karangasem, Bali timur. Bandara terdekat adalah Bandara I Gusti Ngurah Rai di Denpasar, lalu dilanjutkan perjalanan darat. Lama perjalanan sangat bergantung pada lalu lintas, jadi sisihkan waktu yang cukup.',
        'Di Amed, sebagian besar titik bisa dicapai dari pantai, sementara titik seperti Amed Wall dan Bunutan Point biasanya dicapai dengan perahu singkat. Tanyakan operator lokal untuk pengaturannya.',
      ],
      gearNotes: [
        'Untuk freediving, fins panjang (long blade) membantu gerakan lebih efisien, sedangkan masker bervolume rendah memudahkan ekualisasi. Snorkel tetap berguna untuk bernapas di permukaan di antara penyelaman.',
        'Wetsuit 2 sampai 3 mm umumnya cukup di Bali. Pilih yang lebih tebal jika Anda mudah kedinginan atau sering turun ke kedalaman yang terkena termoklin.',
        'Banyak penyelaman dimulai dari pantai, jadi booties dan fins open heel membantu melindungi kaki saat masuk dan keluar dari air.',
        'Gunakan tabir surya yang ramah terumbu karang. Dive computer atau jam freediving membantu memantau kedalaman dan waktu istirahat di permukaan.',
      ],
      safety: [
        'Selalu freediving bersama buddy yang terlatih dan saling mengawasi, jangan pernah sendirian. Sebaiknya berlatih di bawah pengawasan instruktur dengan tali pemandu.',
        'Waspadai lalu lintas perahu di teluk. Gunakan pelampung penanda (buoy) atau SMB agar posisi Anda terlihat dari permukaan.',
        'Jangan menyentuh atau menginjak karang, termasuk di sekitar bangkai kapal dan terumbu buatan.',
        'Pertimbangkan asuransi selam seperti DAN, dan perhatikan batas kedalaman serta dekompresi saat menyelam scuba.',
        'Untuk titik yang lebih dalam, gunakan pemandu lokal dan ikuti arahan operator tentang kondisi hari itu.',
      ],
    },
    en: {
      summary:
        "A string of calm bays on Bali's east coast, popular for freediving training, shore snorkelling and diving at Jemeluk and the Japanese wreck.",
      intro: [
        "Amed is a stretch of coast at the eastern end of Bali, a row of small villages and bays facing east with Mount Agung in the distance. It is far quieter than Bali's south.",
        'Its generally calm, clear water and easy shore access have made Amed one of the favourite places to learn and practise freediving. Jemeluk Bay, for example, has a coral garden sloping from about 5 to 30 metres, so it suits a range of abilities.',
        'For scuba divers, Amed offers a mix of shallow reefs, walls, a small wreck and artificial reefs. Many sites can be reached straight from the beach or with a few minutes by boat.',
      ],
      highlights: [
        'Jemeluk Bay: a shore dive at about 12 to 22 metres, also good for snorkelling and especially interesting at night.',
        'Amed Wall: a wall dropping to about 50 metres, decorated with sea fans and barrel sponges, about 5 minutes by boat from Amed Beach.',
        'The Japanese wreck: a small World War II patrol ship that is now an artificial reef with hard and soft corals, groupers, barracuda and batfish.',
        'Bunutan Point: a site about 10 minutes by boat from Amed Beach.',
        'Amed Pyramids: artificial reef structures now home to turtles and tropical fish.',
        'Small life such as shrimps, nudibranchs, crabs and pygmy seahorses.',
      ],
      conditions: [
        'Amed can be visited all year, but the dry season, roughly April to October, usually brings clearer water. In Bali, visibility is often around 15 to 30 metres, especially in the dry season.',
        'Water in Bali is generally around 26 to 29 °C for most of the year. From about July to November, thermoclines at depth can feel colder, around 21 to 25 °C. Currents in the Amed bays are usually mild, but conditions can still change. Check current conditions with local operators.',
      ],
      gettingThere: [
        'Amed is in Karangasem Regency, East Bali. The nearest airport is I Gusti Ngurah Rai International Airport in Denpasar, followed by a drive. Travel time depends heavily on traffic, so allow plenty of time.',
        'In Amed, most sites are reached from the beach, while sites such as Amed Wall and Bunutan Point are usually reached by a short boat ride. Check with local operators for arrangements.',
      ],
      gearNotes: [
        'For freediving, long-blade fins make each kick more efficient and a low-volume mask makes equalising easier. A snorkel is still useful for breathing at the surface between dives.',
        'A 2 to 3 mm wetsuit is generally enough in Bali. Go thicker if you get cold easily or often dive down into thermoclines.',
        'Many dives start from the beach, so booties with open-heel fins help protect your feet getting in and out of the water.',
        'Use reef-safe sunscreen. A dive computer or freediving watch helps you track depth and surface intervals.',
      ],
      safety: [
        'Always freedive with a trained buddy who watches you, never alone. Ideally train under instructor supervision on a guide line.',
        'Watch for boat traffic in the bays. Use a buoy or SMB so you can be seen from the surface.',
        'Do not touch or stand on coral, including around the wreck and artificial reefs.',
        'Consider dive insurance such as DAN, and respect depth and no-decompression limits when scuba diving.',
        "For deeper sites, dive with a local guide and follow operators' advice on the day's conditions.",
      ],
    },
  },
};

export default spot;
