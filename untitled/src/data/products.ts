import dahuaCameraImg from '../assets/images/featured_dahua_camera_1798817183584.jpg';
import dahuaNvrImg from '../assets/images/featured_dahua_nvr_1798817184385.jpg';
import teknimAlarmImg from '../assets/images/featured_teknim_alarm_1798817185082.jpg';
import poeSwitchImg from '../assets/images/featured_poe_switch_1798817187073.jpg';
import legrandBreakerImg from '../assets/images/featured_legrand_breaker_1798817188096.jpg';
import ledProjectorImg from '../assets/images/featured_led_projector_1798817187876.jpg';

export type ProductCategory = 'elektrik' | 'kamera' | 'alarm' | 'bilgisayar';

export interface Product {
  id: string;
  title: string;
  category: ProductCategory;
  subcategory: string;
  description: string;
  specs: string;
  featured?: boolean;
  featuredInAll?: boolean;
  image?: string;
  externalPhotoUrl?: string;
}

export const CATEGORY_OPTIONS: { id: 'all' | ProductCategory; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'elektrik', label: 'Elektrik' },
  { id: 'kamera', label: 'Kamera' },
  { id: 'alarm', label: 'Alarm' },
  { id: 'bilgisayar', label: 'Bilgisayar' },
];

export const WHATSAPP_NUMBER = '905313807326';

export function buildProductWhatsAppUrl(productTitle: string): string {
  const message = `Merhaba, "${productTitle}" ürünü hakkında fiyat ve stok bilgisi alabilir miyim?`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const PRODUCTS: Product[] = [
  // --- ÖNE ÇIKAN VİTRİN ÜRÜNLERİ (6 Stüdyo Görselli Amiral Ürün + Mevcut Gerçek Ovivo Fotoğrafı) ---
  {
    id: 'dahua-dual-light',
    title: 'Dahua Akıllı Çift Işıklı (Dual Light) Kamera',
    category: 'kamera',
    subcategory: 'Güvenlik Kamerası · Özel Seri',
    description:
      'Hareket algıladığında devreye giren LED ışıkları sayesinde gece bile tam renkli görüntü alabilen özel seri dış mekan kamerası.',
    specs: 'Dual Light · IP67 · Gece Renkli',
    featured: true,
    featuredInAll: true,
    image: dahuaCameraImg,
  },
  {
    id: 'dahua-16ch-4k-nvr',
    title: 'Dahua 16 Kanal 4K NVR (Tek Disk)',
    category: 'kamera',
    subcategory: 'Kayıt Cihazı (NVR)',
    description:
      'Orta ölçekli projeleriniz için 16 kameraya kadar destek veren, 4K çözünürlüklü ve yüksek performanslı yeni nesil kayıt cihazı.',
    specs: '16 Kanal · 4K UHD · H.265+',
    featured: true,
    featuredInAll: true,
    image: dahuaNvrImg,
  },
  {
    id: 'teknim-alarm-seti',
    title: 'Teknim Profesyonel Alarm Seti',
    category: 'alarm',
    subcategory: 'Hırsız Alarm Sistemleri',
    description:
      'Eviniz ve işyeriniz için üst düzey güvenlik! LCD tuş takımı ve caydırıcı yüksek sesli harici siren içeren yerli üretim alarm kiti.',
    specs: 'LCD Panel · Harici Siren · Yerli Üretim',
    featured: true,
    featuredInAll: true,
    image: teknimAlarmImg,
  },
  {
    id: 'ruijie-24port-poe',
    title: 'Ruijie Reyee 24 Port Gigabit PoE+ Switch',
    category: 'bilgisayar',
    subcategory: 'Ağ & Altyapı',
    description:
      'Büyük güvenlik projeleri için bulut yönetimli, 370W güç kapasiteli ve fiber destekli (SFP) 24 portlu profesyonel ağ anahtarı.',
    specs: '24 Port · 370W PoE+ · Fiber SFP',
    featured: true,
    featuredInAll: true,
    image: poeSwitchImg,
  },
  {
    id: 'legrand-otomat-kacak',
    title: 'Legrand Otomat & Kaçak Akım Anahtarları',
    category: 'elektrik',
    subcategory: 'Elektrik ve Mekanik Tesisatı',
    description:
      'Elektrik panolarınız için Fransız kalitesi! B20/B25 otomatik sigortalar ve yangına karşı 300mA / hayata karşı 30mA koruma anahtarları.',
    specs: 'B20/B25 · 30mA / 300mA Koruma',
    featured: true,
    featuredInAll: true,
    image: legrandBreakerImg,
  },
  {
    id: 'zmr-100w-projektor',
    title: 'ZMR 100W Ultra Slim LED Projektör',
    category: 'elektrik',
    subcategory: 'Aydınlatma Sistemleri',
    description:
      'Bahçe, otopark ve depo gibi dış mekan aydınlatmaları için IP66 suya dayanıklı, yüksek ışık güçlü (6500K) titanyum seri projektör.',
    specs: '100W · IP66 · 6500K Beyaz',
    featured: true,
    featuredInAll: true,
    image: ledProjectorImg,
  },
  {
    id: 'ovivo-anahtar-priz',
    title: 'Ovivo Electric Anahtar ve Priz Serileri',
    category: 'elektrik',
    subcategory: 'Elektrik & Dekorasyon',
    description:
      'Evinizin dekorasyonuna uyum sağlayacak Quantum, Grano, Loft ve Mina serisi şık, dayanıklı elektrik anahtarları ve priz çeşitleri.',
    specs: 'Quantum · Grano · Loft · Mina',
    featured: true,
    featuredInAll: false,
    image: 'https://i.hizliresim.com/pvrp9y7.jpeg',
    externalPhotoUrl: 'https://hizliresim.com/pvrp9y7',
  },

  // --- KOMPAKT TEKNİK RAF: KAMERA SİSTEMLERİ ---
  {
    id: 'dahua-ir-bullet-ip',
    title: 'Dahua IR Bullet IP Kamera',
    category: 'kamera',
    subcategory: 'Güvenlik Kamerası',
    description:
      'Akıllı H.265+ sıkıştırma teknolojisi ile yüksek çözünürlüklü, net gece görüşlü profesyonel dış mekan kamerası.',
    specs: 'IP Bullet · H.265+ · Gece Görüş',
  },
  {
    id: 'dahua-wizsense-xvr',
    title: 'Dahua WizSense Dijital Kayıt Cihazı',
    category: 'kamera',
    subcategory: 'Kayıt Cihazı (DVR/XVR)',
    description:
      'Yapay zeka destekli, insan ve araç algılama özellikli, yüksek kapasiteli yeni nesil kayıt cihazı.',
    specs: 'WizSense AI · İnsan & Araç Algılama',
  },
  {
    id: 'dahua-ir-eyeball-dome',
    title: 'Dahua IR Eyeball (Dome) Kamera',
    category: 'kamera',
    subcategory: 'Güvenlik Kamerası',
    description:
      'Kompakt ve şık tasarım. İç mekan kullanımına uygun, geniş açılı ve akıllı gece görüşlü dome kamera.',
    specs: 'İç Mekan Dome · Geniş Açı · IR',
  },
  {
    id: 'dahua-hd-bullet-ip67',
    title: 'Dahua Yüksek Çözünürlüklü Bullet Kamera',
    category: 'kamera',
    subcategory: 'Güvenlik Kamerası',
    description:
      'Zorlu hava koşullarına dayanıklı (IP67), uzun menzilli gece görüşü sunan bullet tipi güvenlik kamerası.',
    specs: 'IP67 Dış Mekan · Uzun Menzil IR',
  },
  {
    id: 'dahua-hdcvi-ir-bullet',
    title: 'Dahua HDCVI IR Bullet Kamera',
    category: 'kamera',
    subcategory: 'Güvenlik Kamerası',
    description:
      'Mevcut analog altyapınızı kullanabilen, uygun maliyetli ve yüksek görüntü kalitesine sahip HDCVI teknolojili kamera.',
    specs: 'HDCVI · Analog Altyapı Uyumlu',
  },
  {
    id: 'dahua-akilli-ir-network',
    title: 'Dahua Akıllı IR Bullet Network Kamera',
    category: 'kamera',
    subcategory: 'Güvenlik Kamerası',
    description:
      'H.265+ teknolojisi ile daha az depolama alanı kullanan, hareket algılamalı ve uzaktan izlenebilir IP kamera.',
    specs: 'H.265+ · Hareket Algılama · Mobil İzleme',
  },
  {
    id: 'dahua-hdcvi-bullet-coklu',
    title: 'Dahua HDCVI Bullet Kamera (Çoklu Paket)',
    category: 'kamera',
    subcategory: 'Güvenlik Kamerası (Proje)',
    description:
      'Apartman, site veya iş yeri projeleriniz için toplu alıma uygun, ekonomik ve dayanıklı bullet kameralar.',
    specs: 'Proje Paketi · HDCVI Bullet',
  },
  {
    id: 'dahua-hdcvi-eyeball-coklu',
    title: 'Dahua HDCVI Eyeball Kamera (Çoklu Paket)',
    category: 'kamera',
    subcategory: 'Güvenlik Kamerası (Proje)',
    description:
      'İç mekan projeleri için ideal, estetik görünümlü ve geniş açılı dome kameralar. Stoktan hemen teslim.',
    specs: 'Proje Paketi · İç Mekan Dome',
  },
  {
    id: 'dahua-4ch-nvr',
    title: 'Dahua 4 Kanal Ağ Video Kayıt Cihazı',
    category: 'kamera',
    subcategory: 'Kayıt Cihazı (NVR)',
    description:
      'Ev ve küçük ofisler için ideal, kurulumu kolay ve uzaktan izleme destekli, yer kaplamayan akıllı NVR.',
    specs: '4 Kanal · Kompakt Kasa · Mobil Destek',
  },
  {
    id: 'dahua-16ch-2hdd-nvr',
    title: 'Dahua 16 Kanal NVR (Çift Disk Destekli)',
    category: 'kamera',
    subcategory: 'Kayıt Cihazı (NVR)',
    description:
      'Daha uzun süre geriye dönük kayıt saklamak isteyenler için çift hard disk (2 HDD) yuvasına sahip profesyonel kayıt cihazı.',
    specs: '16 Kanal · 2 HDD Yuvası · Uzun Arşiv',
  },
  {
    id: 'dahua-32ch-4k-nvr',
    title: 'Dahua 32 Kanal 4K Profesyonel NVR',
    category: 'kamera',
    subcategory: 'Kayıt Cihazı (NVR)',
    description:
      'Fabrika, site ve büyük işletmeler için tasarlanmış, tam 32 adet IP kamerayı aynı anda yönetebilen üst düzey kayıt merkezi.',
    specs: '32 Kanal · 4K UHD · Kurumsal Seri',
  },
  {
    id: 'dahua-ir-bullet-dismekan',
    title: 'Dahua IR Bullet IP Kamera (Toz & Su Korumalı)',
    category: 'kamera',
    subcategory: 'Güvenlik Kamerası',
    description:
      'Dış mekanlarda toza ve suya tam dayanıklı, akıllı gece görüş sistemli yüksek çözünürlüklü network kamerası.',
    specs: 'IP Network · Toz/Su Dayanıklı',
  },
  {
    id: 'dahua-picoo-dual-d1',
    title: 'Dahua PICOO DUAL D1 (3MP+3MP)',
    category: 'kamera',
    subcategory: 'Akıllı Wi-Fi Kamera',
    description:
      'Çift lensli Dual 2K görüntü kalitesi, kendi etrafında dönebilme (Pan & Tilt) ve Wi-Fi 6 teknolojisi ile üst düzey yeni nesil kablosuz kamera.',
    specs: '3MP+3MP Dual 2K · Pan & Tilt · Wi-Fi 6',
  },
  {
    id: 'dahua-h265-ip-proje',
    title: 'Dahua Akıllı H.265+ IP Bullet Serisi',
    category: 'kamera',
    subcategory: 'Güvenlik Kamerası (Proje)',
    description:
      'Uzun ömürlü kullanım ve yüksek sıkıştırma teknolojisi sayesinde depolama tasarrufu sunan proje odaklı IP kameralar.',
    specs: 'Proje Serisi · H.265+ · Depolama Tasarrufu',
  },
  {
    id: 'dahua-hdcvi-uzun-menzil',
    title: 'Dahua HDCVI Bullet Kamera (Uzun Menzil)',
    category: 'kamera',
    subcategory: 'Güvenlik Kamerası',
    description:
      'Mevcut kablolamayı değiştirmeden, analog sistemden yüksek çözünürlüğe geçmek isteyenler için ideal uzun menzilli kamera.',
    specs: 'HDCVI · Kolay Geçiş · Uzun Menzil',
  },
  {
    id: 'dahua-ip-eyeball-network',
    title: 'Dahua IR Eyeball Network Kamera',
    category: 'kamera',
    subcategory: 'Güvenlik Kamerası',
    description:
      'İç mekanlarda şık duran, tavan ve duvara monte edilebilen, yüksek sıkıştırma oranlı (H.265+) net gece görüşlü IP dome kamera.',
    specs: 'IP Dome · H.265+ · Tavan/Duvar Montaj',
  },

  // --- KOMPAKT TEKNİK RAF: ELEKTRİK VE MEKANİK TESİSATI ---
  {
    id: 'yld-12v-trafo',
    title: 'YLD 12V Şerit LED & Kamera Trafosu',
    category: 'elektrik',
    subcategory: 'Elektrik & Altyapı',
    description:
      'Güvenlik kameraları ve şerit LED aydınlatmalarınız için kesintisiz ve güvenli güç sağlayan 12V (20A/33A) metal kasa adaptör.',
    specs: '12V · 20A / 33A · Metal Kasa',
  },
  {
    id: 'xoren-40a-sigorta',
    title: 'Xoren 40A Otomatik Sigorta (1P)',
    category: 'elektrik',
    subcategory: 'Elektrik ve Mekanik Tesisatı',
    description:
      'Ev ve iş yerlerinizdeki elektrik tesisatını aşırı akım ve kısa devrelere karşı tam korumaya alan 40 Amper tek kutuplu V-Otomat sigorta.',
    specs: '40A · 1P V-Otomat · Kısa Devre Koruma',
  },
  {
    id: 'gunsan-valta-salt',
    title: 'Günsan Valta Şalt Ürünleri Grubu',
    category: 'elektrik',
    subcategory: 'Elektrik ve Mekanik Tesisatı',
    description:
      'Elektrik tesisatınızda üst düzey güvenlik sağlayan, trifaze otomatik sigortalar ve hayat kurtaran kaçak akım röleleri.',
    specs: 'Trifaze · Kaçak Akım Rölesi',
  },
  {
    id: 'cata-xplus-25w-panel',
    title: 'CATA X Plus 25W LED Paneller',
    category: 'elektrik',
    subcategory: 'Aydınlatma Sistemleri',
    description:
      'Ofisler, dükkanlar ve asma tavanlar için estetik, göz yormayan ve güçlü aydınlatma sunan şık LED paneller.',
    specs: '25W · Asma Tavan · Göz Yormayan Işık',
  },
  {
    id: 'winlite-30w-eco-torch',
    title: 'Winlite 30W Eco Torch LED Ampul',
    category: 'elektrik',
    subcategory: 'Aydınlatma Sistemleri',
    description:
      "Yüksek aydınlatma gücüne sahip, %80'e varan enerji tasarrufu sağlayan 2700 lümen beyaz LED ampul.",
    specs: '30W · 2700 Lümen · %80 Tasarruf',
  },
  {
    id: 'halo-t30-led',
    title: 'HALO T30 Serisi LED Ampul',
    category: 'elektrik',
    subcategory: 'Aydınlatma Sistemleri',
    description:
      'Ev ve küçük işletmeleriniz için düşük enerji tüketimi ile uzun ömürlü ve net beyaz ışık aydınlatması.',
    specs: 'T30 Seri · Düşük Tüketim · Beyaz Işık',
  },
  {
    id: 'veel-40w-led',
    title: 'V-eel 40W Yüksek Güçlü LED Ampul',
    category: 'elektrik',
    subcategory: 'Aydınlatma Sistemleri',
    description:
      'Geniş alanları aydınlatmak için tasarlanmış, standart E27 duylu ve yerli üretim 40W beyaz LED çözümü.',
    specs: '40W · E27 Duy · Yerli Üretim',
  },
  {
    id: 'halo-torch-30w',
    title: 'HALO Torch 30W LED Ampul',
    category: 'elektrik',
    subcategory: 'Aydınlatma Sistemleri',
    description:
      '2700 lümen yüksek ışık akısı sunan, cıva içermeyen, 2 yıl garantili ekonomik ve çevreci aydınlatma.',
    specs: '30W · 2700 Lümen · 2 Yıl Garanti',
  },
  {
    id: 'zmr-40w-kristal-tbulb',
    title: 'ZMR 40W Kristal T-Bulb (Platinium)',
    category: 'elektrik',
    subcategory: 'Aydınlatma Sistemleri',
    description:
      '3200 lümen ekstra parlaklık sağlayan, 6500K gün ışığı kalitesinde profesyonel platinium seri LED ampul.',
    specs: '40W · 3200 Lümen · 6500K',
  },
  {
    id: 'endustriyel-torch-ampul',
    title: 'Endüstriyel Tip Yüksek Güçlü Ampuller',
    category: 'elektrik',
    subcategory: 'Aydınlatma Sistemleri',
    description:
      'Depo, dükkan ve geniş hacimli kapalı alan aydınlatmaları için stoklarımızda bulunan 30W - 40W aralığındaki torch LED çözümleri.',
    specs: '30W – 40W · Depo & Mağaza Tipi',
  },
  {
    id: 'winlite-30w-toplu',
    title: 'Winlite 30W LED Ampul (Toplu Paket)',
    category: 'elektrik',
    subcategory: 'Aydınlatma (Proje)',
    description:
      "Büyük bina ve işletmelerin aydınlatma değişimleri için stoktan hemen teslim, uzun ömürlü ve ekonomik beyaz ışık LED'ler.",
    specs: '30W · Proje / Toplu Teslimat',
  },
  {
    id: 'winlite-40w-torch',
    title: 'Winlite 40W Yüksek Güçlü LED Torch',
    category: 'elektrik',
    subcategory: 'Aydınlatma Sistemleri',
    description:
      'Geniş ve yüksek tavanlı mekanlar için 3600 lümen ultra parlaklık sunan, cıva içermeyen uzun ömürlü beyaz ışık.',
    specs: '40W · 3600 Lümen · Yüksek Tavan',
  },
  {
    id: 'horoz-crystal-30',
    title: 'Horoz Electric Crystal-30 LED Ampul',
    category: 'elektrik',
    subcategory: 'Aydınlatma Sistemleri',
    description:
      'Ev ve mağaza aydınlatmaları için 3120 lümen gücünde, E27 duylu, garantili ve güvenilir aydınlatma çözümü.',
    specs: '3120 Lümen · E27 Duy · Garantili',
  },

  // --- KOMPAKT TEKNİK RAF: ALARM & ZİL SİSTEMLERİ ---
  {
    id: 'cise-ding-dong-zil',
    title: 'Çise Ding-Dong Kapı Zili',
    category: 'alarm',
    subcategory: 'Zil Sistemleri',
    description:
      'Klasik ve net "ding-dong" sesiyle misafirlerinizi duyuracak, 12V ile çalışan dayanıklı elektronik kapı zili.',
    specs: '12V · Klasik Ding-Dong',
  },
  {
    id: 'cise-kanarya-zil',
    title: 'Çise Kanarya Sesli Kapı Zili',
    category: 'alarm',
    subcategory: 'Zil Sistemleri',
    description:
      'Sıradan zil seslerinden sıkılanlar için hoş ve dikkat çekici kanarya kuşu melodisi çalan pratik kapı zili.',
    specs: 'Kanarya Melodili · Pratik Montaj',
  },

  // --- KOMPAKT TEKNİK RAF: BİLGİSAYAR & AĞ ---
  {
    id: 'poe-switch-kamera-seti',
    title: 'PoE Switch ve Kamera Seti',
    category: 'bilgisayar',
    subcategory: 'Ağ & Güvenlik Ekipmanı',
    description:
      'IP kameralarınıza hem güç hem de veri sağlayan PoE Switch cihazı ve uyumlu Dahua kameralar.',
    specs: 'PoE Güç + Veri · Hazır Set',
  },
  {
    id: '16port-poe-switch',
    title: '16 Port PoE Switch (Ağ Anahtarı)',
    category: 'bilgisayar',
    subcategory: 'Ağ & Altyapı',
    description:
      'IP kamera sistemlerinizde kameralara hem elektrik hem de kesintisiz veri iletimi sağlayan, 16 portlu yüksek güçlü PoE switch.',
    specs: '16 Port PoE · Yüksek Güç',
  },
  {
    id: '16port-poe-gigabit-uplink',
    title: '16 Port PoE Switch + Gigabit Uplink',
    category: 'bilgisayar',
    subcategory: 'Ağ & Altyapı',
    description:
      'Büyük sistemler ve fiber altyapılar için Gigabit hızında iletişim sunan, profesyonel seri ağ donanımı.',
    specs: '16 Port PoE · Gigabit Uplink',
  },
  {
    id: '6port-poe-switch',
    title: '6 Port PoE Switch (4 PoE + 2 Uplink)',
    category: 'bilgisayar',
    subcategory: 'Ağ & Altyapı',
    description:
      'Küçük çaplı (4 kameralı) IP sistem kurulumları için ideal, kameralara hem güç hem ağ bağlantısı sağlayan kompakt switch.',
    specs: '4 PoE + 2 Uplink · Kompakt',
  },
  {
    id: '11port-poe-switch',
    title: '11 Port PoE Switch (8 PoE + Uplink)',
    category: 'bilgisayar',
    subcategory: 'Ağ & Altyapı',
    description:
      'Orta ölçekli kamera sistemlerini (8 adet IP kamera) kesintisiz beslemek için tasarlanmış yüksek hızlı ağ bağlantı cihazı.',
    specs: '8 PoE + 3 Uplink · Orta Ölçek',
  },
  {
    id: 'dahua-ac1200-router',
    title: 'Dahua AC1200 Wireless Router',
    category: 'bilgisayar',
    subcategory: 'Ağ Ekipmanları',
    description:
      'Evinizde veya iş yerinizde kesintisiz, geniş menzilli (1.2Gbps) yüksek hızlı Wi-Fi bağlantısı sağlayan 4 antenli akıllı router.',
    specs: 'AC1200 · 1.2Gbps · 4 Antenli',
  },
  {
    id: 'alfa-trio-usb-wifi',
    title: 'Alfa & Trio USB Wi-Fi Adaptörleri',
    category: 'bilgisayar',
    subcategory: 'Ağ Ekipmanları',
    description:
      "Masaüstü veya Wi-Fi'ı bozuk bilgisayarlarınızı kablosuz ağa bağlayan, çekim gücü yüksek antenli USB Wi-Fi alıcılar.",
    specs: 'USB Alıcı · Harici Anten · Yüksek Çekim',
  },
  {
    id: 'qcell-adaptor-hoparlor',
    title: 'QCell Notebook Adaptörleri & Hoparlör',
    category: 'bilgisayar',
    subcategory: 'Bilgisayar Aksesuarları',
    description:
      'Dizüstü bilgisayarlarınız için yüksek kaliteli QCell şarj adaptörleri ve ofis/ev kullanımı için şık masaüstü hoparlör (Speaker) setleri.',
    specs: 'Notebook Adaptör · Masaüstü Speaker',
  },
  {
    id: 'everest-revenge-klavye',
    title: 'Everest & Revenge Oyuncu Klavyeleri',
    category: 'bilgisayar',
    subcategory: 'Bilgisayar Aksesuarları',
    description:
      'Oyun tutkunları ve ofis çalışanları için ergonomik tasarımlı, Türkçe Q tuş dizilimli kablolu klavye seçenekleri.',
    specs: 'Türkçe Q · Ergonomik · Kablolu',
  },
  {
    id: 'rgb-oyuncu-mouse',
    title: 'RGB Işıklı Oyuncu Mouse Serisi',
    category: 'bilgisayar',
    subcategory: 'Bilgisayar Aksesuarları',
    description:
      'Revenge Thunder, Stalker Warrior ve Hytech Eagle serisi; hassas sensörlü, ergonomik ve makro tuşlu gaming mouse çeşitleri.',
    specs: 'RGB · Makro Tuşlu · Hassas Sensör',
  },
  {
    id: 'kingnovo-everest-wireless-mouse',
    title: 'Kingnovo & Everest Kablosuz Mouse',
    category: 'bilgisayar',
    subcategory: 'Bilgisayar Aksesuarları',
    description:
      'Kablo karmaşasına son! Ofis ve günlük kullanım için sessiz tıklama özellikli, şık tasarımlı 2.4GHz kablosuz mouse seçenekleri.',
    specs: '2.4GHz Kablosuz · Sessiz Tıklama',
  },
  {
    id: 'blic-bgh4-kulaklik',
    title: 'Blic BGH4 RGB Profesyonel Oyuncu Kulaklığı',
    category: 'bilgisayar',
    subcategory: 'Bilgisayar Aksesuarları',
    description:
      'Oyunlarda ses kasmanızı sağlayan 7.1 Surround ses sistemi, RGB aydınlatma ve gürültü engelleyici mikrofonlu kulaküstü kulaklık.',
    specs: '7.1 Surround · RGB · Gürültü Engelleyici Mic',
  },
];
