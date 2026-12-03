import type { DiveSpot } from '../types';

const spot: DiveSpot = {
  slug: 'bunaken',
  name: 'Bunaken',
  province: 'Sulawesi Utara',
  region: 'sulawesi',
  coordinates: { lat: 1.62, lng: 124.76 },
  activities: ['scuba', 'snorkeling', 'freediving'],
  levels: ['pemula', 'menengah', 'mahir'],
  bestMonths: [5, 6, 7, 8, 9, 10],
  waterTempC: { min: 27, max: 30 },
  visibilityM: { min: 10, max: 30 },
  current: 'bervariasi',
  gear: {
    categories: ['fins', 'masker', 'snorkel', 'wetsuit', 'aksesoris', 'bcd', 'regulator'],
    wetsuitMm: { min: 1, max: 3 },
  },
  image: '/lab/clownfish.jpg',
  nearby: ['lembeh', 'wakatobi'],
  sources: [
    {
      title: 'Diving in North Sulawesi: Exploring Bunaken Marine Park (Part I)',
      publisher: 'Divernet / Scuba Diver Magazine',
      url: 'https://divernet.com/scuba-diving/diving-in-north-sulawesi-murex-manado/',
    },
    {
      title: 'Diving Bunaken National Park',
      publisher: 'Wonderful Indonesia (Kementerian Pariwisata)',
      url: 'https://www.indonesia.travel/sg-en/destination/sulawesi/north-sulawesi/diving-bunaken-national-park',
    },
    {
      title: 'Bunaken Diving Guide',
      publisher: 'LiveAboard.com',
      url: 'https://www.liveaboard.com/diving/indonesia/bunaken',
    },
  ],
  content: {
    id: {
      summary:
        'Taman Nasional Bunaken di dekat Manado terkenal dengan dinding karang yang curam, air hangat, dan penyu hijau yang sering terlihat saat menyelam.',
      intro: [
        'Taman Nasional Bunaken berada di lepas pantai Manado, Sulawesi Utara, dan ditetapkan sebagai taman nasional pada 1991. Kawasannya mencakup Pulau Bunaken, Manado Tua, Siladen, Mantehage, dan Nain, dengan terumbu karang, padang lamun, dan hutan bakau. Letaknya di jantung Segitiga Karang dunia.',
        'Bunaken paling dikenal karena dinding karangnya. Banyak titik selam berupa tebing karang yang turun tajam tidak jauh dari pantai, sehingga penyelam bisa melayang di sepanjang dinding yang dipenuhi spons, karang keras, dan karang lunak. Di bagian atas dinding, perairan yang dangkal juga menarik untuk snorkeling.',
        'Karena perjalanan perahu dari Manado relatif singkat, Bunaken cocok untuk pemula yang ingin mencoba menyelam di laut tropis, sekaligus tetap menarik bagi penyelam berpengalaman yang mengincar arus dan dinding yang dalam.',
      ],
      highlights: [
        'Dinding Lekuan, yang sering disebut sebagai titik paling terkenal di taman nasional ini, dengan dinding karang dan banyak penyu.',
        'Penyu hijau adalah penghuni paling terkenal di Bunaken, dan penyu sisik juga cukup sering terlihat.',
        'Sekitar 390 jenis karang tercatat di kawasan ini, menurut situs pariwisata resmi Indonesia.',
        'Titik selam lain yang sering disebut antara lain Sachiko\'s Point, Ron\'s Point, Siladen Jetty, dan Barracuda Point di Pulau Mantehage.',
        'Pangalisang dikenal dengan taman karang keras, spons tong raksasa, dan kawanan ikan anthias.',
      ],
      conditions: [
        'Suhu air biasanya sekitar 27 sampai 30 derajat Celsius sepanjang tahun. Jarak pandang umumnya baik dan sering melebihi 20 meter, tetapi bisa turun setelah hujan atau saat ombak besar. Musim kemarau, kira-kira Mei sampai Oktober, biasanya dianggap waktu terbaik, walau menyelam di Bunaken bisa dilakukan sepanjang tahun.',
        'Sebagian besar titik selam berarus ringan, tetapi beberapa titik bisa berarus kuat dan arahnya bisa berubah tanpa tanda. Kondisi ini sangat bergantung pada pasang surut dan cuaca, jadi selalu tanyakan kondisi terbaru kepada operator lokal sebelum turun ke air.',
      ],
      gettingThere: [
        'Pintu masuk utama adalah Bandara Internasional Sam Ratulangi di Manado. Dari pelabuhan Manado, Pulau Bunaken bisa dicapai dengan perahu dalam waktu sekitar 30 sampai 60 menit, tergantung jenis perahu dan cuaca.',
        'Penginapan tersedia di Manado maupun di pulau-pulau dalam taman nasional. Setiap penyelam di kawasan ini perlu membayar tiket masuk taman nasional, jadi tanyakan prosedur terbarunya kepada operator lokal atau pengelola taman.',
      ],
      gearNotes: [
        'Air yang hangat membuat wetsuit tipis 1 sampai 3 mm sudah cukup bagi kebanyakan orang. Wetsuit tetap berguna untuk melindungi kulit dari goresan karang dan sengatan kecil saat menyelam beberapa kali sehari.',
        'Masker yang pas dan fin yang nyaman penting untuk menyusuri dinding panjang. Untuk snorkeling dan freediving di atas dinding, snorkel yang nyaman dan fin yang efisien membantu menghemat tenaga.',
        'Karena beberapa titik bisa berarus kuat dan berubah arah, bawa surface marker buoy (SMB) agar mudah terlihat oleh perahu saat naik ke permukaan. Dive computer membantu memantau kedalaman, karena dinding bisa turun jauh melewati batas penyelaman rekreasi.',
      ],
      safety: [
        'Jaga daya apung dengan baik di dinding karang, karena dasar bisa sangat dalam dan mudah turun tanpa disadari.',
        'Jangan menyentuh atau mengejar penyu; kawasan ini menerapkan aturan tidak boleh menyentuh satwa.',
        'Ikuti arahan pemandu soal arus, dan selalu bawa SMB untuk keadaan darurat di permukaan.',
        'Untuk freediving, selalu gunakan sistem buddy dan jangan menyelam sendirian.',
        'Pertimbangkan asuransi selam seperti dari DAN, dan cari tahu lokasi fasilitas hiperbarik terdekat sebelum berangkat.',
      ],
    },
    en: {
      summary:
        'Bunaken National Park off Manado is known for steep coral walls, warm water and green turtles that divers meet on many dives.',
      intro: [
        'Bunaken National Park lies off the coast of Manado in North Sulawesi and was declared a national park in 1991. It covers Bunaken, Manado Tua, Siladen, Mantehage and Nain islands, with coral reefs, seagrass beds and mangroves, and sits in the heart of the Coral Triangle.',
        'Bunaken is best known for its walls. Many sites are reef walls that drop away steeply close to shore, so divers can drift along faces covered in sponges, hard corals and soft corals. The shallow reef tops above the walls are also good for snorkelling.',
        'Because the boat ride from Manado is fairly short, Bunaken works well for beginners trying tropical diving for the first time, while still offering currents and deep walls for experienced divers.',
      ],
      highlights: [
        'Lekuan wall, often described as the most famous site in the park, with coral walls and plenty of turtles.',
        'Green turtles are the park\'s best-known residents, and hawksbill turtles are also seen often.',
        'Around 390 coral species are recorded in the area, according to the official Indonesian tourism site.',
        'Other frequently named sites include Sachiko\'s Point, Ron\'s Point, Siladen Jetty and Barracuda Point on Mantehage Island.',
        'Pangalisang is known for hard coral gardens, giant barrel sponges and clouds of anthias.',
      ],
      conditions: [
        'Water temperature is typically around 27 to 30 degrees Celsius all year. Visibility is usually good and often exceeds 20 metres, but can drop after rain or in rough weather. The dry season, roughly May to October, is usually considered the best time, although diving is possible year-round.',
        'Most sites have mild currents, but a few can run strong and change direction without warning. Conditions depend heavily on tides and weather, so always check current conditions with local operators before getting in the water.',
      ],
      gettingThere: [
        'The main gateway is Sam Ratulangi International Airport in Manado. From Manado harbour, Bunaken Island is roughly 30 to 60 minutes by boat, depending on the boat and the weather.',
        'Accommodation is available both in Manado and on the islands inside the park. All divers in the park need to pay the marine park entrance fee, so ask local operators or the park office about the current procedure.',
      ],
      gearNotes: [
        'The warm water means a thin 1 to 3 mm wetsuit is enough for most people. A wetsuit is still worth wearing to protect your skin from coral scrapes and small stings when you dive several times a day.',
        'A well-fitting mask and comfortable fins matter on long wall dives. For snorkelling and freediving above the walls, a comfortable snorkel and efficient fins help you save energy.',
        'Because some sites can have strong, shifting currents, carry a surface marker buoy (SMB) so boats can see you when you surface. A dive computer helps you watch your depth, since the walls drop well beyond recreational limits.',
      ],
      safety: [
        'Keep good buoyancy control on the walls, because the bottom can be very deep and it is easy to sink without noticing.',
        'Do not touch or chase turtles; the park has a no-touch policy for marine life.',
        'Follow your guide on currents and always carry an SMB for surface emergencies.',
        'When freediving, always use the buddy system and never dive alone.',
        'Consider dive insurance such as DAN, and find out where the nearest hyperbaric facility is before you travel.',
      ],
    },
  },
};

export default spot;
