export type Brand = 'Apple' | 'Samsung' | 'Google' | 'Xiaomi';

export type PhoneColor = {
  name: string;
  hex: string;
};

export type StorageOption = {
  capacity: string;
  priceDelta: number;
};

export type PhoneSpecs = {
  display: string;
  processor: string;
  camera: string;
  battery: string;
  connectivity: string;
};

export interface Smartphone {
  id: string;
  brand: Brand;
  name: string;
  tagline: string;
  basePrice: number;
  image: string;
  categoryLabel: string;
  availability: 'Sotuvda mavjud' | 'Cheklangan seriya';
  warranty: string;
  colors: PhoneColor[];
  storages: StorageOption[];
  specs: PhoneSpecs;
  description: string;
}

export interface CartItem {
  key: string;
  phoneId: string;
  name: string;
  brand: Brand;
  image: string;
  color: PhoneColor;
  storage: string;
  unitPrice: number;
  quantity: number;
}

export type DeliveryMethodId = 'tashkent_express' | 'regional_courier' | 'store_pickup';

export interface DeliveryMethod {
  id: DeliveryMethodId;
  title: string;
  eta: string;
  cost: number;
}

export type PaymentMethodType = 'card' | 'wallet' | 'cod';
export type WalletProvider = 'Payme' | 'Click';

export type OrderStatus =
  | 'qabul_qilindi'
  | 'tayyorlanmoqda'
  | 'yolda'
  | 'yetkazib_berildi'
  | 'bekor_qilindi';

export interface TrackingStep {
  status: Exclude<OrderStatus, 'bekor_qilindi'>;
  label: string;
  description: string;
  completedAt: string | null;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethodType;
  paymentLabel: string;
  paymentStatus: 'Tolangan' | 'Yetkazib berganda';
  promoCode?: string;
  subtotal: number;
  discount: number;
  deliveryCost: number;
  total: number;
  status: OrderStatus;
  courierName?: string;
  courierPhone?: string;
  trackingHistory: TrackingStep[];
  items: CartItem[];
}
