import type { DiveSpot } from '../types';

const spot: DiveSpot = {
  slug: 'tulamben',
  name: 'Tulamben',
  province: 'Bali',
  region: 'bali',
  coordinates: { lat: -8.2744, lng: 115.5928 },
  activities: ['scuba', 'freediving', 'snorkeling'],
  levels: ['pemula', 'menengah', 'mahir'],
  bestMonths: [4, 5, 6, 7, 10, 11],
  waterTempC: { min: 23, max: 28 },
  visibilityM: { min: 10, max: 25 },
  current: 'ringan',
  gear: {
    categories: ['fins', 'masker', 'snorkel', 'wetsuit', 'aksesoris', 'bcd', 'regulator'],
    wetsuitMm: { min: 2, max: 3 },
  },
  image: '/lab/scuba.jpg',
  nearby: ['amed', 'nusa-penida', 'menjangan'],
  sources: [
    {
      title: 'Cult Dive: the USAT Liberty',
      publisher: 'Alert Diver (DAN Europe)',
      url: 'https://alertdiver.eu/en_US/articles/cult-dive-the-usat-liberty/',
    },
    {
      title: 'Location in Bali That Divers Will Love',
      publisher: 'Indonesia Travel (Kementerian Pariwisata)',
      url: 'https://www.indonesia.travel/gb/en/travel-ideas/marine/location-in-bali-that-diver-s-will-love',
    },
    {
      title: 'Tulamben and Nusa Penida Scuba Dive',
      publisher: 'Divernet (Scuba Diver Magazine)',
      url: 'https://divernet.com/world-dives/tulamben-and-nusa-penida-scuba-dive/',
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
        'Desa di pantai timur laut Bali dengan bangkai kapal USAT Liberty yang bisa diselami langsung dari pantai, cocok untuk pemula hingga penyelam berpengalaman.',
      intro: [
        'Tulamben adalah desa nelayan kecil di pesisir timur laut Bali, tidak jauh dari Gunung Agung. Namanya dikenal penyelam di seluruh dunia berkat bangkai kapal USAT Liberty yang terletak hanya sekitar 30 meter dari pantai.',
        'Kapal kargo Amerika ini terkena torpedo kapal selam Jepang di Selat Lombok pada Januari 1942, lalu ditarik dan didamparkan di pantai Tulamben. Pada 1963, letusan Gunung Agung memicu gempa yang membuat kapal tergelincir ke laut. Kini badannya yang panjangnya sekitar 120 meter berbaring miring di lereng pasir pada kedalaman kira-kira 9 hingga 35 meter.',
        'Karena bagian teratasnya cukup dangkal dan akses masuknya dari pantai, Tulamben populer untuk menyelam scuba, freediving, maupun snorkeling. Selain kapal Liberty, ada juga lokasi terumbu seperti Coral Garden dan Drop Off.',
      ],
      highlights: [
        'USAT Liberty: bangkai kapal sepanjang sekitar 120 meter yang ditumbuhi karang lunak, spons, dan kipas laut, bisa diselami dari pantai.',
        'Ikan kakatua kepala benjol (bumphead parrotfish), barakuda, dan belut moray besar sering terlihat di sekitar kapal, terutama pagi hari.',
        'Tulamben Drop Off: dinding karang yang menurun dalam, cocok untuk berbagai tingkat pengalaman.',
        'Coral Garden: terumbu dangkal yang mudah dijangkau dari pantai, nyaman untuk snorkeling.',
        'Dasar pasir hitam vulkanik dengan banyak makhluk kecil seperti nudibranch, ghost pipefish, dan leafy scorpionfish.',
      ],
      conditions: [
        'Tulamben bisa diselami sepanjang tahun. Musim yang sering disebut paling baik adalah April sampai Juli serta Oktober sampai November. Visibilitas biasanya sekitar 10 sampai 25 meter dan cenderung menurun pada musim hujan, kira-kira November sampai Maret.',
        'Suhu air umumnya sekitar 23 sampai 28 derajat Celsius. Arus di sini biasanya tenang, tetapi cuaca, ombak, dan arus bisa berubah dengan cepat. Kondisi selalu berbeda dari hari ke hari, jadi tanyakan kondisi terbaru kepada operator lokal sebelum turun ke air.',
      ],
      gettingThere: [
        'Bandara terdekat adalah Bandara I Gusti Ngurah Rai di Denpasar. Dari bandara, perjalanan darat ke Tulamben bisa memakan waktu hingga sekitar tiga jam, tergantung kepadatan lalu lintas.',
        'Sebagian besar titik selam bisa dicapai dari pantai atau dengan perahu dalam waktu singkat. Tanyakan operator lokal untuk transportasi dan pengaturan penyelaman.',
      ],
      gearNotes: [
        'Penyelaman di sini umumnya dimulai dari pantai. Booties dan fins model open heel membantu melindungi kaki saat berjalan masuk dan keluar dari air.',
        'Dengan suhu sekitar 23 sampai 28 derajat, wetsuit 2 sampai 3 mm biasanya cukup. Pilih 3 mm jika Anda mudah kedinginan atau menyelam lama dan berulang.',
        'Masker dengan pandangan luas memudahkan menikmati detail kapal, sedangkan senter kecil membantu melihat celah-celah gelap dan makhluk kecil.',
        'Gunakan tabir surya yang ramah terumbu karang, dan bawa dive computer untuk memantau kedalaman, karena kapal ini membentang dari perairan dangkal hingga cukup dalam.',
      ],
      safety: [
        'Jangan masuk ke ruang tertutup di dalam kapal tanpa pelatihan khusus. Risiko terbesar di bangkai kapal adalah tersangkut.',
        'Selalu menyelam atau freediving bersama buddy, jangan pernah sendirian.',
        'Jangan menyentuh karang atau mengambil apa pun dari kapal dan terumbu.',
        'Perhatikan kedalaman dan batas dekompresi. Pertimbangkan asuransi selam seperti DAN dan cari tahu lokasi fasilitas hiperbarik terdekat.',
        'Cuaca dan arus bisa berubah cepat. Selalu ikuti arahan operator lokal tentang kondisi hari itu.',
      ],
    },
    en: {
      summary:
        "A village on Bali's north-east coast with the USAT Liberty wreck, divable straight from the beach and suited to beginners and experienced divers alike.",
      intro: [
        "Tulamben is a small fishing village on Bali's north-east coast, not far from Mount Agung. Divers around the world know it for the USAT Liberty wreck, which lies only about 30 metres from the beach.",
        'The American cargo ship was torpedoed by a Japanese submarine in the Lombok Strait in January 1942, then towed and beached at Tulamben. In 1963 the eruption of Mount Agung triggered an earthquake that slid the ship into the sea. Today its hull, about 120 metres long, lies on its side on a sandy slope at roughly 9 to 35 metres.',
        'Because its highest parts are fairly shallow and you enter from the shore, Tulamben is popular for scuba, freediving and snorkelling. Besides the Liberty, there are reef sites such as the Coral Garden and the Drop Off.',
      ],
      highlights: [
        'USAT Liberty: a wreck of about 120 metres covered in soft corals, sponges and sea fans, divable from the shore.',
        'Bumphead parrotfish, barracuda and large moray eels are often seen around the wreck, especially early in the morning.',
        'Tulamben Drop Off: a deep coral wall suited to a range of experience levels.',
        'Coral Garden: a shallow reef easily reached from the beach, good for snorkelling.',
        'A black volcanic sand bottom with plenty of small life such as nudibranchs, ghost pipefish and leafy scorpionfish.',
      ],
      conditions: [
        'Tulamben can be dived all year. April to July and October to November are often named as the best periods. Visibility is typically around 10 to 25 metres and tends to drop in the rainy season, roughly November to March.',
        'Water temperature is generally around 23 to 28 °C. Currents are usually mild, but weather, swell and currents can change quickly. Conditions differ from day to day, so check current conditions with local operators before getting in.',
      ],
      gettingThere: [
        'The nearest airport is I Gusti Ngurah Rai International Airport in Denpasar. The drive from the airport to Tulamben can take up to about three hours depending on traffic.',
        'Most sites are reached from the shore or by a short boat ride. Check with local operators about transport and dive arrangements.',
      ],
      gearNotes: [
        'Most dives here start from the beach. Booties with open-heel fins help protect your feet as you walk in and out of the water.',
        'At around 23 to 28 °C, a 2 to 3 mm wetsuit is usually enough. Choose 3 mm if you get cold easily or plan long, repeated dives.',
        "A wide-view mask makes it easier to take in the wreck's details, and a small torch helps you see into dark gaps and spot small creatures.",
        'Use reef-safe sunscreen, and carry a dive computer to track your depth, since the wreck runs from shallow water to fairly deep.',
      ],
      safety: [
        'Do not enter enclosed spaces inside the wreck without specific training. Entanglement is the main hazard on the wreck.',
        'Always dive or freedive with a buddy, never alone.',
        'Do not touch coral or take anything from the wreck or reef.',
        'Watch your depth and no-decompression limits. Consider dive insurance such as DAN and find out where the nearest hyperbaric facility is.',
        "Weather and currents can change fast. Always follow local operators' advice on the day's conditions.",
      ],
    },
  },
};

export default spot;
