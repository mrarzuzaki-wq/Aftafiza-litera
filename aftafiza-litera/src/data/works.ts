export interface Work {
  id: string;
  title: string;
  author: string;
  category: string;
  date: string;
  snippet: string;
  readTime: string;
  content: string; // Full content for reading
}

export const MOCK_WORKS: Work[] = [
  {
    id: '1',
    title: 'Senja di Tepi Batas',
    author: 'Ahmad Al-Fatih',
    category: 'Cerpen',
    date: '21 April 2026',
    snippet: 'Cahaya keemasan mulai memudar di ufuk barat, meninggalkan jejak-jejak rindu yang tak kunjung usai...',
    readTime: '5 min',
    content: `Cahaya keemasan mulai memudar di ufuk barat, meninggalkan jejak-jejak rindu yang tak kunjung usai. Di gubug kecil itu, Aris duduk terdiam, menatap cakrawala yang kian menggelap. Pikirannya melayang jauh ke masa sepuluh tahun yang lalu, saat janji-janji manis diucapkan di bawah pohon beringin tua.

"Aku akan kembali," ucapnya lirih saat itu. Namun nyatanya, waktu seolah membeku dan janji itu menguap bersama udara malam. Kini, Aris hanya bisa menelan kepahitan. Setiap senja yang datang bukan lagi membawa keindahan, melainkan pengingat akan kehilangan yang paling dalam.

Langit kini berubah menjadi ungu kelam. Burung-burung camar terbang rendah menuju sarang. Aris bangkit dari duduknya, mengusap debu di celananya. Hidup harus terus berjalan, meski hati masih tertinggal di tepi batas senja itu.`
  },
  {
    id: '2',
    title: 'Aksara yang Terlupakan',
    author: 'Siti Aminah',
    category: 'Puisi',
    date: '20 April 2026',
    snippet: 'Di antara tumpukan debu sejarah, ada kata-kata yang menjerit minta didengar, aksara yang membeku dalam diam...',
    readTime: '2 min',
    content: `Di antara tumpukan debu sejarah,
Ada kata-kata yang menjerit minta didengar,
Aksara yang membeku dalam diam,
Terkunci rapat dalam peti usang.

Dulu ia adalah nafas sang pujangga,
Mengalir deras dalam tinta emas,
Kini ia hanyalah coretan tanpa makna,
Tertinggal di sudut perpustakaan bisu.

Tangan-tangan modern tak lagi menyentuhnya,
Mata-mata sibuk dengan cahaya biru,
Namun aksara itu tetap di sana,
Menunggu jiwa-jiwa liar untuk membacanya kembali.`
  },
  {
    id: '3',
    title: 'Labirin Imajinasi',
    author: 'Budi Santoso',
    category: 'Novel',
    date: '18 April 2026',
    snippet: 'Pintu itu berderit, membuka jalan menuju dunia di mana gravitasi hanyalah saran dan warna bisa bernyanyi...',
    readTime: '15 min',
    content: `Pintu itu berderit, membuka jalan menuju dunia di mana gravitasi hanyalah saran dan warna bisa bernyanyi. Galih melangkah perlahan ke dalam ruangan yang tak memiliki atap, hanya hamparan bintang yang berputar pelan.

"Selamat datang di Labirin Imajinasi," suara tanpa wujud menyambutnya.

Lantai di bawah kakinya terasa seperti awan lembut. Di sisi kanan, sebuah sungai berwarna perak mengalir ke atas, menentang segala hukum fisika yang Galih ketahui. Di sisi kiri, pepohonan dengan daun transparan membisikkan melodi yang belum pernah ia dengar.

Ini adalah tempat di mana pikiran menjadi nyata. Setiap langkah Galih menciptakan bayangan baru, setiap hembusan nafasnya melahirkan bunga-bunga cahaya. Namun, ia tahu ia tak bisa selamanya di sini. Labirin ini indah, tapi ia hanyalah tamu.`
  },
  {
    id: '4',
    title: 'Filosofi Secangkir Kopi Sastra',
    author: 'Rina Wijaya',
    category: 'Artikel',
    date: '15 April 2026',
    snippet: 'Menulis bukan sekadar merangkai kata, melainkan menyeduh pikiran hingga mencapai kematangan yang sempurna...',
    readTime: '8 min',
    content: `Menulis bukan sekadar merangkai kata, melainkan menyeduh pikiran hingga mencapai kematangan yang sempurna. Ibarat secangkir kopi, sebuah karya sastra memerlukan biji pikiran yang berkualitas, proses penggilingan ide yang teliti, dan penyeduhan dengan air emosi yang tepat suhunya.

Kopi yang terlalu pahit akan sulit dinikmati, begitu pula karya yang terlalu berat tanpa estetika. Sebaliknya, kopi yang terlalu encer akan hambar, seperti karya yang hanya mengandalkan kata-kata indah tanpa isi.

Dalam setiap tegukan kopi sastra, kita menemukan keberanian penulisnya. Kita merasakan aroma zaman yang ia rekam. Menulislah seperti menyeduh kopi; biarkan ia mengendap sejenak, hargai ampasnya, dan sajikan dengan sepenuh jiwa.`
  },
  {
    id: '5',
    title: 'Gema di Lembah Sunyi',
    author: 'Farhan Hakim',
    category: 'Cerpen',
    date: '12 April 2026',
    snippet: 'Suara gema itu kembali lagi. Setiap kali Farhan berteriak, lembah itu seolah menyimpan rahasia yang lebih dalam...',
    readTime: '6 min',
    content: `Suara gema itu kembali lagi. Setiap kali Farhan berteriak, lembah itu seolah menyimpan rahasia yang lebih dalam. Sejak kecil, ia dilarang mendekati tebing curam itu. Orang-orang desa bilang, gema di sana bukanlah pantulan suara kita, melainkan bisikan mereka yang tersesat.

Hari ini, rasa ingin tahu Farhan mengalahkan rasa takutnya. Ia berdiri di tepi tebing, menghadap ke arah lembah yang diselimuti kabut abadi.

"Halo!" teriaknya.

Satu detik. Dua detik.

"Halo... mari ke sini..." bukan suaranya yang kembali. Gema itu terdengar seperti suara anak kecil, lembut dan memikat.

Jantung Farhan berdegup kencang. Ia mundur selangkah. Lembah itu tidak memantulkan suaranya; ia menjawab pertanyaannya.`
  },
  {
    id: '7',
    title: 'Analisis Stilistika dalam Prosa Modern',
    author: 'Dr. Heryanto',
    category: 'Jurnal',
    date: '08 April 2026',
    snippet: 'Penelitian ini bertujuan untuk memetakan perkembangan gaya bahasa dalam ranah kesusastraan kontemporer...',
    readTime: '20 min',
    content: `Perkembangan sastra kontemporer ditandai dengan pergeseran gaya bahasa yang signifikan. Penggunaan metafora yang lebih mentah dan teknis naratif yang eksperimental menjadi ciri khas banyak penulis muda saat ini.

Dalam penelitian ini, kami menggunakan pendekatan stilistika untuk membedah karya-karya pemenang penghargaan sastra dalam lima tahun terakhir. Hasilnya menunjukkan adanya kecenderungan 'minimalisme radikal' di satu sisi, dan 'hiper-realisme puitis' di sisi lain.

Gaya bahasa bukan lagi sekadar hiasan, melainkan alat politik dan identitas. Penulis modern tidak lagi hanya bercerita; mereka menantang struktur bahasa itu sendiri untuk menyampaikan realitas yang kian kompleks di era digital.`
  },
  {
    id: '8',
    title: 'Pantun Jenaka Malam Minggu',
    author: 'Si Jampang',
    category: 'Pantun',
    date: '07 April 2026',
    snippet: 'Masak air biar mateng, kalau sudah mateng jangan lupa ditiup. Abang ini emang ganteng, sayang dompetnya lagi kempip...',
    readTime: '1 min',
    content: `Masak air biar mateng,
Kalau udah mateng jangan lupa ditiup.
Abang ini emang tampang ganteng,
Sayang dompetnya tinggal tali idup.

Bawa kayu pake gerobak,
Gerobak miring nabrak jembatan.
Malam minggu janjinya mau nembak,
Pas ketemu malah takut kecopetan.

Beli ikan di pasar baru,
Ikan gabus digoreng krispi.
Janganlah sedih wahai temanku,
Malam minggu kita ngopi di sini.`
  },
  {
    id: '9',
    title: 'Peranan Sastra dalam Pembangunan Karakter Bangsa',
    author: 'Prof. Sumitro',
    category: 'Makalah',
    date: '05 April 2026',
    snippet: 'Makalah ini mengupas tuntas bagaimana narasi sastra mampu membentuk nilai-nilai moral pada generasi muda...',
    readTime: '12 min',
    content: `Sastra bukan sekadar hiburan kelas menengah atau hobi kaum intelektual. Sastra adalah cermin moralitas sebuah bangsa. Melalui tokoh-tokoh dalam cerita, pembaca diajak untuk merasakan empati, memahami penderitaan orang lain, dan mempertanyakan ketidakadilan.

Generasi muda yang terpapar sastra berkualitas cenderung memiliki pemikiran yang lebih kritis dan hati yang lebih lembut. Mereka tidak mudah terprovokasi oleh narasi benci karena mereka terbiasa melihat dunia dari berbagai perspektif.

Oleh karena itu, penguatan kurikulum sastra di sekolah adalah investasi jangka panjang untuk membangun karakter bangsa yang beradab, toleran, dan berwawasan luas.`
  }
];
