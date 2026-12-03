import type { DiveSpot } from '../types';

const spot: DiveSpot = {
  slug: 'nusa-penida',
  name: 'Nusa Penida',
  province: 'Bali',
  region: 'bali',
  coordinates: { lat: -8.727, lng: 115.544 },
  activities: ['scuba', 'snorkeling', 'freediving'],
  levels: ['menengah', 'mahir'],
  bestMonths: [7, 8, 9, 10],
  waterTempC: { min: 17, max: 29 },
  visibilityM: { min: 15, max: 30 },
  current: 'kuat',
  gear: {
    categories: ['fins', 'masker', 'snorkel', 'wetsuit', 'aksesoris', 'bcd', 'regulator'],
    wetsuitMm: { min: 3, max: 5 },
  },
  image: '/lab/underwater-light.jpg',
  nearby: ['amed', 'tulamben', 'gili'],
  sources: [
    {
      title: 'Nusa Penida MPA',
      publisher: 'Coral Triangle Center',
      url: 'https://coraltrianglecenter.org/nusa-penida-mpa/',
    },
    {
      title: "Bali's Mola Diving",
      publisher: 'Alert Diver (Divers Alert Network)',
      url: 'https://dan.org/alert-diver/article/balis-mola-diving/',
    },
    {
      title: 'The M-value on Islands of the Gods',
      publisher: 'Divernet',
      url: 'https://divernet.com/2019/02/24/the-m-value-on-islands-of-the-gods/',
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
        'Pulau di tenggara Bali yang terkenal dengan pari manta sepanjang tahun dan ikan mola musiman, dengan arus kuat dan air yang bisa sangat dingin.',
      intro: [
        'Nusa Penida adalah pulau di tenggara Bali, di tepi selat yang dalam antara Bali dan Lombok. Arus kuat yang membawa air dari Samudra Pasifik ke Samudra Hindia melewati kawasan ini, dan upwelling air dalam yang kaya nutrien membuat lautnya sangat produktif.',
        'Perairan di sekitar Nusa Penida, Nusa Lembongan, dan Nusa Ceningan dikelola sebagai Kawasan Konservasi Perairan (KKP) Nusa Penida dengan sistem zonasi. Survei mencatat 296 spesies karang pada 2008, dan lebih dari 600 individu pari manta telah diidentifikasi sejak 2004.',
        'Dua daya tarik utamanya adalah pari manta yang bisa dijumpai sepanjang tahun dan ikan mola (sunfish) yang muncul musiman di stasiun pembersihan. Namun arus yang kuat dan air dingin membuat Nusa Penida lebih cocok untuk penyelam yang sudah berpengalaman.',
      ],
      highlights: [
        'Manta Point: stasiun pembersihan pari manta di sisi selatan pulau. Manta bisa dijumpai sepanjang tahun dan lokasi ini juga dikunjungi freediver.',
        'Crystal Bay: salah satu lokasi stasiun pembersihan ikan mola yang paling terkenal, dengan arus yang bisa kuat.',
        'Ikan mola (sunfish) muncul terutama sekitar Juli sampai Oktober, saat upwelling membawa air dingin dari kedalaman. Mola juga dicari di Toyapakeh dan Blue Corner.',
        'Malibu Point: terumbu landai yang menurun hingga lebih dari 30 meter dengan spons barel dan penyu sisik.',
        'Terumbu karang yang beragam dengan kerapu, kakap, ikan kakatua, serta ikan pelagis seperti tuna dan trevally.',
      ],
      conditions: [
        'Menyelam di Nusa Penida bisa dilakukan sepanjang tahun. Musim ikan mola, yang juga musim upwelling, umumnya sekitar Juli sampai Oktober. Pada periode ini air di kedalaman bisa jauh lebih dingin. Di bawah termoklin, yang sering berada di kedalaman 40 meter atau lebih, suhu bisa sekitar 17 derajat Celsius atau lebih rendah. Di Manta Point pernah tercatat sekitar 23 derajat, sementara perairan Bali umumnya sekitar 26 sampai 29 derajat.',
        'Visibilitas di perairan Bali sering sekitar 15 sampai 30 meter, tetapi bisa lebih rendah tergantung hari dan lokasi. Hampir semua penyelaman di sini berupa drift dive karena arus dari selat Bali dan Lombok. Arus bisa sangat kuat, termasuk arus ke bawah (downcurrent). Kondisi selalu berubah, jadi tanyakan operator lokal tentang kondisi terbaru.',
      ],
      gettingThere: [
        'Nusa Penida dicapai dengan perahu dari daratan Bali. Dari Padang Bai di Bali timur, perjalanan speedboat ke titik-titik selam sekitar 15 sampai 45 menit, tergantung lokasi. Bandara terdekat adalah Bandara I Gusti Ngurah Rai di Denpasar.',
        'Tidak ada tambatan permanen di banyak titik, sehingga penyelam biasanya dijemput perahu di permukaan setelah drift dive. Tanyakan operator lokal tentang rute dan pengaturannya.',
      ],
      gearNotes: [
        'Karena suhu bisa turun drastis saat musim mola, wetsuit 3 sampai 5 mm disarankan. Pilih 5 mm atau tambahkan lapisan jika Anda mudah kedinginan atau berencana menyelam dalam.',
        'Fins yang kuat dan efisien penting untuk menghadapi arus. Masker yang pas dan nyaman membantu tetap tenang saat drift dive.',
        'SMB (surface marker buoy) adalah perlengkapan penting di sini. Penyelam melakukan safety stop dan naik di bawah SMB agar perahu bisa menemukan mereka.',
        'Dive computer membantu memantau kedalaman dan batas dekompresi, karena stasiun pembersihan mola sering berada di kedalaman. Jangan lupa tabir surya ramah terumbu untuk di perahu.',
      ],
      safety: [
        'Arus di sini sangat kuat, termasuk downcurrent, dan pernah menyebabkan kecelakaan fatal. Menyelamlah sesuai tingkat pengalaman dan selalu bersama pemandu lokal.',
        'Selalu menyelam atau freediving bersama buddy, jangan pernah sendirian, dan selalu bawa SMB.',
        'Jaga jarak dari manta dan mola. Masuk ke air perlahan, jangan berenang di depan manta, jangan masuk ke area stasiun pembersihan, dan jangan menyentuh hewan.',
        'Ikuti kode etik interaksi manta dan mola yang disusun bersama para operator, serta aturan zonasi kawasan konservasi.',
        'Perhatikan kedalaman dan batas dekompresi saat mencari mola. Pertimbangkan asuransi selam seperti DAN.',
        'Jika laut terlalu berombak, ikuti saran pemandu untuk membatalkan penyelaman.',
      ],
    },
    en: {
      summary:
        'An island south-east of Bali famous for year-round manta rays and seasonal mola, with strong currents and water that can get very cold.',
      intro: [
        'Nusa Penida is an island south-east of Bali, on the edge of the deep strait between Bali and Lombok. Strong currents carrying water from the Pacific into the Indian Ocean pass through here, and upwelling of nutrient-rich deep water makes the sea highly productive.',
        'The waters around Nusa Penida, Nusa Lembongan and Nusa Ceningan are managed as the Nusa Penida Marine Protected Area with a zoning system. A 2008 survey recorded 296 coral species, and more than 600 individual manta rays have been identified since 2004.',
        'Its two big draws are manta rays, which can be seen all year, and ocean sunfish (mola), which appear seasonally at cleaning stations. Strong currents and cold water, however, make Nusa Penida better suited to experienced divers.',
      ],
      highlights: [
        'Manta Point: a manta cleaning station on the south side of the island. Mantas can be seen year-round, and freedivers visit the site too.',
        'Crystal Bay: one of the best-known mola cleaning stations, where currents can be strong.',
        'Mola (sunfish) appear mainly from about July to October, when upwelling brings cold water from the deep. Divers also look for them at Toyapakeh and Blue Corner.',
        'Malibu Point: a sloping reef dropping beyond 30 metres, with barrel sponges and hawksbill turtles.',
        'Diverse reefs with groupers, snappers, parrotfish and pelagics such as tuna and trevally.',
      ],
      conditions: [
        'Nusa Penida can be dived year-round. Mola season, which is also upwelling season, is typically around July to October. During this period the water at depth can be much colder. Below the thermocline, which is often at 40 metres or deeper, it can be around 17 °C or colder. About 23 °C has been reported at Manta Point, while Bali waters are generally around 26 to 29 °C.',
        "Visibility in Bali waters is often around 15 to 30 metres, but can be lower depending on the day and site. Almost all dives here are drift dives in the current from the Bali–Lombok channel. Currents can be very strong, including downcurrents. Conditions always change, so check the latest with local operators.",
      ],
      gettingThere: [
        'Nusa Penida is reached by boat from mainland Bali. From Padang Bai in East Bali, a speedboat ride to the dive sites takes about 15 to 45 minutes depending on the site. The nearest airport is I Gusti Ngurah Rai International Airport in Denpasar.',
        'Many sites have no permanent moorings, so divers are usually picked up at the surface after a drift dive. Check routes and arrangements with local operators.',
      ],
      gearNotes: [
        'Because temperatures can drop sharply in mola season, a 3 to 5 mm wetsuit is recommended. Choose 5 mm or add a layer if you feel the cold or plan deeper dives.',
        'Strong, efficient fins matter when dealing with current. A well-fitting, comfortable mask helps you stay relaxed on drift dives.',
        'An SMB (surface marker buoy) is essential here. Divers do their safety stop and surface under an SMB so the boat can find them.',
        'A dive computer helps you track depth and no-decompression limits, since mola cleaning stations are often deep. Bring reef-safe sunscreen for the boat.',
      ],
      safety: [
        'Currents here are very strong, including downcurrents, and have caused fatal accidents. Dive within your experience and always with a local guide.',
        'Always dive or freedive with a buddy, never alone, and always carry an SMB.',
        'Keep your distance from mantas and mola. Enter the water slowly, do not swim in front of mantas, stay out of the cleaning station itself and never touch the animals.',
        'Follow the manta and mola codes of conduct developed with local operators, and the zoning rules of the protected area.',
        'Watch your depth and no-decompression limits when looking for mola. Consider dive insurance such as DAN.',
        'If the sea is too rough, follow your guide’s advice to call off the dive.',
      ],
    },
  },
};

export default spot;
