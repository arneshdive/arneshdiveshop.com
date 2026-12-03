import type { DiveSpot } from '../types';

const spot: DiveSpot = {
  slug: 'lembeh',
  name: 'Selat Lembeh',
  province: 'Sulawesi Utara',
  region: 'sulawesi',
  coordinates: { lat: 1.45, lng: 125.22 },
  activities: ['scuba'],
  levels: ['menengah', 'mahir'],
  bestMonths: [4, 5, 6, 7, 8, 9, 10, 11],
  waterTempC: { min: 24, max: 29 },
  visibilityM: { min: 5, max: 20 },
  current: 'ringan',
  gear: {
    categories: ['fins', 'masker', 'wetsuit', 'aksesoris', 'bcd', 'regulator'],
    wetsuitMm: { min: 3, max: 5 },
  },
  image: '/lab/underwater-light.jpg',
  nearby: ['bunaken', 'raja-ampat'],
  sources: [
    {
      title: 'A Well-Rounded Strait',
      publisher: 'DAN Alert Diver',
      url: 'https://dan.org/alert-diver/article/a-well-rounded-strait/',
    },
    {
      title: 'Lembeh Strait Diving Guide',
      publisher: 'LiveAboard.com',
      url: 'https://www.liveaboard.com/diving/indonesia/lembeh-strait',
    },
  ],
  content: {
    id: {
      summary:
        'Selat Lembeh di Bitung dijuluki ibu kota muck diving dunia: dasar pasir vulkanik gelap penuh gurita mimik, frogfish, dan hewan kecil langka.',
      intro: [
        'Selat Lembeh adalah selat sempit antara daratan Sulawesi dan Pulau Lembeh, di wilayah Kota Bitung, Sulawesi Utara. Tempat ini sering dijuluki ibu kota muck diving dunia, yaitu menyelam di dasar berpasir atau berlumpur untuk mencari hewan-hewan kecil yang unik.',
        'Sekilas, dasar pasir hitam vulkanik di Lembeh tampak kosong. Namun di sanalah hidup gurita, sotong, udang, dan ikan-ikan aneh yang jarang terlihat di tempat lain. Karena itu, Lembeh sangat populer di kalangan fotografer bawah air dan penyelam yang senang mengamati detail.',
        'Selain titik muck diving, ada juga titik dengan karang dan dinding, serta bangkai kapal yang bisa diselami. Sebagian besar titik selam relatif terlindung, dan banyak di antaranya berupa lereng pasir yang landai.',
      ],
      highlights: [
        'Cephalopoda menjadi daya tarik utama: gurita mimik, wonderpus, gurita kelapa, gurita cincin biru, dan sotong flamboyan.',
        'Beberapa jenis frogfish, termasuk hairy frogfish yang sering dicari di titik Hairball, walau penampakannya tidak selalu pasti.',
        'Hewan kecil lain seperti kuda laut pigmi, mandarinfish, ghost pipefish, udang harlequin, dan nudibranch.',
        'Titik pasir hitam yang sering disebut antara lain Hairball, TK, dan Air Prang, sementara Rojos dan Makawide berupa pasir putih atau pecahan karang.',
        'Bangkai kapal seperti Mawali dan Kapal Indah, serta titik pemandangan luas seperti Dante\'s Wall.',
      ],
      conditions: [
        'Suhu air biasanya sekitar 24 sampai 26 derajat Celsius pada musim kemarau (kira-kira Juni sampai September) dan 26 sampai 29 derajat pada musim hujan (kira-kira November sampai April). Jarak pandang di titik muck umumnya sekitar 5 sampai 20 meter dan bisa turun setelah hujan deras.',
        'Menyelam di Lembeh bisa dilakukan sepanjang tahun. Sebagian besar titik terlindung dengan arus ringan, tetapi arus bisa kuat di titik tertentu, misalnya di bangkai kapal atau dekat tali tambat. Cuaca musim hujan kadang membuat titik di bagian utara sulit dijangkau. Kondisi selalu berubah, jadi tanyakan kepada operator lokal sebelum berangkat.',
      ],
      gettingThere: [
        'Bandara terdekat adalah Bandara Internasional Sam Ratulangi di Manado. Dari Manado ke Bitung perjalanan darat sekitar 1,5 sampai 2 jam. Dari Bitung, titik selam dijangkau dengan perahu.',
        'Banyak penyelam menggabungkan Lembeh dengan Bunaken karena keduanya sama-sama berangkat dari Manado. Fasilitas ruang hiperbarik ada di Manado, sekitar dua jam perjalanan darat dari selat ini.',
      ],
      gearNotes: [
        'Air di Lembeh bisa terasa lebih sejuk pada pertengahan tahun, apalagi saat menyelam lama dan pelan sambil mengamati hewan kecil. Wetsuit 3 sampai 5 mm membantu menjaga tubuh tetap hangat di beberapa penyelaman sehari.',
        'Senter selam (dive light) sangat berguna, bahkan di siang hari, untuk melihat warna dan detail hewan kecil di pasir gelap. Untuk penyelaman malam, bawa senter utama dan senter cadangan.',
        'Pasir halus di Lembeh mudah masuk ke peralatan dan bisa merusak O-ring regulator dan housing kamera, jadi bilas peralatan dengan air tawar setelah menyelam. Fin yang memungkinkan tendangan pelan dan terkontrol membantu agar pasir tidak teraduk dan merusak jarak pandang penyelam lain.',
        'Masker dengan pandangan yang jelas memudahkan melihat hewan yang tersamar. Dive computer membantu memantau waktu dan kedalaman di lereng pasir yang landai.',
      ],
      safety: [
        'Jangan menyentuh, memindahkan, atau mengganggu hewan; gurita cincin biru, misalnya, berbisa dan berbahaya.',
        'Jaga posisi tubuh dan daya apung agar tidak mengaduk pasir atau menyentuh dasar.',
        'Waspadai arus yang bisa kuat di bangkai kapal dan dekat tali tambat; ikuti arahan pemandu.',
        'Selat ini ramai lalu lintas perahu, jadi naik ke permukaan dengan hati-hati dan gunakan SMB.',
        'Pertimbangkan asuransi selam seperti dari DAN, dan catat lokasi ruang hiperbarik di Manado.',
      ],
    },
    en: {
      summary:
        'The Lembeh Strait in Bitung is called the muck-diving capital of the world: dark volcanic sand full of mimic octopus, frogfish and rare critters.',
      intro: [
        'The Lembeh Strait is a narrow channel between mainland Sulawesi and Lembeh Island, in the city of Bitung, North Sulawesi. It is often called the muck-diving capital of the world, muck diving meaning diving over sand or silt to look for small, unusual animals.',
        'At first glance the black volcanic sand looks empty. But it is home to octopuses, cuttlefish, shrimps and strange fish that are rarely seen elsewhere. That makes Lembeh very popular with underwater photographers and divers who enjoy looking closely.',
        'Besides the muck sites there are reefs, walls and wrecks to dive. Most sites are fairly sheltered, and many are gently sloping sandy bottoms.',
      ],
      highlights: [
        'Cephalopods are a major draw: mimic octopus, wonderpus, coconut octopus, blue-ringed octopus and flamboyant cuttlefish.',
        'Several frogfish species, including the hairy frogfish often looked for at Hairball, although sightings are never guaranteed.',
        'Other small animals such as pygmy seahorses, mandarinfish, ghost pipefish, harlequin shrimp and nudibranchs.',
        'Well-known black-sand sites include Hairball, TK and Air Prang, while Rojos and Makawide are white sand or rubble.',
        'Wrecks such as the Mawali and Kapal Indah, plus wide-angle sites like Dante\'s Wall.',
      ],
      conditions: [
        'Water is typically around 24 to 26 degrees Celsius in the dry season (roughly June to September) and 26 to 29 degrees in the rainy season (roughly November to April). Visibility at muck sites is usually around 5 to 20 metres and can drop after heavy rain.',
        'Diving is possible year-round. Most sites are sheltered with mild currents, but currents can be strong at some sites, for example on wrecks or near mooring lines. Rainy-season weather sometimes makes northern sites hard to reach. Conditions always change, so check with local operators before you go.',
      ],
      gettingThere: [
        'The nearest airport is Sam Ratulangi International Airport in Manado. From Manado to Bitung is roughly 1.5 to 2 hours by road. From Bitung, dive sites are reached by boat.',
        'Many divers combine Lembeh with Bunaken, since both are reached via Manado. There is a hyperbaric chamber in Manado, about two hours by road from the strait.',
      ],
      gearNotes: [
        'Lembeh can feel cooler in the middle of the year, especially on long, slow dives spent watching small animals. A 3 to 5 mm wetsuit helps you stay warm over several dives a day.',
        'A dive light is very useful, even by day, to bring out the colours and details of small animals on dark sand. For night dives, bring a primary light and a backup.',
        'The fine sand gets into equipment and can damage regulator and camera-housing O-rings, so rinse your gear in fresh water after diving. Fins that allow slow, controlled kicks help you avoid stirring up sand and ruining visibility for other divers.',
        'A mask with a clear field of view makes camouflaged animals easier to spot. A dive computer helps you track time and depth on gently sloping sand.',
      ],
      safety: [
        'Do not touch, move or disturb animals; the blue-ringed octopus, for example, is venomous and dangerous.',
        'Keep your body position and buoyancy under control so you do not stir up sand or touch the bottom.',
        'Watch for strong currents on wrecks and near mooring lines, and follow your guide.',
        'The strait has plenty of boat traffic, so ascend carefully and use an SMB.',
        'Consider dive insurance such as DAN, and note where the hyperbaric chamber in Manado is.',
      ],
    },
  },
};

export default spot;
