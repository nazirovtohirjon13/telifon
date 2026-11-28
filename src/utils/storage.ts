import { CartItem, Order, TrackingStep } from '../types';
import { DELIVERY_METHODS, SMARTPHONES } from '../data/phones';

const CART_STORAGE_KEY = 'sado_mobile_cart_v1';
const ORDERS_STORAGE_KEY = 'sado_mobile_orders_v1';

export function buildTrackingSteps(createdIso: string, activeStageIndex: number): TrackingStep[] {
  const baseTime = new Date(createdIso).getTime();
  const stageMeta: Array<{
    status: TrackingStep['status'];
    label: string;
    description: string;
    offsetMinutes: number;
  }> = [
    {
      status: 'qabul_qilindi',
      label: 'Buyurtma qabul qilindi',
      description: 'Buyurtma tizimda tasdiqlandi va navbatga qo‘yildi',
      offsetMinutes: 0,
    },
    {
      status: 'tayyorlanmoqda',
      label: 'Omborda tayyorlanmoqda',
      description: 'Qurilma IMEI tekshiruvidan o‘tkazilib xavfsiz qadoqlandi',
      offsetMinutes: 25,
    },
    {
      status: 'yolda',
      label: 'Kuryer yo‘lda',
      description: 'Buyurtma kuryerga topshirildi va manzilingizga yo‘l oldi',
      offsetMinutes: 65,
    },
    {
      status: 'yetkazib_berildi',
      label: 'Yetkazib berildi',
      description: 'Qurilma xaridorga topshirildi va kafolat faollashtirildi',
      offsetMinutes: 115,
    },
  ];

  return stageMeta.map((stage, idx) => ({
    status: stage.status,
    label: stage.label,
    description: stage.description,
    completedAt:
      idx <= activeStageIndex
        ? new Date(baseTime + stage.offsetMinutes * 60 * 1000).toISOString()
        : null,
  }));
}

function getInitialSeedOrders(): Order[] {
  const now = Date.now();
  const activeTime = new Date(now - 75 * 60 * 1000).toISOString();
  const completedTime = new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString();

  const phone1 = SMARTPHONES[0];
  const phone2 = SMARTPHONES[2];

  return [
    {
      id: 'SM-2611-8421',
      createdAt: activeTime,
      customerName: 'Azizbek Karimov',
      customerPhone: '+998 90 123 45 67',
      city: 'Toshkent',
      address: 'Yunusobod tumani, 11-mavze, 24-uy',
      deliveryMethod: DELIVERY_METHODS[0],
      paymentMethod: 'card',
      paymentLabel: 'Uzcard •••• 4812',
      paymentStatus: 'Tolangan',
      subtotal: phone1.basePrice,
      discount: 0,
      deliveryCost: 0,
      total: phone1.basePrice,
      status: 'yolda',
      courierName: 'Sardorbek T.',
      courierPhone: '+998 99 814 22 10',
      trackingHistory: buildTrackingSteps(activeTime, 2),
      items: [
        {
          key: `${phone1.id}-${phone1.colors[0].name}-256 GB`,
          phoneId: phone1.id,
          name: phone1.name,
          brand: phone1.brand,
          image: phone1.image,
          color: phone1.colors[0],
          storage: '256 GB',
          unitPrice: phone1.basePrice,
          quantity: 1,
        },
      ],
    },
    {
      id: 'SM-2611-6109',
      createdAt: completedTime,
      customerName: 'Azizbek Karimov',
      customerPhone: '+998 90 123 45 67',
      city: 'Toshkent',
      address: 'Chilonzor tumani, Qatortol ko‘chasi, 8-uy',
      deliveryMethod: DELIVERY_METHODS[2],
      paymentMethod: 'wallet',
      paymentLabel: 'Payme',
      paymentStatus: 'Tolangan',
      promoCode: 'SADO10',
      subtotal: phone2.basePrice,
      discount: Math.round(phone2.basePrice * 0.1),
      deliveryCost: 0,
      total: phone2.basePrice - Math.round(phone2.basePrice * 0.1),
      status: 'yetkazib_berildi',
      trackingHistory: buildTrackingSteps(completedTime, 3),
      items: [
        {
          key: `${phone2.id}-${phone2.colors[0].name}-256 GB`,
          phoneId: phone2.id,
          name: phone2.name,
          brand: phone2.brand,
          image: phone2.image,
          color: phone2.colors[0],
          storage: '256 GB',
          unitPrice: phone2.basePrice,
          quantity: 1,
        },
      ],
    },
  ];
}

export function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function loadOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      const seeded = getInitialSeedOrders();
      saveOrders(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return getInitialSeedOrders();
  }
}

export function saveOrders(orders: Order[]): void {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore quota errors cleanly
  }
}
