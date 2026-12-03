import type { DiveSpot } from '../types';

const spot: DiveSpot = {
  slug: 'gili',
  name: 'Kepulauan Gili',
  province: 'Nusa Tenggara Barat',
  region: 'nusa-tenggara',
  coordinates: { lat: -8.35, lng: 116.055 },
  activities: ['scuba', 'snorkeling'],
  levels: ['pemula', 'menengah', 'mahir'],
  bestMonths: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  waterTempC: { min: 26, max: 29 },
  visibilityM: { min: 9, max: 30 },
  current: 'bervariasi',
  gear: {
    categories: ['fins', 'masker', 'snorkel', 'wetsuit', 'aksesoris', 'bcd', 'regulator'],
    wetsuitMm: { min: 2, max: 3 },
  },
  image: '/freediving-banner.webp',
  nearby: ['nusa-penida', 'amed', 'komodo'],
  sources: [
    {
      title: "Turtle Surprise at Indonesia's tiny Gili Islands",
      publisher: 'Divernet',
      url: 'https://divernet.com/world-dives/turtle-surprise/',
    },
    {
      title: 'The Best Gili Island',
      publisher: 'Divernet',
      url: 'https://divernet.com/scuba-diving/the-best-gili-island/',
    },
    {
      title: 'Gili Trawangan',
      publisher: 'Indonesia Travel (Kementerian Pariwisata)',
      url: 'https://www.indonesia.travel/sg/en/destination/bali-nusa-tenggara/west-nusa-tenggara/gili-trawangan/',
    },
  ],
  content: {
    id: {
      summary:
        'Tiga pulau kecil di barat laut Lombok yang terkenal dengan penyu hijau, drift dive santai, dan bangkai Bounty, cocok untuk pemula hingga mahir.',
      intro: [
        'Kepulauan Gili terdiri dari Gili Trawangan, Gili Meno, dan Gili Air, tiga pulau kecil di lepas pantai barat laut Lombok. Gili Trawangan adalah yang terbesar dan paling ramai, Gili Air paling dekat dengan daratan Lombok, sedangkan Gili Meno yang terkecil dan paling tenang. Di ketiga pulau ini tidak ada mobil maupun sepeda motor.',
        'Gili paling dikenal karena penyunya. Penyu hijau dan penyu sisik sering terlihat, baik saat menyelam maupun snorkeling, dan penyu hijau biasanya dijumpai di kedalaman sekitar 10 sampai 20 meter. Selain penyu, ada hiu karang, ikan pelagis yang lewat, dan banyak ikan karang.',
        'Ada sekitar 10 titik selam yang bisa dicapai dalam waktu singkat dari Gili Trawangan, dan sebagian besar cocok untuk pemula hingga penyelam berpengalaman. Kebanyakan penyelaman dilakukan sebagai drift dive di sepanjang terumbu yang landai.',
      ],
      highlights: [
        'Turtle Heaven: terumbu landai di ujung utara Gili Meno dengan banyak penyu hijau.',
        'Shark Point: drift dive melewati gundukan karang dan parit, dengan kawanan ikan, trevally, dan hiu sirip putih.',
        'Bounty Wreck: bekas ponton terapung sepanjang sekitar 30 meter di lepas Gili Meno, terbalik di kedalaman sekitar 8 sampai 16 meter.',
        'Deep Turbo: punggungan karang di lepas ujung utara Gili Trawangan dengan belut taman dan karang cambuk.',
        'Meno Slope: taman patung bawah air karya Jason deCaires Taylor di perairan dangkal sekitar 4 meter, menarik juga untuk snorkeling.',
        'Terumbu tepi Gili Trawangan, tempat penyu hijau sering terlihat beristirahat.',
      ],
      conditions: [
        'Gili bisa diselami sepanjang tahun, tetapi hujan sekitar Desember dan Januari bisa menurunkan visibilitas. Suhu air umumnya sekitar 26 sampai 29 derajat Celsius. Visibilitas bervariasi, kira-kira 9 sampai 30 meter tergantung lokasi dan hari.',
        'Arus di Gili bisa berbeda-beda, dari tenang hingga cukup terasa, sehingga banyak penyelaman dilakukan sebagai drift dive dengan perahu menjemput di permukaan. Kondisi selalu berubah, jadi tanyakan kondisi terbaru kepada operator lokal.',
      ],
      gettingThere: [
        'Dari Bali, kapal cepat berangkat dari beberapa pelabuhan seperti Padang Bai, Benoa, Serangan, dan Amed, dengan waktu tempuh sekitar 90 sampai 120 menit atau lebih. Kapal cepat biasanya singgah pertama di Gili Trawangan.',
        'Alternatifnya, terbang ke Lombok (penerbangan dari Bali sekitar 30 menit), lalu perjalanan darat sekitar 90 menit ke pesisir utara Lombok dan menyeberang dengan speedboat sekitar 10 menit. Dari Senggigi, speedboat ke Gili sekitar 20 menit. Di pulau, transportasi umumnya sepeda atau cidomo (kereta kuda).',
      ],
      gearNotes: [
        'Dengan suhu sekitar 26 sampai 29 derajat, wetsuit 2 sampai 3 mm umumnya cukup. Wetsuit juga melindungi kulit dari sengatan matahari dan goresan.',
        'Untuk snorkeling bersama penyu, masker yang pas dan snorkel yang nyaman sangat membantu. Fins yang efisien memudahkan Anda mengikuti arus tanpa cepat lelah.',
        'Karena banyak penyelaman berupa drift dive dan lalu lintas perahu cukup ramai, SMB (surface marker buoy) penting agar perahu bisa melihat Anda saat naik ke permukaan.',
        'Gunakan tabir surya yang ramah terumbu karang, dan bawa dive computer untuk memantau kedalaman saat drift dive.',
      ],
      safety: [
        'Lalu lintas perahu di sekitar Gili cukup padat. Selalu naik ke permukaan dengan SMB dan waspadai perahu saat snorkeling.',
        'Arus bisa berubah dan membawa Anda menjauh. Ikuti arahan pemandu lokal dan jangan menyelam di luar kemampuan Anda.',
        'Selalu menyelam atau snorkeling bersama buddy, jangan pernah sendirian.',
        'Jaga jarak dari penyu, jangan menyentuh, mengejar, atau memberi makan, dan jangan menyentuh karang.',
        'Perhatikan batas kedalaman dan dekompresi, dan pertimbangkan asuransi selam seperti DAN.',
      ],
    },
    en: {
      summary:
        'Three small islands off north-west Lombok known for green turtles, easy drift dives and the Bounty wreck, suiting beginners to advanced divers.',
      intro: [
        'The Gili Islands are Gili Trawangan, Gili Meno and Gili Air, three small islands off the north-west coast of Lombok. Gili Trawangan is the largest and busiest, Gili Air is closest to the Lombok mainland, and Gili Meno is the smallest and quietest. Cars and motorbikes are not allowed on any of them.',
        'The Gilis are best known for turtles. Green and hawksbill turtles are often seen on both dives and snorkels, and green turtles are usually found at around 10 to 20 metres. Besides turtles there are reef sharks, passing pelagics and plenty of reef fish.',
        'About 10 dive sites can be reached quickly from Gili Trawangan, and most suit everyone from beginners to experienced divers. Most dives are done as drifts along sloping reefs.',
      ],
      highlights: [
        'Turtle Heaven: a sloping reef off the northern end of Gili Meno with many green turtles.',
        'Shark Point: a drift over coral heads and gullies, with schooling fish, trevally and whitetip reef sharks.',
        'Bounty Wreck: a former floating platform about 30 metres long off Gili Meno, lying upside down at about 8 to 16 metres.',
        'Deep Turbo: coral ridges off the northern tip of Gili Trawangan with garden eels and whip corals.',
        "Meno Slope: an underwater sculpture garden by Jason deCaires Taylor in shallow water of about 4 metres, also good for snorkelling.",
        "Gili Trawangan's fringing reef, where green turtles are often seen resting.",
      ],
      conditions: [
        'The Gilis can be dived all year, but rain around December and January can reduce visibility. Water temperature is generally around 26 to 29 °C. Visibility varies, roughly 9 to 30 metres depending on the site and the day.',
        'Currents around the Gilis vary from calm to noticeable, so many dives are done as drifts with the boat picking divers up at the surface. Conditions always change, so check the latest with local operators.',
      ],
      gettingThere: [
        'From Bali, fast boats leave from several harbours including Padang Bai, Benoa, Serangan and Amed, taking around 90 to 120 minutes or more. Fast boats usually stop at Gili Trawangan first.',
        'Alternatively, fly to Lombok (about 30 minutes from Bali), drive around 90 minutes to the north coast of Lombok and take a speedboat of about 10 minutes. From Senggigi, a speedboat to the Gilis takes about 20 minutes. On the islands, people get around by bicycle or cidomo (horse cart).',
      ],
      gearNotes: [
        'At around 26 to 29 °C, a 2 to 3 mm wetsuit is generally enough. A wetsuit also protects your skin from sunburn and scrapes.',
        'For snorkelling with turtles, a well-fitting mask and comfortable snorkel make a big difference. Efficient fins help you go with the current without tiring quickly.',
        'With many drift dives and busy boat traffic, an SMB (surface marker buoy) is important so boats can see you when you surface.',
        'Use reef-safe sunscreen, and carry a dive computer to track your depth on drift dives.',
      ],
      safety: [
        'Boat traffic around the Gilis is heavy. Always surface with an SMB and watch for boats when snorkelling.',
        "Currents can change and carry you away. Follow your local guide's instructions and do not dive beyond your experience.",
        'Always dive or snorkel with a buddy, never alone.',
        'Keep your distance from turtles; do not touch, chase or feed them, and do not touch coral.',
        'Respect depth and no-decompression limits, and consider dive insurance such as DAN.',
      ],
    },
  },
};

export default spot;
