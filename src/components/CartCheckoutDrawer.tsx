import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import {
  CartItem,
  DeliveryMethodId,
  Order,
  PaymentMethodType,
  WalletProvider,
} from '../types';
import { DELIVERY_METHODS } from '../data/phones';
import {
  detectCardNetwork,
  formatCardNumber,
  formatExpiry,
  formatUZS,
  formatUzPhone,
  generateOrderId,
} from '../utils/format';
import { buildTrackingSteps } from '../utils/storage';
import { PhoneImage } from './PhoneImage';

type DrawerView = 'cart' | 'checkout' | 'success';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  initialView?: DrawerView;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onOrderCreated: (order: Order) => void;
  onGoToOrderTracker: (orderId: string) => void;
}

export function CartCheckoutDrawer({
  isOpen,
  initialView = 'cart',
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onOrderCreated,
  onGoToOrderTracker,
}: CartCheckoutDrawerProps) {
  const [view, setView] = useState<DrawerView>(initialView);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');

  // Customer & Delivery state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+998 ');
  const [city, setCity] = useState('Toshkent');
  const [address, setAddress] = useState('');
  const [deliveryId, setDeliveryId] = useState<DeliveryMethodId>('tashkent_express');

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [walletProvider, setWalletProvider] = useState<WalletProvider>('Payme');
  const [walletPhone, setWalletPhone] = useState('+998 ');

  const [formError, setFormError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (isOpen) {
      setView(initialView);
      setFormError('');
    }
  }, [isOpen, initialView]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isProcessing) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, isProcessing, onClose]);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discount = appliedPromo === 'SADO10' ? Math.round(subtotal * 0.1) : 0;
  const selectedDelivery =
    DELIVERY_METHODS.find((m) => m.id === deliveryId) || DELIVERY_METHODS[0];
  const deliveryCost = cart.length > 0 ? selectedDelivery.cost : 0;
  const total = Math.max(0, subtotal - discount + deliveryCost);

  const cardNetwork = detectCardNetwork(cardNumber);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'SADO10') {
      setAppliedPromo('SADO10');
      setPromoError('');
    } else {
      setPromoError('Noto‘g‘ri promokod. Mavjud kod: SADO10');
    }
  };

  const validateAndPay = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (cart.length === 0) {
      setFormError('Savatingiz bo‘sh.');
      return;
    }

    if (customerName.trim().length < 3) {
      setFormError('Iltimos, to‘liq ism va familiyangizni kiriting.');
      return;
    }

    const phoneDigits = customerPhone.replace(/\D/g, '');
    if (phoneDigits.length < 12) {
      setFormError('Telefon raqamini to‘liq kiriting (+998 XX XXX XX XX).');
      return;
    }

    if (deliveryId !== 'store_pickup' && address.trim().length < 5) {
      setFormError('Yetkazib berish manzilini aniqroq kiriting.');
      return;
    }

    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16) {
        setFormError('16 xonali karta raqamini to‘liq kiriting.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setFormError('Karta amal qilish muddatini OO/YY formatida kiriting.');
        return;
      }
      const isLocalUzCard = cardNetwork === 'Uzcard' || cardNetwork === 'Humo';
      if (!isLocalUzCard && cardCvv.replace(/\D/g, '').length < 3) {
        setFormError('Visa / Mastercard uchun 3 xonali CVV kodni kiriting.');
        return;
      }
    }

    if (paymentMethod === 'wallet') {
      const walletDigits = walletPhone.replace(/\D/g, '');
      if (walletDigits.length < 12) {
        setFormError(`${walletProvider} hisobiga ulangan telefon raqamini kiriting.`);
        return;
      }
    }

    setIsProcessing(true);

    setTimeout(() => {
      const nowIso = new Date().toISOString();
      const cardDigits = cardNumber.replace(/\D/g, '');
      const last4 = cardDigits.slice(-4);

      let paymentLabel = 'Qabul qilganda naqd / karta';
      let paymentStatus: Order['paymentStatus'] = 'Yetkazib berganda';

      if (paymentMethod === 'card') {
        paymentLabel = `${cardNetwork} •••• ${last4}`;
        paymentStatus = 'Tolangan';
      } else if (paymentMethod === 'wallet') {
        paymentLabel = `${walletProvider} (${walletPhone.trim()})`;
        paymentStatus = 'Tolangan';
      }

      const newOrder: Order = {
        id: generateOrderId(),
        createdAt: nowIso,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        city,
        address:
          deliveryId === 'store_pickup'
            ? 'Amir Temur shoh ko‘chasi, 42 (Markaziy do‘kon)'
            : address.trim(),
        deliveryMethod: selectedDelivery,
        paymentMethod,
        paymentLabel,
        paymentStatus,
        promoCode: appliedPromo || undefined,
        subtotal,
        discount,
        deliveryCost,
        total,
        status: 'qabul_qilindi',
        trackingHistory: buildTrackingSteps(nowIso, 0),
        items: cart.map((item) => ({ ...item })),
      };

      setIsProcessing(false);
      setCreatedOrder(newOrder);
      onOrderCreated(newOrder);
      setView('success');
    }, 850);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Savat va to‘lov oynasi"
      onClick={() => !isProcessing && onClose()}
    >
      <div
        className="w-full max-w-xl h-full bg-white shadow-2xl flex flex-col justify-between overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar of Drawer */}
        <div className="px-5 sm:px-6 h-16 border-b border-black/[0.08] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            {view === 'checkout' && (
              <button
                type="button"
                onClick={() => setView('cart')}
                disabled={isProcessing}
                aria-label="Savatga qaytish"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-black/10 text-[#111318] hover:bg-[#F3F4F6] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-bold text-[#111318]">
              {view === 'cart' && 'Xarid savati'}
              {view === 'checkout' && 'To‘lov va yetkazib berish'}
              {view === 'success' && 'Buyurtma tasdiqlandi'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            aria-label="Yopish"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#F3F4F6] text-[#111318] hover:bg-[#E5E7EB] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">
          {view === 'cart' && (
            <>
              {cart.length === 0 ? (
                <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center py-12">
                  <div className="w-14 h-14 rounded-2xl bg-[#F3F4F6] flex items-center justify-center text-[#6B7280] mb-4">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#111318]">
                    Savatingiz hozircha bo‘sh
                  </h3>
                  <p className="mt-1.5 text-sm text-[#6B7280] max-w-xs">
                    Katalogdan o‘zingizga mos flagman smartfonni tanlab savatga qo‘shing.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 h-10 px-5 rounded-lg bg-[#111318] text-white text-sm font-medium hover:bg-[#1D4ED8] transition-colors"
                  >
                    Katalogga o‘tish
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  <ul className="divide-y divide-black/[0.08]">
                    {cart.map((item) => (
                      <li key={item.key} className="py-4 first:pt-0 flex gap-4">
                        <div className="w-20 h-20 rounded-xl bg-[#F3F4F6] overflow-hidden shrink-0">
                          <PhoneImage
                            src={item.image}
                            alt={item.name}
                            title={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="font-display text-sm font-semibold text-[#111318] truncate">
                                {item.name}
                              </h3>
                              <p className="mt-0.5 text-xs text-[#6B7280]">
                                {item.color.name} · {item.storage}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`${item.name} ni o‘chirish`}
                              className="p-1.5 text-[#6B7280] hover:text-rose-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-3">
                            <div className="inline-flex items-center border border-black/10 rounded-lg bg-[#F8F9FA]">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                aria-label="Kamaytirish"
                                className="w-8 h-8 inline-flex items-center justify-center text-[#111318] hover:bg-black/5 rounded-l-lg"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label="Ko‘paytirish"
                                className="w-8 h-8 inline-flex items-center justify-center text-[#111318] hover:bg-black/5 rounded-r-lg"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <span className="font-mono text-sm font-semibold text-[#111318] tabular-nums">
                              {formatUZS(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Promo code */}
                  <div className="pt-4 border-t border-black/[0.08]">
                    <label
                      htmlFor="promo-code-input"
                      className="block text-xs font-medium text-[#4B5563]"
                    >
                      Promokod (10% chegirma uchun: <span className="font-mono font-semibold text-[#111318]">SADO10</span>)
                    </label>
                    <div className="mt-2 flex gap-2">
                      <input
                        id="promo-code-input"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Masalan: SADO10"
                        className="flex-1 h-10 px-3 rounded-lg border border-black/15 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="h-10 px-4 rounded-lg border border-black/15 bg-white text-sm font-medium text-[#111318] hover:bg-[#F3F4F6] transition-colors whitespace-nowrap"
                      >
                        Qo‘llash
                      </button>
                    </div>
                    {promoError && <p className="mt-1.5 text-xs text-rose-600">{promoError}</p>}
                    {appliedPromo && (
                      <p className="mt-1.5 text-xs text-emerald-700 font-medium">
                        {appliedPromo} faollashtirildi — {formatUZS(discount)} tejaldi.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {view === 'checkout' && (
            <form id="checkout-form" onSubmit={validateAndPay} className="space-y-6">
              {/* Step 1: Buyer details */}
              <div>
                <h3 className="font-display text-sm font-semibold text-[#111318]">
                  1. Xaridor ma’lumotlari
                </h3>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="buyer-name" className="block text-xs font-medium text-[#4B5563] mb-1">
                      Ism va familiya
                    </label>
                    <input
                      id="buyer-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Azizbek Karimov"
                      className="w-full h-10 px-3 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label htmlFor="buyer-phone" className="block text-xs font-medium text-[#4B5563] mb-1">
                      Telefon raqami
                    </label>
                    <input
                      id="buyer-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(formatUzPhone(e.target.value))}
                      placeholder="+998 90 123 45 67"
                      className="w-full h-10 px-3 rounded-lg border border-black/15 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Delivery method */}
              <div className="pt-5 border-t border-black/[0.08]">
                <h3 className="font-display text-sm font-semibold text-[#111318]">
                  2. Yetkazib berish usuli
                </h3>
                <div className="mt-3 space-y-2">
                  {DELIVERY_METHODS.map((method) => {
                    const active = method.id === deliveryId;
                    return (
                      <label
                        key={method.id}
                        className={`flex items-start justify-between gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                          active
                            ? 'border-[#1D4ED8] bg-[#EFF6FF]/60'
                            : 'border-black/10 hover:border-black/25'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <input
                            type="radio"
                            name="deliveryMethod"
                            checked={active}
                            onChange={() => setDeliveryId(method.id)}
                            className="mt-1 accent-[#1D4ED8]"
                          />
                          <div>
                            <p className="text-sm font-medium text-[#111318]">{method.title}</p>
                            <p className="text-xs text-[#6B7280] mt-0.5">{method.eta}</p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#111318] whitespace-nowrap tabular-nums">
                          {method.cost === 0 ? 'Bepul' : formatUZS(method.cost)}
                        </span>
                      </label>
                    );
                  })}
                </div>

                {deliveryId !== 'store_pickup' && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="buyer-city" className="block text-xs font-medium text-[#4B5563] mb-1">
                        Shahar / Viloyat
                      </label>
                      <select
                        id="buyer-city"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-black/15 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                      >
                        <option value="Toshkent">Toshkent</option>
                        <option value="Samarqand">Samarqand</option>
                        <option value="Buxoro">Buxoro</option>
                        <option value="Farg‘ona">Farg‘ona</option>
                        <option value="Namangan">Namangan</option>
                        <option value="Andijon">Andijon</option>
                        <option value="Xorazm">Xorazm</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="buyer-address" className="block text-xs font-medium text-[#4B5563] mb-1">
                        Ko‘cha, uy va mo‘ljal
                      </label>
                      <input
                        id="buyer-address"
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Yunusobod tumani, 11-mavze, 24-uy"
                        className="w-full h-10 px-3 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Step 3: Payment System */}
              <div className="pt-5 border-t border-black/[0.08]">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-semibold text-[#111318]">
                    3. To‘lov tizimi
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs text-[#6B7280]">
                    <Lock className="w-3.5 h-3.5" />
                    Himoyalangan to‘lov
                  </span>
                </div>

                {/* Payment Method Tabs */}
                <div className="mt-3 grid grid-cols-3 gap-2 p-1 bg-[#F3F4F6] rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`flex items-center justify-center gap-1.5 h-10 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      paymentMethod === 'card'
                        ? 'bg-white text-[#111318] shadow-xs'
                        : 'text-[#4B5563] hover:text-[#111318]'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5 shrink-0" />
                    <span>Karta orqali</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('wallet')}
                    className={`flex items-center justify-center gap-1.5 h-10 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      paymentMethod === 'wallet'
                        ? 'bg-white text-[#111318] shadow-xs'
                        : 'text-[#4B5563] hover:text-[#111318]'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5 shrink-0" />
                    <span>Payme / Click</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`flex items-center justify-center gap-1.5 h-10 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      paymentMethod === 'cod'
                        ? 'bg-white text-[#111318] shadow-xs'
                        : 'text-[#4B5563] hover:text-[#111318]'
                    }`}
                  >
                    <Banknote className="w-3.5 h-3.5 shrink-0" />
                    <span>Qabulda</span>
                  </button>
                </div>

                {/* Card Payment Fields */}
                {paymentMethod === 'card' && (
                  <div className="mt-4 p-4 rounded-xl bg-[#F8F9FA] border border-black/[0.08] space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#6B7280]">
                      <span>Uzcard, Humo, Visa va Mastercard qabul qilinadi</span>
                      <span className="font-mono font-semibold text-[#1D4ED8]">{cardNetwork}</span>
                    </div>

                    <div>
                      <label htmlFor="card-number" className="block text-xs font-medium text-[#4B5563] mb-1">
                        Karta raqami
                      </label>
                      <input
                        id="card-number"
                        type="text"
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="8600 0000 0000 0000"
                        className="w-full h-10 px-3 rounded-lg border border-black/15 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="card-expiry" className="block text-xs font-medium text-[#4B5563] mb-1">
                          Amal qilish muddati
                        </label>
                        <input
                          id="card-expiry"
                          type="text"
                          inputMode="numeric"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                          placeholder="12/28"
                          className="w-full h-10 px-3 rounded-lg border border-black/15 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                        />
                      </div>

                      {cardNetwork === 'Uzcard' || cardNetwork === 'Humo' ? (
                        <div>
                          <label htmlFor="card-holder" className="block text-xs font-medium text-[#4B5563] mb-1">
                            Karta egasi (ixtiyoriy)
                          </label>
                          <input
                            id="card-holder"
                            type="text"
                            value={cardHolder}
                            onChange={(e) => setCardHolder(e.target.value)}
                            placeholder="AZIZBEK KARIMOV"
                            className="w-full h-10 px-3 rounded-lg border border-black/15 bg-white text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                          />
                        </div>
                      ) : (
                        <div>
                          <label htmlFor="card-cvv" className="block text-xs font-medium text-[#4B5563] mb-1">
                            CVV / CVC
                          </label>
                          <input
                            id="card-cvv"
                            type="password"
                            inputMode="numeric"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                            placeholder="•••"
                            className="w-full h-10 px-3 rounded-lg border border-black/15 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Payme / Click Wallet */}
                {paymentMethod === 'wallet' && (
                  <div className="mt-4 p-4 rounded-xl bg-[#F8F9FA] border border-black/[0.08] space-y-3">
                    <div className="grid grid-cols-2 gap-2.5">
                      {(['Payme', 'Click'] as WalletProvider[]).map((provider) => (
                        <button
                          key={provider}
                          type="button"
                          onClick={() => setWalletProvider(provider)}
                          className={`h-11 rounded-lg border text-sm font-semibold transition-colors ${
                            walletProvider === provider
                              ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                              : 'border-black/10 bg-white text-[#111318] hover:border-black/25'
                          }`}
                        >
                          {provider}
                        </button>
                      ))}
                    </div>

                    <div>
                      <label htmlFor="wallet-phone" className="block text-xs font-medium text-[#4B5563] mb-1">
                        {walletProvider} hisobingizdagi telefon raqami
                      </label>
                      <input
                        id="wallet-phone"
                        type="tel"
                        value={walletPhone}
                        onChange={(e) => setWalletPhone(formatUzPhone(e.target.value))}
                        placeholder="+998 90 123 45 67"
                        className="w-full h-10 px-3 rounded-lg border border-black/15 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                      />
                      <p className="mt-1.5 text-xs text-[#6B7280]">
                        Tasdiqlash bosilganda {walletProvider} ilovasi orqali tezkor hisob-faktura rasmiylashtiriladi.
                      </p>
                    </div>
                  </div>
                )}

                {/* Cash on Delivery */}
                {paymentMethod === 'cod' && (
                  <div className="mt-4 p-4 rounded-xl bg-[#F8F9FA] border border-black/[0.08] text-xs text-[#4B5563] space-y-1.5">
                    <p className="font-medium text-[#111318]">
                      Buyurtmani qabul qilish vaqtida to‘lash
                    </p>
                    <p>
                      Qurilmani kuryerdan tekshirib olganingizdan so‘ng naqd pulda yoki ko‘chma terminal (Uzcard / Humo) orqali to‘lashingiz mumkin.
                    </p>
                  </div>
                )}
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700"
                >
                  {formError}
                </div>
              )}
            </form>
          )}

          {view === 'success' && createdOrder && (
            <div className="py-6 space-y-6">
              <div className="text-center">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-[#111318]">
                  Buyurtma #{createdOrder.id} tasdiqlandi
                </h3>
                <p className="mt-1.5 text-sm text-[#4B5563]">
                  Xaridingiz uchun rahmat, {createdOrder.customerName}. Buyurtma hozirda tayyorlanish navbatida.
                </p>
              </div>

              <div className="rounded-xl border border-black/[0.08] bg-[#F8F9FA] p-4 space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">To‘lov usuli</span>
                  <span className="font-medium text-[#111318]">{createdOrder.paymentLabel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">To‘lov holati</span>
                  <span className="font-medium text-emerald-700">
                    {createdOrder.paymentStatus === 'Tolangan' ? 'To‘langan' : 'Yetkazib berganda'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Yetkazib berish</span>
                  <span className="font-medium text-[#111318]">{createdOrder.deliveryMethod.title}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-black/[0.08] text-sm">
                  <span className="font-semibold text-[#111318]">Jami summa</span>
                  <span className="font-mono font-bold text-[#111318] tabular-nums">
                    {formatUZS(createdOrder.total)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onGoToOrderTracker(createdOrder.id);
                    onClose();
                  }}
                  className="w-full h-11 rounded-lg bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Buyurtma holatini kuzatish</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full h-11 rounded-lg border border-black/15 bg-white text-sm font-medium text-[#111318] hover:bg-[#F3F4F6] transition-colors"
                >
                  Xaridni davom ettirish
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer Summary for Cart & Checkout */}
        {view !== 'success' && cart.length > 0 && (
          <div className="px-5 sm:px-6 py-4 border-t border-black/[0.08] bg-[#F8F9FA] shrink-0 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#4B5563]">
                <span>Mahsulotlar qiymati</span>
                <span className="font-mono tabular-nums">{formatUZS(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Chegirma ({appliedPromo})</span>
                  <span className="font-mono tabular-nums">−{formatUZS(discount)}</span>
                </div>
              )}
              {view === 'checkout' && (
                <div className="flex justify-between text-[#4B5563]">
                  <span>Yetkazib berish</span>
                  <span className="font-mono tabular-nums">
                    {deliveryCost === 0 ? 'Bepul' : formatUZS(deliveryCost)}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-black/[0.08]">
                <span className="text-sm font-semibold text-[#111318]">Jami to‘lov</span>
                <span className="font-mono text-base font-bold text-[#111318] tabular-nums">
                  {formatUZS(view === 'cart' ? Math.max(0, subtotal - discount) : total)}
                </span>
              </div>
            </div>

            {view === 'cart' ? (
              <button
                type="button"
                onClick={() => setView('checkout')}
                className="w-full h-11 rounded-lg bg-[#111318] text-white text-sm font-medium hover:bg-[#1D4ED8] transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>To‘lovga o‘tish</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={isProcessing}
                className="w-full h-11 rounded-lg bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2"
              >
                {isProcessing
                  ? 'To‘lov tekshirilmoqda...'
                  : paymentMethod === 'cod'
                    ? `Buyurtmani tasdiqlash · ${formatUZS(total)}`
                    : `To‘lovni amalga oshirish · ${formatUZS(total)}`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
