import type { DiveSpot } from '../types';

const spot: DiveSpot = {
  slug: 'alor',
  name: 'Alor',
  province: 'Nusa Tenggara Timur',
  region: 'nusa-tenggara',
  coordinates: { lat: -8.25, lng: 124.4 },
  activities: ['scuba'],
  levels: ['menengah', 'mahir'],
  bestMonths: [4, 5, 6, 7, 8, 9, 10, 11],
  waterTempC: { min: 24, max: 30 },
  visibilityM: { min: 12, max: 30 },
  current: 'kuat',
  gear: {
    categories: ['fins', 'masker', 'wetsuit', 'aksesoris', 'bcd', 'regulator'],
    wetsuitMm: { min: 3, max: 5 },
  },
  image: '/hero-diver.webp',
  nearby: ['komodo', 'wakatobi'],
  sources: [
    {
      title: 'Scuba Diving Alor, Indonesia: One of the Coral Triangle’s Last Untouched Paradises',
      publisher: 'Divernet',
      url: 'https://divernet.com/world-dives/asia/scuba-diving-alor-indonesia/',
    },
    {
      title: 'Alor fish soup – it’s quite a recipe',
      publisher: 'Divernet',
      url: 'https://divernet.com/world-dives/alor-fish-soup-its-quite-a-recipe/',
    },
    {
      title: 'Divers Against the Current in Alor Waters',
      publisher: 'WWF Indonesia',
      url: 'https://wwf.id/en/blog/divers-against-current-alor-waters',
    },
    {
      title: 'Alor Island Dive Sites',
      publisher: 'Dive The World',
      url: 'https://dive-the-world.com/diving-sites-indonesia-alor.php',
    },
  ],
  content: {
    id: {
      summary:
        'Alor di NTT: dinding karang, arus kuat di Selat Pantar, dan muck diving di Teluk Kalabahi. Air bisa mendadak dingin.',
      intro: [
        'Alor adalah pulau terbesar di kepulauannya, di ujung timur Nusa Tenggara Timur. Daerah ini lebih sepi dibanding tujuan selam besar lain, tetapi dikenal di kalangan penyelam karena terumbunya yang sehat dan arusnya yang kuat.',
        'Penyelaman di Alor biasanya dibagi dua. Selat Pantar, yang memisahkan Alor dan Pantar, terkenal dengan dinding karang, gunung bawah laut, dan ikan besar. Teluk Kalabahi yang lebih terlindung terkenal untuk muck diving dan fotografi makro.',
        'Arus kuat membawa banyak makanan dan membuat terumbu di sini sangat hidup. Arus yang sama juga membuat Alor lebih cocok untuk penyelam yang sudah percaya diri di air dan terbiasa drift dive.',
      ],
      highlights: [
        "Kal's Dream: gunung bawah laut antara Pulau Kepa dan Pura, terkenal dengan kawanan anthias dan fusilier, serta peluang melihat hiu karang, barakuda, dan ikan pelagis. Arusnya kuat dan waktu menyelam harus tepat.",
        'The Boardroom: dinding curam dari sekitar 15 sampai 40 meter di Selat Pantar, dengan dogtooth tuna dan Napoleon wrasse di arus. Cocok untuk penyelam yang terbiasa dengan arus sedang sampai kuat.',
        'Selat Pantar: jalur arus pasang surut yang kuat, dengan dinding, lereng, dan terumbu penuh ikan.',
        'Teluk Kalabahi dan Mucky Mosque: lokasi muck diving dengan kuda laut, udang, kepiting, frogfish, dan sesekali Rhinopias.',
        'Pada musim tertentu ada laporan paus biru (sekitar Juni sampai November) dan hiu martil (sekitar Oktober), tetapi kemunculannya tidak bisa dijamin.',
      ],
      conditions: [
        'Musim selam utama biasanya sekitar April sampai November. Arus paling kuat sering terjadi sekitar Oktober dan November. Di luar musim ini laut bisa lebih tidak stabil, lebih sering hujan, dan jarak pandang berkurang.',
        'Suhu air umumnya sekitar 24 sampai 30 derajat Celsius. Namun termoklin dari kedalaman bisa naik kapan saja, sehingga air terasa jauh lebih dingin dalam satu penyelaman. Jarak pandang biasanya 12 sampai 30 meter, dan bisa lebih rendah saat plankton melimpah atau di dalam Teluk Kalabahi.',
        'Arus di Selat Pantar bisa sangat kuat dan disertai pusaran. Kondisi sangat bergantung pada pasang surut, jadi selalu pastikan ke operator lokal sebelum menyelam.',
      ],
      gettingThere: [
        'Alor biasanya dicapai lewat penerbangan domestik ke Kupang di Pulau Timor, lalu penerbangan lanjutan ke Alor. Kota utamanya adalah Kalabahi, di ujung teluk panjang di sisi barat pulau.',
        'Jadwal penerbangan ke pulau-pulau kecil di NTT bisa terbatas dan berubah. Tanyakan operator lokal soal akses ke situs dan kondisi laut terbaru.',
      ],
      gearNotes: [
        'Fins yang kuat sangat penting. Di Alor, penyelam sering harus berenang melawan arus, dan itu menghabiskan banyak udara. Masker yang pas dan tidak berembun membantu Anda tetap tenang ketika arus berubah.',
        'Siapkan pelindung suhu yang lebih tebal daripada di tempat tropis lain. Wetsuit 3 mm mungkin cukup di air hangat, tetapi saat termoklin naik banyak penyelam merasa perlu 5 mm, ditambah kerudung (hood) atau beanie.',
        'Surface marker buoy (SMB) wajib dibawa. Arus bisa membawa Anda jauh dari titik turun, dan perahu perlu melihat Anda di permukaan yang berombak. Komputer selam membantu memantau kedalaman saat arus menarik ke atas atau ke bawah.',
        'Untuk muck diving di Teluk Kalabahi, kontrol daya apung yang baik penting agar pasir tidak teraduk dan makhluk kecil tidak terganggu. Gunakan sunscreen yang ramah terumbu saat di permukaan.',
      ],
      safety: [
        'Arus di Selat Pantar bisa sangat kuat dan tidak terduga, termasuk arus yang menghalangi safety stop di dekat terumbu. Menyelamlah dengan pemandu dan rencanakan safety stop di air terbuka bila perlu.',
        'Kalau arus kuat, konsumsi udara naik. Pantau tekanan tabung lebih sering dan naik lebih awal.',
        'Alor terpencil dan jauh dari fasilitas medis besar. Menyelamlah dengan profil konservatif.',
        'Pertimbangkan asuransi selam seperti DAN yang menanggung evakuasi.',
        'Jangan menyentuh atau memberi makan satwa, dan jaga jarak dari karang saat drift dive.',
      ],
    },
    en: {
      summary:
        'Alor, East Nusa Tenggara: reef walls, strong currents in the Pantar Strait and muck diving in Kalabahi Bay. Water can turn cold suddenly.',
      intro: [
        'Alor is the largest island in its archipelago, at the eastern end of East Nusa Tenggara. It is quieter than Indonesia’s big dive destinations, but divers know it for healthy reefs and strong currents.',
        'Diving in Alor usually splits into two areas. The Pantar Strait, which separates Alor from Pantar, is known for reef walls, seamounts and big fish. The more sheltered Kalabahi Bay is known for muck diving and macro photography.',
        'Strong currents bring plenty of food and keep the reefs full of life. The same currents also make Alor better suited to divers who are confident in the water and used to drift diving.',
      ],
      highlights: [
        "Kal's Dream: a seamount between Kepa and Pura islands, known for anthias and fusilier schools and chances of reef sharks, barracuda and pelagic fish. The current is strong and timing matters.",
        'The Boardroom: a steep wall from about 15 to 40 metres in the Pantar Strait, with dogtooth tuna and Napoleon wrasse in the current. For divers comfortable in moderate to strong currents.',
        'The Pantar Strait: a channel with strong tidal flow, with walls, slopes and reefs full of fish.',
        'Kalabahi Bay and Mucky Mosque: muck diving with seahorses, shrimps, crabs, frogfish and occasionally Rhinopias.',
        'In certain seasons there are reports of blue whales (around June to November) and hammerheads (around October), but sightings are never guaranteed.',
      ],
      conditions: [
        'The main dive season usually runs from around April to November. Currents are often strongest around October and November. Outside this period seas can be less settled, with more rain and lower visibility.',
        'Water temperature is generally around 24 to 30°C. However, thermoclines can rise from depth at any time, so the water can feel much colder within a single dive. Visibility is typically 12 to 30 metres and can be lower during plankton blooms or inside Kalabahi Bay.',
        'Currents in the Pantar Strait can be very strong, with whirlpools. Conditions depend heavily on the tide, so always confirm with local operators before diving.',
      ],
      gettingThere: [
        'Alor is usually reached by a domestic flight to Kupang on Timor, then a connecting flight to Alor. The main town is Kalabahi, at the head of a long bay on the western side of the island.',
        'Flight schedules to the smaller islands of East Nusa Tenggara can be limited and change often. Check with local operators about access to sites and current sea conditions.',
      ],
      gearNotes: [
        'Strong fins are essential. In Alor you often have to kick against the current, which uses a lot of air. A well-fitting, fog-free mask helps you stay calm when the current shifts.',
        'Bring more thermal protection than you would for other tropical spots. A 3 mm wetsuit may be fine in warm water, but when a thermocline rises many divers want 5 mm plus a hood or beanie.',
        'A surface marker buoy (SMB) is a must. The current can carry you far from where you went in, and the boat needs to spot you in choppy water. A dive computer helps you watch your depth when the current pulls you up or down.',
        'For muck diving in Kalabahi Bay, good buoyancy control keeps the sand settled and the small creatures undisturbed. Use reef-safe sunscreen on the surface.',
      ],
      safety: [
        'Currents in the Pantar Strait can be very strong and unpredictable, sometimes preventing a safety stop near the reef. Dive with a guide and be ready to do your safety stop in open water.',
        'Air consumption rises in strong current. Check your gauge more often and start your ascent earlier.',
        'Alor is remote and far from major medical facilities. Dive conservative profiles.',
        'Consider dive insurance such as DAN that covers evacuation.',
        'Do not touch or feed wildlife, and keep clear of the reef while drifting.',
      ],
    },
  },
};

export default spot;
