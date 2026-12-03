import type { DiveSpot } from '../types';

const spot: DiveSpot = {
  slug: 'wakatobi',
  name: 'Wakatobi',
  province: 'Sulawesi Tenggara',
  region: 'sulawesi',
  coordinates: { lat: -5.48, lng: 123.75 },
  activities: ['scuba', 'snorkeling', 'freediving'],
  levels: ['pemula', 'menengah', 'mahir'],
  bestMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  waterTempC: { min: 26, max: 30 },
  visibilityM: { min: 20, max: 30 },
  current: 'bervariasi',
  gear: {
    categories: ['fins', 'masker', 'snorkel', 'wetsuit', 'aksesoris', 'bcd', 'regulator'],
    wetsuitMm: { min: 3, max: 3 },
  },
  image: '/scuba-banner.webp',
  nearby: ['bunaken', 'alor'],
  sources: [
    {
      title: 'Wakatobi National Park',
      publisher: 'ASEAN Centre for Biodiversity (ASEAN Heritage Parks)',
      url: 'https://www.aseanbiodiversity.org/heritage_park/wakatobi-national-park/',
    },
    {
      title: '7 Hal tentang Wakatobi yang Wajib Kamu Tahu',
      publisher: 'Indonesia Travel (Kementerian Pariwisata RI)',
      url: 'https://www.indonesia.travel/sg/zh-cn/travel-ideas/marine/7-hal-tentang-wakatobi-yang-wajib-kamu-tahu',
    },
    {
      title: 'Diving Wakatobi (Kepulauan Tukangbesi)',
      publisher: 'Indonesia Travel (Kementerian Pariwisata RI)',
      url: 'https://www.indonesia.travel/us/en/destination/sulawesi/southeast-sulawesi/diving-wakatobi/',
    },
    {
      title: 'The Wakatobi Experience: Diving Pristine Reefs in Indonesia’s Banda Sea',
      publisher: 'Divernet',
      url: 'https://divernet.com/world-dives/asia/the-wakatobi-experience-diving-pristine-reefs-in-indonesias-banda-sea/',
    },
  ],
  content: {
    id: {
      summary:
        'Wakatobi di Sulawesi Tenggara: taman nasional laut dan cagar biosfer UNESCO dengan dinding karang, air jernih, dan kehidupan makro.',
      intro: [
        'Wakatobi adalah gugusan pulau di Sulawesi Tenggara. Namanya berasal dari empat pulau utamanya: Wangi-Wangi, Kaledupa, Tomia, dan Binongko. Seluruh kawasan ini menjadi Taman Nasional Wakatobi sejak 2002, dengan luas sekitar 1,39 juta hektare.',
        'Pada 2012, UNESCO menetapkan Wakatobi sebagai Cagar Biosfer Dunia, dan pada 2017 kawasan ini juga menjadi ASEAN Heritage Park. Wakatobi berada di Segitiga Terumbu Karang (Coral Triangle). Atol Kaledupa disebut sebagai atol tunggal terpanjang di kawasan Asia Pasifik.',
        'Terumbu di Wakatobi sering naik sampai dekat permukaan lalu turun sebagai dinding karang. Bentuk ini cocok untuk penyelaman bertingkat yang panjang, sekaligus untuk snorkeling di bagian yang dangkal.',
      ],
      highlights: [
        'Pulau Tomia: punya puluhan titik selam populer, termasuk Roma, puncak karang yang naik hingga dekat permukaan.',
        'Pulau Hoga di dekat Kaledupa: dikenal sebagai pusat penelitian laut internasional, dengan air jernih dan terumbu yang cocok untuk snorkeling.',
        'Fam 38: lereng dan dinding curam dari sekitar 3 sampai 60 meter.',
        'Ali Reef dan Channel: situs berarus dengan kawanan unicornfish. Lebih cocok untuk penyelam berpengalaman.',
        'Kehidupan makro seperti nudibranch, leaf scorpionfish, dan sotong, serta penyu, hiu karang, dan pari elang di beberapa situs.',
        'Wangi-Wangi: terumbu warna-warni, dan lumba-lumba kadang terlihat.',
      ],
      conditions: [
        'Wakatobi dikenal bisa diselami sepanjang tahun. Suhu air umumnya 26 sampai 30 derajat Celsius, dan jarak pandang sering mencapai 30 meter atau lebih.',
        'Banyak situs berarus ringan dan cocok untuk semua tingkat. Namun beberapa situs, seperti Ali Reef, bisa berarus kuat. Cuaca dan kondisi laut tetap bisa berubah, jadi selalu pastikan ke operator lokal sebelum menyelam.',
      ],
      gettingThere: [
        'Bandara Matahora di Pulau Wangi-Wangi melayani penerbangan dengan jadwal terbatas, biasanya lewat Makassar atau Kendari. Pesan jauh-jauh hari karena penerbangannya tidak setiap hari.',
        'Alternatifnya, ada kapal dari Baubau atau Kendari ke Pelabuhan Wanci di Wangi-Wangi. Perjalanan laut ini memakan waktu sekitar semalam. Dari Wangi-Wangi, pulau lain seperti Kaledupa, Hoga, dan Tomia dicapai dengan perahu. Tanyakan jadwal terbaru ke operator lokal.',
      ],
      gearNotes: [
        'Dengan air sekitar 26 sampai 30 derajat, wetsuit 3 mm biasanya cukup untuk penyelaman panjang. Bagi yang mudah kedinginan, rompi tambahan atau hood tipis bisa membantu pada penyelaman ketiga atau keempat dalam sehari.',
        'Terumbu yang dangkal di bagian atas dinding membuat masker dan snorkel yang nyaman sangat berguna untuk snorkeling atau freediving santai. Fins yang efisien membantu di situs berarus seperti Ali Reef.',
        'Untuk fotografi makro, kontrol daya apung yang baik dan senter kecil membantu melihat warna asli. Komputer selam berguna untuk penyelaman bertingkat yang panjang.',
        'Bawa surface marker buoy (SMB) untuk drift dive, dan gunakan sunscreen yang ramah terumbu karena Wakatobi adalah taman nasional laut.',
      ],
      safety: [
        'Arus bisa berubah di situs seperti Ali Reef dan Channel. Ikuti briefing pemandu dan pilih situs sesuai kemampuan.',
        'Untuk freediving dan snorkeling, selalu ada buddy yang mengawasi dari permukaan, dan jangan menyelam sendirian.',
        'Wakatobi cukup terpencil dan jauh dari fasilitas medis besar. Menyelamlah dengan profil konservatif dan pertimbangkan asuransi selam seperti DAN.',
        'Wakatobi adalah taman nasional. Jangan menyentuh karang, mengambil biota, atau memberi makan ikan.',
      ],
    },
    en: {
      summary:
        'Wakatobi, Southeast Sulawesi: a marine national park and UNESCO biosphere reserve with reef walls, clear water and macro life.',
      intro: [
        'Wakatobi is an island group in Southeast Sulawesi. Its name comes from its four main islands: Wangi-Wangi, Kaledupa, Tomia and Binongko. The whole area has been Wakatobi National Park since 2002, covering about 1.39 million hectares.',
        'In 2012 UNESCO designated Wakatobi a World Biosphere Reserve, and in 2017 it also became an ASEAN Heritage Park. Wakatobi lies in the Coral Triangle, and Kaledupa Atoll is described as the longest single atoll in the Asia Pacific region.',
        'Wakatobi’s reefs often rise close to the surface and then drop away as walls. That shape suits long multi-level dives as well as snorkelling over the shallow tops.',
      ],
      highlights: [
        'Tomia Island: dozens of popular dive sites, including Roma, a pinnacle that rises close to the surface.',
        'Hoga Island near Kaledupa: known as an international marine research hub, with clear water and reefs suited to snorkelling.',
        'Fam 38: slopes and steep walls from about 3 to 60 metres.',
        'Ali Reef and Channel: current-swept sites with schools of unicornfish, better suited to experienced divers.',
        'Macro life such as nudibranchs, leaf scorpionfish and cuttlefish, plus turtles, reef sharks and eagle rays at some sites.',
        'Wangi-Wangi: colourful reefs, and dolphins are sometimes seen.',
      ],
      conditions: [
        'Wakatobi is known for year-round diving. Water temperature is generally 26 to 30°C, and visibility often reaches 30 metres or more.',
        'Many sites have mild currents and suit all levels, but some, such as Ali Reef, can have strong currents. Weather and sea conditions can still change, so always confirm with local operators before diving.',
      ],
      gettingThere: [
        'Matahora Airport on Wangi-Wangi Island has flights on a limited schedule, usually via Makassar or Kendari. Book well ahead, as flights do not run every day.',
        'Alternatively, boats run from Baubau or Kendari to Wanci Port on Wangi-Wangi, an overnight journey. From Wangi-Wangi, other islands such as Kaledupa, Hoga and Tomia are reached by boat. Check current schedules with local operators.',
      ],
      gearNotes: [
        'With water around 26 to 30°C, a 3 mm wetsuit is usually enough for long dives. If you get cold easily, an extra vest or a thin hood helps on your third or fourth dive of the day.',
        'Shallow reef tops above the walls make a comfortable mask and snorkel very useful for snorkelling or relaxed freediving. Efficient fins help at current-swept sites such as Ali Reef.',
        'For macro photography, good buoyancy control and a small torch help you see true colours. A dive computer is useful for long multi-level dives.',
        'Bring a surface marker buoy (SMB) for drift dives, and use reef-safe sunscreen, since Wakatobi is a marine national park.',
      ],
      safety: [
        'Currents can change at sites such as Ali Reef and Channel. Follow your guide’s briefing and choose sites that match your experience.',
        'When freediving or snorkelling, always have a buddy watching from the surface, and never dive alone.',
        'Wakatobi is fairly remote and far from major medical facilities. Dive conservative profiles and consider dive insurance such as DAN.',
        'Wakatobi is a national park. Do not touch coral, collect marine life or feed fish.',
      ],
    },
  },
};

export default spot;
