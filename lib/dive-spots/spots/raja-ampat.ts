import type { DiveSpot } from '../types';

const spot: DiveSpot = {
  slug: 'raja-ampat',
  name: 'Raja Ampat',
  province: 'Papua Barat Daya',
  region: 'maluku-papua',
  coordinates: { lat: -0.56, lng: 130.68 },
  activities: ['scuba', 'snorkeling', 'freediving'],
  levels: ['pemula', 'menengah', 'mahir'],
  bestMonths: [10, 11, 12, 1, 2, 3, 4],
  waterTempC: { min: 27, max: 30 },
  visibilityM: { min: 15, max: 30 },
  current: 'bervariasi',
  gear: {
    categories: ['fins', 'masker', 'snorkel', 'wetsuit', 'aksesoris', 'bcd', 'regulator'],
    wetsuitMm: { min: 3, max: 3 },
  },
  image: '/lab/reef.jpg',
  nearby: ['banda-neira', 'lembeh'],
  sources: [
    {
      title: 'Diving Cape Kri: Exploring Raja Ampat’s Most Biodiverse Reef',
      publisher: 'Divernet',
      url: 'https://divernet.com/world-dives/asia/diving-cape-kri-exploring-raja-ampats-most-biodiverse-reef/',
    },
    {
      title: '7 Best Raja Ampat Dive Sites',
      publisher: 'Divernet',
      url: 'https://divernet.com/world-dives/7-best-raja-ampat-dive-sites/',
    },
    {
      title: 'Raja Ampat Q and A',
      publisher: 'Divernet',
      url: 'https://divernet.com/features/raja-ampat-q-and-a/',
    },
    {
      title: 'Raja Ampat From Land',
      publisher: 'Divernet',
      url: 'https://divernet.com/scuba-diving/raja-ampat-from-land/',
    },
  ],
  content: {
    id: {
      summary:
        'Raja Ampat di Papua Barat Daya: pusat keanekaragaman terumbu dunia, dengan manta, hiu karang, dan kawanan ikan di Selat Dampier.',
      intro: [
        'Raja Ampat adalah kepulauan di ujung barat laut Kepala Burung Papua. Ada lebih dari 1.500 pulau kecil, karang, dan gosong di sekitar empat pulau utama: Waigeo, Misool, Salawati, dan Batanta. Kawasan ini berada di Segitiga Terumbu Karang (Coral Triangle), wilayah laut dengan keanekaragaman hayati tertinggi di dunia.',
        'Bagi penyelam, Raja Ampat terkenal karena jumlah spesies ikan dan karangnya yang luar biasa. Di sini ada manta karang dan manta oseanik, hiu karang, kawanan ikan besar, sampai makhluk kecil seperti wobbegong berumbai.',
        'Banyak situs populer berada di Selat Dampier, antara Waigeo dan Batanta. Air kaya nutrisi mengalir melewati selat ini, sehingga terumbunya ramai ikan.',
      ],
      highlights: [
        'Cape Kri (Tanjung Kri): pernah tercatat 374 spesies ikan dalam satu penyelaman sekitar 90 menit. Di sini juga sering terlihat hiu karang, penyu, Napoleon wrasse, dan barakuda.',
        'Manta Sandy: dasar pasir di kedalaman sekitar 16 meter. Penyelam menunggu di belakang barisan batu agar manta tidak terganggu.',
        'Blue Magic: puncak bawah laut di Selat Dampier yang turun sampai sekitar 30 meter, dengan stasiun pembersihan manta oseanik dan arus yang bisa kuat.',
        'Selat Dampier: jalur air kaya nutrisi dengan banyak gunung bawah laut dan terumbu, tempat kawanan tuna, trevally, dan barakuda.',
        'Dermaga desa seperti Arborek: penyelaman santai dengan sweetlips, jack, dan giant trevally di bawah dermaga.',
      ],
      conditions: [
        'Suhu air hangat sepanjang tahun, umumnya 27 sampai 29 derajat Celsius. Sesekali bisa sedikit lebih dingin atau sampai sekitar 30 derajat. Jarak pandang biasanya 15 sampai 30 meter, dengan rata-rata sekitar 20 meter.',
        'Banyak kapal beroperasi sekitar Oktober sampai April, saat laut cenderung lebih tenang. Manta sering terlihat sekitar November sampai Maret saat plankton melimpah. Juni sampai September air bisa lebih jernih, tetapi angin selatan sering membuat laut berombak dan beberapa kapal berhenti beroperasi.',
        'Arus dipengaruhi pasang surut dan fase bulan. Ada situs yang tenang, ada juga yang arusnya kuat. Pemandu seharusnya selalu mengecek arus sebelum turun. Kondisi bisa berubah, jadi pastikan ke operator lokal.',
      ],
      gettingThere: [
        'Gerbang utamanya adalah Kota Sorong. Bandara Domine Eduard Osok di Sorong biasanya dicapai lewat penerbangan domestik dari Jakarta atau kota besar lain.',
        'Dari Sorong, kapal feri ke Waisai di Pulau Waigeo memakan waktu sekitar 2 jam, sementara perahu cepat sekitar 1,5 jam tergantung kondisi laut. Waisai adalah ibu kota kabupaten dan titik masuk utama. Ada biaya dan izin masuk kawasan konservasi Raja Ampat, jadi cek ketentuan terbaru sebelum berangkat.',
      ],
      gearNotes: [
        'Air hangat membuat wetsuit 3 mm cukup untuk kebanyakan penyelam. Wetsuit tetap berguna sebagai pelindung dari goresan, sengatan kecil, dan sinar matahari, terutama saat snorkeling atau freediving di karang dangkal.',
        'Fins yang efisien membantu di situs berarus seperti Cape Kri, Blue Magic, dan Selat Dampier. Masker dengan pandangan luas cocok untuk melihat kawanan ikan dan manta, sementara snorkel praktis untuk menjelajah terumbu dangkal di antara penyelaman.',
        'Di beberapa titik, seperti bagian Cape Kri tempat arus terbelah, pemandu memakai reef hook. Gunakan hanya atas arahan pemandu. Surface marker buoy (SMB) penting karena perahu harus bisa menemukan Anda setelah drift dive. Komputer selam membantu saat melakukan beberapa penyelaman sehari.',
        'Gunakan sunscreen yang ramah terumbu dan baju lengan panjang. Raja Ampat adalah kawasan konservasi, dan banyak terumbunya sangat dangkal.',
      ],
      safety: [
        'Arus bisa kuat di situs seperti Cape Kri dan Blue Magic. Selalu menyelam dengan pemandu dan pada waktu pasang surut yang tepat.',
        'Raja Ampat jauh dari fasilitas medis. Chamber hiperbarik terdekat yang sering disebut berada di Manado, jadi menyelamlah dengan profil konservatif.',
        'Pertimbangkan asuransi selam seperti DAN yang menanggung evakuasi.',
        'Untuk freediving dan snorkeling, selalu ada buddy yang mengawasi dari permukaan.',
        'Di Manta Sandy dan stasiun manta lain, tetap di belakang batas yang ditentukan, jangan mendekati, mengejar, atau menyentuh manta.',
        'Ikuti aturan kawasan konservasi. Jangan menyentuh karang atau mengambil apa pun dari laut.',
      ],
    },
    en: {
      summary:
        'Raja Ampat in Southwest Papua: a global hotspot of reef biodiversity, with mantas, reef sharks and fish schools in the Dampier Strait.',
      intro: [
        'Raja Ampat is an archipelago off the north-western tip of Papua’s Bird’s Head Peninsula. It has more than 1,500 small islands, reefs and cays around four main islands: Waigeo, Misool, Salawati and Batanta. It lies in the Coral Triangle, the most biodiverse marine region in the world.',
        'Divers know Raja Ampat for its extraordinary number of fish and coral species. You can see both reef and oceanic mantas, reef sharks, big fish schools and small critters such as tasselled wobbegongs.',
        'Many popular sites are in the Dampier Strait, between Waigeo and Batanta. Nutrient-rich water flows through the strait, so the reefs are full of fish.',
      ],
      highlights: [
        'Cape Kri (Tanjung Kri): 374 fish species were once recorded on a single dive of about 90 minutes. Reef sharks, turtles, Napoleon wrasse and barracuda are also common here.',
        'Manta Sandy: a sandy patch at about 16 metres. Divers wait behind a line of stones so the mantas are not disturbed.',
        'Blue Magic: a pinnacle in the Dampier Strait dropping to about 30 metres, with oceanic manta cleaning stations and currents that can be strong.',
        'Dampier Strait: a nutrient-rich channel with many seamounts and reefs, home to schools of tuna, trevally and barracuda.',
        'Village jetties such as Arborek: relaxed dives with sweetlips, jacks and giant trevally under the pier.',
      ],
      conditions: [
        'The water is warm year-round, usually 27 to 29°C, occasionally a little cooler or up to about 30°C. Visibility is typically 15 to 30 metres, averaging about 20 metres.',
        'Many boats operate from around October to April, when seas tend to be calmer. Mantas are often seen from around November to March, when plankton is abundant. June to September can bring clearer water, but the south wind often makes seas rough and some boats stop operating.',
        'Currents depend on the tides and the moon. Some sites are calm while others have strong flow, and guides should always check the current before a dive. Conditions vary, so confirm with local operators.',
      ],
      gettingThere: [
        'The main gateway is the city of Sorong. Domine Eduard Osok Airport in Sorong is usually reached on a domestic flight from Jakarta or another major city.',
        'From Sorong, the ferry to Waisai on Waigeo Island takes about 2 hours, and a speedboat about 1.5 hours depending on sea conditions. Waisai is the regency capital and the main entry point. There is a fee and permit for entering the Raja Ampat conservation area, so check the latest rules before you travel.',
      ],
      gearNotes: [
        'Warm water means a 3 mm wetsuit is enough for most divers. A suit is still useful as protection from scrapes, small stings and the sun, especially when snorkelling or freediving over shallow reefs.',
        'Efficient fins help at current-swept sites such as Cape Kri, Blue Magic and the Dampier Strait. A mask with a wide field of view suits fish schools and mantas, and a snorkel is handy for exploring shallow reefs between dives.',
        'At some points, such as the part of Cape Kri where the current splits, guides use a reef hook. Use one only when your guide says so. A surface marker buoy (SMB) matters because the boat needs to find you after a drift dive, and a dive computer helps when you make several dives a day.',
        'Use reef-safe sunscreen and a long-sleeved top. Raja Ampat is a conservation area and many of its reefs are very shallow.',
      ],
      safety: [
        'Currents can be strong at sites such as Cape Kri and Blue Magic. Always dive with a guide and at the right point in the tide.',
        'Raja Ampat is far from medical facilities. The nearest hyperbaric chamber often cited is in Manado, so dive conservative profiles.',
        'Consider dive insurance such as DAN that covers evacuation.',
        'When freediving or snorkelling, always have a buddy watching from the surface.',
        'At Manta Sandy and other manta stations, stay behind the marked line and do not approach, chase or touch the mantas.',
        'Follow the conservation-area rules. Do not touch coral or take anything from the sea.',
      ],
    },
  },
};

export default spot;
