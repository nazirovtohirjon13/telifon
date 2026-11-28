import { OrderStatus } from '../types';

export function formatUZS(amount: number): string {
  return `${new Intl.NumberFormat('uz-UZ').format(Math.round(amount)).replace(/,/g, ' ')} so'm`;
}

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function formatUzPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  let body = digits;
  if (body.startsWith('998')) {
    body = body.slice(3);
  }
  body = body.slice(0, 9);
  const parts = [
    body.slice(0, 2),
    body.slice(2, 5),
    body.slice(5, 7),
    body.slice(7, 9),
  ].filter(Boolean);
  if (parts.length === 0) return '+998 ';
  return `+998 ${parts.join(' ')}`;
}

export function detectCardNetwork(cardNumber: string): 'Uzcard' | 'Humo' | 'Visa' | 'Mastercard' | 'Bank kartasi' {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.startsWith('8600') || digits.startsWith('5614')) return 'Uzcard';
  if (digits.startsWith('9860')) return 'Humo';
  if (digits.startsWith('4')) return 'Visa';
  if (digits.startsWith('5') || digits.startsWith('2')) return 'Mastercard';
  return 'Bank kartasi';
}

export function formatDateTimeUz(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const months = [
    'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
    'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr',
  ];
  const day = date.getDate();
  const month = months[date.getMonth()];
  const hours = String(date.getHours()).padStart(2, '0');
  const mins = String(date.getMinutes()).padStart(2, '0');
  return `${day}-${month}, ${hours}:${mins}`;
}

export function generateOrderId(): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SM-${y}${m}-${rand}`;
}

export function getStatusMeta(status: OrderStatus): {
  label: string;
  shortDesc: string;
  toneClass: string;
} {
  switch (status) {
    case 'qabul_qilindi':
      return {
        label: 'Qabul qilindi',
        shortDesc: "Buyurtma tizimda ro'yxatga olindi",
        toneClass: 'text-[#1D4ED8]',
      };
    case 'tayyorlanmoqda':
      return {
        label: 'Tayyorlanmoqda',
        shortDesc: 'Omborda tekshirilib qadoqlanmoqda',
        toneClass: 'text-amber-700',
      };
    case 'yolda':
      return {
        label: "Yo'lda",
        shortDesc: 'Kuryer manzilingiz tomon harakatlanmoqda',
        toneClass: 'text-[#1D4ED8]',
      };
    case 'yetkazib_berildi':
      return {
        label: 'Yetkazib berildi',
        shortDesc: 'Xaridorga muvaffaqiyatli topshirildi',
        toneClass: 'text-emerald-700',
      };
    case 'bekor_qilindi':
      return {
        label: 'Bekor qilindi',
        shortDesc: 'Buyurtma xaridor tomonidan bekor qilindi',
        toneClass: 'text-rose-700',
      };
  }
}
