import type { DiveSpot } from '../types';

const spot: DiveSpot = {
  slug: 'banda-neira',
  name: 'Banda Neira',
  province: 'Maluku',
  region: 'maluku-papua',
  coordinates: { lat: -4.52, lng: 129.9 },
  activities: ['scuba', 'snorkeling'],
  levels: ['menengah', 'mahir'],
  bestMonths: [4, 5, 9, 10, 11],
  waterTempC: { min: 26, max: 29 },
  visibilityM: { min: 10, max: 35 },
  current: 'bervariasi',
  gear: {
    categories: ['fins', 'masker', 'snorkel', 'wetsuit', 'aksesoris', 'bcd', 'regulator'],
    wetsuitMm: { min: 3, max: 3 },
  },
  image: '/lab/shark.jpg',
  nearby: ['raja-ampat', 'wakatobi'],
  sources: [
    {
      title: 'Banda Bound',
      publisher: 'Divers Alert Network (Alert Diver)',
      url: 'https://dan.org/alert-diver/article/banda-bound/',
    },
    {
      title: 'Diving the Banda Sea, Indonesia’s Kingdom of the Fish',
      publisher: 'Divernet',
      url: 'https://divernet.com/world-dives/indonesia-kingdom-of-the-fish-diving-the-banda-sea/',
    },
    {
      title: 'Diving Banda Islands',
      publisher: 'Indonesia Travel (Kementerian Pariwisata RI)',
      url: 'https://www.indonesia.travel/gb/en/destination/maluku-papua/maluku/diving-banda-islands',
    },
    {
      title: 'Banda Neira: Tropical Island in Banda Archipelago',
      publisher: 'Indonesia Travel (Kementerian Pariwisata RI)',
      url: 'https://www.indonesia.travel/gb/en/destination/maluku-papua/maluku/banda-neira',
    },
  ],
  content: {
    id: {
      summary:
        'Banda Neira di Maluku: karang yang tumbuh di aliran lava Gunung Api, dinding karang berkipas laut, dan hiu martil musiman di Laut Banda.',
      intro: [
        'Banda Neira adalah salah satu pulau vulkanik di Kepulauan Banda, Maluku. Kepulauan ini dikenal sebagai Kepulauan Rempah yang bersejarah. Letaknya terpencil di tengah Laut Banda, dikelilingi perairan dalam dan terumbu karang yang dikenal penyelam dari berbagai negara.',
        'Di seberang Banda Neira berdiri Gunung Api, gunung berapi yang meletus hebat pada Mei 1988. Aliran lavanya masuk ke laut dan merusak terumbu lama. Dalam beberapa dekade, lereng lava itu kembali tertutup karang dengan sangat rapat dan kini menjadi salah satu penyelaman paling terkenal di Banda.',
        'Selain aliran lava, perairan di sekitarnya punya dinding curam dengan gorgonian, karang lunak, dan spons besar. Di Laut Banda yang lebih luas, ada juga peluang bertemu kawanan hiu martil pada musim tertentu.',
      ],
      highlights: [
        'Aliran lava Gunung Api: lereng bekas lava letusan 1988 yang kini dipenuhi karang, contoh pemulihan terumbu yang sangat cepat.',
        'Teluk di kaki Gunung Api: dinding dan lorong yang dipenuhi gorgonian, karang lunak, dan spons barel raksasa.',
        'Batu Kapal: salah satu titik selam dan snorkeling populer di Banda.',
        'Pulau Ai: pulau kecil di barat Banda Neira yang dikelilingi perairan dalam, disebut sebagai salah satu tempat terbaik di Banda untuk bertemu hiu.',
        'Hiu martil: puncak musim kawanan hiu martil di Laut Banda biasanya sekitar September sampai November. Biasanya terlihat di penyelaman dalam, dan kemunculannya tidak bisa dijamin.',
      ],
      conditions: [
        'Suhu air umumnya sekitar 26 sampai 29 derajat Celsius. Di kedalaman bisa ada termoklin yang lebih dingin. Jarak pandang bervariasi, sekitar 10 sampai 35 meter, dan bisa berubah dalam sehari.',
        'Banyak kapal menyeberangi Laut Banda sekitar September sampai November dan April sampai Mei, saat laut biasanya lebih bersahabat. Arus di sekitar Banda Neira sering ringan, tetapi beberapa situs di Laut Banda punya arus kuat dan dinding dalam. Selalu pastikan kondisi terbaru ke operator lokal.',
      ],
      gettingThere: [
        'Gerbang utamanya adalah Ambon. Bandara Pattimura di Pulau Ambon melayani penerbangan domestik dari kota seperti Jakarta, Surabaya, dan Makassar. Dari Ambon ada penerbangan kecil ke Banda, tetapi jadwalnya terbatas dan sering batal karena cuaca. Konfirmasi ulang sebelum berangkat.',
        'Alternatifnya, kapal dari Ambon menyeberangi Laut Banda sekitar 7 jam, tetapi jadwalnya sering tidak pasti. Siapkan waktu cadangan di perjalanan.',
      ],
      gearNotes: [
        'Dengan air sekitar 26 sampai 29 derajat, wetsuit 3 mm umumnya cukup. Jika Anda berencana menyelam dalam untuk mencari hiu martil, perhatikan termoklin yang lebih dingin dan pertimbangkan hood atau rompi tambahan.',
        'Lereng aliran lava sangat padat karang, sampai hampir tidak ada ruang kosong untuk ujung fins. Kontrol daya apung yang baik dan fins yang tidak terlalu panjang membantu agar karang tidak tersenggol. Masker dan snorkel yang nyaman berguna untuk snorkeling di terumbu dangkal.',
        'Bawa surface marker buoy (SMB) dan komputer selam, terutama untuk penyelaman di dinding atau di perairan terbuka Laut Banda. Gunakan sunscreen yang ramah terumbu.',
      ],
      safety: [
        'Banda sangat terpencil dan jauh dari fasilitas medis besar. Menyelamlah dengan profil konservatif.',
        'Pertimbangkan asuransi selam seperti DAN, karena biaya evakuasi dan perawatan dari daerah terpencil bisa sangat besar.',
        'Penyelaman dalam untuk mencari hiu martil butuh pengalaman, kontrol daya apung yang baik, dan perhatian khusus pada batas tanpa dekompresi.',
        'Untuk snorkeling, selalu bersama buddy dan waspadai perahu di sekitar pelabuhan.',
        'Jangan menyentuh karang atau satwa. Terumbu di aliran lava tumbuh rapat dan mudah rusak.',
      ],
    },
    en: {
      summary:
        'Banda Neira, Maluku: coral regrown on the Gunung Api lava flow, walls of sea fans and seasonal hammerheads in the Banda Sea.',
      intro: [
        'Banda Neira is one of the volcanic islands of the Banda Islands in Maluku, the historic Spice Islands. It sits remotely in the middle of the Banda Sea, surrounded by deep water and reefs known to divers from many countries.',
        'Across the water from Banda Neira stands Gunung Api, a volcano that erupted violently in May 1988. Its lava ran into the sea and destroyed the old reef. Within a few decades the lava slope was densely covered in coral again, and it is now one of the best-known dives in Banda.',
        'Besides the lava flow, nearby waters have steep walls with gorgonians, soft corals and big sponges. In the wider Banda Sea there is also a chance of meeting schooling hammerheads in season.',
      ],
      highlights: [
        'Gunung Api lava flow: the slope left by the 1988 eruption, now packed with coral, an example of very fast reef recovery.',
        'The bay at the foot of Gunung Api: walls and tunnels covered in gorgonians, soft corals and giant barrel sponges.',
        'Batu Kapal: one of the popular diving and snorkelling spots in Banda.',
        'Pulau Ai: a small island west of Banda Neira surrounded by deep water, described as one of the best places in Banda to meet sharks.',
        'Hammerheads: the peak season for schooling hammerheads in the Banda Sea is usually around September to November. They are usually seen on deep dives, and sightings are never guaranteed.',
      ],
      conditions: [
        'Water temperature is generally around 26 to 29°C, with cooler thermoclines possible at depth. Visibility varies from about 10 to 35 metres and can change within a day.',
        'Many boats cross the Banda Sea around September to November and April to May, when the sea is usually kinder. Currents around Banda Neira are often mild, but some Banda Sea sites have strong currents and deep walls. Always confirm current conditions with local operators.',
      ],
      gettingThere: [
        'The main gateway is Ambon. Pattimura Airport on Ambon Island has domestic flights from cities such as Jakarta, Surabaya and Makassar. Small flights run from Ambon to Banda, but schedules are limited and often cancelled because of weather, so reconfirm before you travel.',
        'Alternatively, boats from Ambon cross the Banda Sea in about 7 hours, but schedules are often unpredictable. Build spare days into your plans.',
      ],
      gearNotes: [
        'With water around 26 to 29°C, a 3 mm wetsuit is usually enough. If you plan deep dives to look for hammerheads, watch for cooler thermoclines and consider a hood or an extra vest.',
        'The lava-flow slope is so densely covered in coral that there is hardly room for a fin tip. Good buoyancy control and fins that are not overly long help you avoid knocking the coral. A comfortable mask and snorkel are useful for snorkelling the shallow reefs.',
        'Bring a surface marker buoy (SMB) and a dive computer, especially for wall dives and open-water dives in the Banda Sea. Use reef-safe sunscreen.',
      ],
      safety: [
        'Banda is very remote and far from major medical facilities. Dive conservative profiles.',
        'Consider dive insurance such as DAN, because evacuation and treatment from a remote area can be very expensive.',
        'Deep dives for hammerheads need experience, good buoyancy control and close attention to no-decompression limits.',
        'When snorkelling, always go with a buddy and watch out for boats around the harbour.',
        'Do not touch coral or wildlife. The lava-flow reef grows densely and is easily damaged.',
      ],
    },
  },
};

export default spot;
