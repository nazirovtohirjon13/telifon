import { DeliveryMethod, Smartphone } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_flagship_phone_1795845855077.jpg';

export const SMARTPHONES: Smartphone[] = [
  {
    id: 'iphone-16-pro-titanium',
    brand: 'Apple',
    name: 'iPhone 16 Pro Titanium',
    tagline: 'Grade 5 titan korpus va 4K 120 kadr ProRes kamera tizimi',
    basePrice: 16490000,
    image: '/src/assets/images/phone_titanium_pro_1795845856390.jpg',
    categoryLabel: 'Flagman · Apple',
    availability: 'Sotuvda mavjud',
    warranty: '12 oylik rasmiy IMEI kafolati',
    colors: [
      { name: 'Tabiiy Titan', hex: '#A59E94' },
      { name: 'Qora Titan', hex: '#232428' },
      { name: 'Qumrang Titan', hex: '#C7B49E' },
    ],
    storages: [
      { capacity: '256 GB', priceDelta: 0 },
      { capacity: '512 GB', priceDelta: 2600000 },
      { capacity: '1 TB', priceDelta: 5200000 },
    ],
    specs: {
      display: '6.3" Super Retina XDR LTPO 120Hz',
      processor: 'A18 Pro (3 nm, 6-yadro GPU)',
      camera: '48 MP asosiy + 48 MP keng + 5x Telefoto',
      battery: '3582 mAh · 27W tezkor / MagSafe',
      connectivity: '5G, Wi-Fi 7, USB-C 3.2, eSIM + Nano-SIM',
    },
    description:
      "Yengil va mustahkam Grade 5 titan ramkaga ega professional smartfon. Kamera boshqaruv tugmasi va studiya darajasidagi mikrofonlar bilan har bir kadrda aniqlikni ta'minlaydi.",
  },
  {
    id: 'galaxy-s25-ultra',
    brand: 'Samsung',
    name: 'Galaxy S25 Ultra',
    tagline: 'Integratsiyalangan S Pen va 200 MP optik zoom tizimi',
    basePrice: 15890000,
    image: '/src/assets/images/phone_obsidian_ultra_1795845855509.jpg',
    categoryLabel: 'Flagman · Samsung',
    availability: 'Sotuvda mavjud',
    warranty: '12 oylik rasmiy servis kafolati',
    colors: [
      { name: 'Obsidian Qora', hex: '#1B1D22' },
      { name: 'Titan Kulrang', hex: '#8E9196' },
      { name: 'Muz Moviy', hex: '#B9C8D9' },
    ],
    storages: [
      { capacity: '256 GB', priceDelta: 0 },
      { capacity: '512 GB', priceDelta: 1950000 },
      { capacity: '1 TB', priceDelta: 4300000 },
    ],
    specs: {
      display: '6.9" Dynamic AMOLED 2X Anti-Reflective 120Hz',
      processor: 'Snapdragon 8 Elite for Galaxy',
      camera: '200 MP asosiy + 50 MP 5x + 10 MP 3x',
      battery: '5000 mAh · 45W simli quvvatlash',
      connectivity: '5G, Wi-Fi 7, UWB, Dual SIM + eSIM',
    },
    description:
      "Quyosh nurida ham yaltiramaydigan Corning Gorilla Armor oynasi, aniq chizish va eslatmalar uchun S Pen qalami hamda kun bo'yi yetadigan 5000 mAh batareya.",
  },
  {
    id: 'pixel-9-pro-xl',
    brand: 'Google',
    name: 'Pixel 9 Pro Porcelain',
    tagline: 'Sof Android tajribasi va hisoblash fotografiyasining choʻqqisi',
    basePrice: 12950000,
    image: '/src/assets/images/phone_porcelain_visor_1795845856072.jpg',
    categoryLabel: 'Kamera Flagmani · Google',
    availability: 'Sotuvda mavjud',
    warranty: '12 oylik doʻkon kafolati',
    colors: [
      { name: 'Chinni Oq', hex: '#F1EFEA' },
      { name: 'Grafit Qora', hex: '#26282C' },
      { name: 'Tosh Kulrang', hex: '#989993' },
    ],
    storages: [
      { capacity: '256 GB', priceDelta: 0 },
      { capacity: '512 GB', priceDelta: 1700000 },
    ],
    specs: {
      display: '6.8" Super Actua LTPO OLED 3000 nit',
      processor: 'Google Tensor G4 · Titan M2',
      camera: '50 MP Octa PD + 48 MP 5x Super Res Zoom',
      battery: '5060 mAh · 37W tezkor quvvatlash',
      connectivity: '5G, Wi-Fi 7, Bluetooth 5.3, eSIM',
    },
    description:
      "Ipakdek silliq mat oyna va sayqallangan alyuminiy kamera paneli. Tungi suratga olishda tabiiy ranglar va 7 yillik tizim yangilanishlari bilan uzoq muddatli ishonchlilik.",
  },
  {
    id: 'xiaomi-15-ultra-ceramic',
    brand: 'Xiaomi',
    name: 'Xiaomi 15 Ultra Ceramic',
    tagline: '1 dyuymli Summilux optik sensor va keramik korpus',
    basePrice: 13490000,
    image: '/src/assets/images/phone_ceramic_optics_1795845856574.jpg',
    categoryLabel: 'Optika Seriyasi · Xiaomi',
    availability: 'Sotuvda mavjud',
    warranty: '12 oylik rasmiy kafolat',
    colors: [
      { name: 'Keramik Koʻmir', hex: '#2F3638' },
      { name: 'Kumush Oq', hex: '#E5E7EB' },
    ],
    storages: [
      { capacity: '256 GB', priceDelta: 0 },
      { capacity: '512 GB', priceDelta: 1500000 },
      { capacity: '1 TB', priceDelta: 3400000 },
    ],
    specs: {
      display: '6.73" WQHD+ AMOLED 1-120Hz 3200 nit',
      processor: 'Snapdragon 8 Elite (3 nm)',
      camera: '50 MP 1" sensor + 200 MP Periskop 4.3x',
      battery: '5410 mAh · 90W HyperCharge',
      connectivity: '5G, Wi-Fi 7, IR Blaster, Dual Nano-SIM',
    },
    description:
      "Professional fotokamera ergonomikasini eslatuvchi keramik orqa panel va 200 megapikselli periskop linza. 90W quvvatlash bilan 35 daqiqada to'liq quvvat oladi.",
  },
  {
    id: 'galaxy-z-fold6-studio',
    brand: 'Samsung',
    name: 'Galaxy Z Fold 6 Studio',
    tagline: 'Choʻntakdagi 7.6 dyuymli ish stantsiyasi va yupqa sharnir',
    basePrice: 19950000,
    image: '/src/assets/images/phone_fold_studio_1795845857393.jpg',
    categoryLabel: 'Bukiluvchi · Samsung',
    availability: 'Cheklangan seriya',
    warranty: '12 oylik rasmiy kafolat + 1x ekran himoyasi',
    colors: [
      { name: 'Soya Kulrang', hex: '#4B5056' },
      { name: 'Tungi Koʻk', hex: '#1E293B' },
    ],
    storages: [
      { capacity: '256 GB', priceDelta: 0 },
      { capacity: '512 GB', priceDelta: 2200000 },
    ],
    specs: {
      display: '7.6" ichki + 6.3" tashqi Dynamic AMOLED 2X',
      processor: 'Snapdragon 8 Gen 3 for Galaxy',
      camera: '50 MP OIS + 12 MP keng + 10 MP 3x',
      battery: '4400 mAh · Dual-Cell muvozanatli tizim',
      connectivity: '5G, Wi-Fi 6E, IP48 chang va suv himoyasi',
    },
    description:
      "Atigi 239 gramm vazn va ikki tomonlama Armor Aluminum sharnir. Hujjatlar bilan ishlash, ko'p oynali rejim va katta ekranda kino tomosha qilish uchun yaratilgan.",
  },
  {
    id: 'iphone-16-pro-max-obsidian',
    brand: 'Apple',
    name: 'iPhone 16 Pro Max',
    tagline: '6.9 dyuymli eng katta Super Retina displey va rekord avtonomlik',
    basePrice: 18790000,
    image: '/src/assets/images/hero_flagship_phone_1795845855077.jpg',
    categoryLabel: 'Max Flagman · Apple',
    availability: 'Sotuvda mavjud',
    warranty: '12 oylik rasmiy IMEI kafolati',
    colors: [
      { name: 'Qora Titan', hex: '#1F2124' },
      { name: 'Tabiiy Titan', hex: '#9D978E' },
    ],
    storages: [
      { capacity: '256 GB', priceDelta: 0 },
      { capacity: '512 GB', priceDelta: 2700000 },
      { capacity: '1 TB', priceDelta: 5400000 },
    ],
    specs: {
      display: '6.9" Super Retina XDR ProMotion 120Hz',
      processor: 'A18 Pro · 16-yadro Neural Engine',
      camera: '48 MP Fusion + 5x Tetraprism Telefoto',
      battery: '4685 mAh · 33 soatgacha video ijro',
      connectivity: '5G, Wi-Fi 7, MagSafe 25W, eSIM + Nano-SIM',
    },
    description:
      "Eng yuqori avtonomlik va maksimal ekran maydonini qadrlaydigan foydalanuvchilar uchun. Bir quvvatlashda ikki kungacha barqaror ishlash va kinematografik video imkoniyati.",
  },
];

export const DELIVERY_METHODS: DeliveryMethod[] = [
  {
    id: 'tashkent_express',
    title: 'Toshkent bo‘ylab tezkor kuryer',
    eta: '2 soat ichida bepul yetkazib berish',
    cost: 0,
  },
  {
    id: 'regional_courier',
    title: 'Viloyatlar bo‘ylab BTS / Express pochta',
    eta: '24–48 soat ichida manzilgacha',
    cost: 45000,
  },
  {
    id: 'store_pickup',
    title: 'Toshkent markaziy do‘kondan olib ketish',
    eta: 'Bugun 10:00 – 21:00 (Amir Temur shoh ko‘chasi, 42)',
    cost: 0,
  },
];
