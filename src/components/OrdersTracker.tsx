import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Phone,
  Printer,
  RotateCcw,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { formatDateTimeUz, formatUZS, getStatusMeta } from '../utils/format';
import { PhoneImage } from './PhoneImage';

interface OrdersTrackerProps {
  orders: Order[];
  highlightedOrderId: string | null;
  onConfirmReceived: (orderId: string) => void;
  onCancelOrder: (orderId: string) => void;
  onReorder: (order: Order) => void;
  onBackToStore: () => void;
}

type StatusFilter = 'all' | 'active' | 'delivered' | 'cancelled';

export function OrdersTracker({
  orders,
  highlightedOrderId,
  onConfirmReceived,
  onCancelOrder,
  onReorder,
  onBackToStore,
}: OrdersTrackerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(
    highlightedOrderId || orders[0]?.id || null
  );
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  const filteredOrders = orders.filter((order) => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' &&
        (order.status === 'qabul_qilindi' ||
          order.status === 'tayyorlanmoqda' ||
          order.status === 'yolda')) ||
      (filter === 'delivered' && order.status === 'yetkazib_berildi') ||
      (filter === 'cancelled' && order.status === 'bekor_qilindi');

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      order.id.toLowerCase().includes(q) ||
      order.customerPhone.toLowerCase().includes(q) ||
      order.items.some((item) => item.name.toLowerCase().includes(q));

    return matchesFilter && matchesSearch;
  });

  const renderStageIcon = (stepStatus: Exclude<OrderStatus, 'bekor_qilindi'>, done: boolean) => {
    const base = done ? 'text-white' : 'text-[#6B7280]';
    switch (stepStatus) {
      case 'qabul_qilindi':
        return <Clock className={`w-4 h-4 ${base}`} />;
      case 'tayyorlanmoqda':
        return <Package className={`w-4 h-4 ${base}`} />;
      case 'yolda':
        return <Truck className={`w-4 h-4 ${base}`} />;
      case 'yetkazib_berildi':
        return <Check className={`w-4 h-4 ${base}`} />;
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-black/[0.08]">
        <div>
          <p className="text-xs font-medium text-[#6B7280]">Xaridor kabineti · Real vaqtda kuzatuv</p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111318]">
            Buyurtmalar tarixi va holati
          </h1>
          <p className="mt-2 text-sm text-[#4B5563] max-w-2xl">
            Barcha xaridlaringiz, to‘lov cheklari va kuryer yetkazib berish bosqichlarini yagona oynada kuzatib boring.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buyurtma ID (SM-...) yoki model"
              aria-label="Buyurtma bo‘yicha qidirish"
              className="w-full h-10 pl-10 pr-3 rounded-lg border border-black/15 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <button
            type="button"
            onClick={onBackToStore}
            className="h-10 px-4 rounded-lg border border-black/15 bg-white text-sm font-medium text-[#111318] hover:bg-[#F3F4F6] transition-colors whitespace-nowrap shrink-0"
          >
            Katalogga qaytish
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EAECEF] rounded-xl">
          {(
            [
              { id: 'all', label: `Barchasi (${orders.length})` },
              {
                id: 'active',
                label: `Faol (${orders.filter((o) => o.status !== 'yetkazib_berildi' && o.status !== 'bekor_qilindi').length})`,
              },
              {
                id: 'delivered',
                label: `Yetkazib berildi (${orders.filter((o) => o.status === 'yetkazib_berildi').length})`,
              },
              {
                id: 'cancelled',
                label: `Bekor qilingan (${orders.filter((o) => o.status === 'bekor_qilindi').length})`,
              },
            ] as Array<{ id: StatusFilter; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`h-9 px-3.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white text-[#111318] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111318]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-[#6B7280] tabular-nums">
          Ko‘rsatilmoqda: {filteredOrders.length} ta buyurtma
        </span>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-black/[0.08] bg-white p-10 text-center">
          <Package className="w-8 h-8 text-[#6B7280] mx-auto mb-3" />
          <h2 className="font-display text-lg font-semibold text-[#111318]">
            Mos buyurtmalar topilmadi
          </h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            Qidiruv so‘zini o‘zgartiring yoki katalogdan yangi smartfon buyurtma qiling.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const statusMeta = getStatusMeta(order.status);
            const canCancel =
              order.status === 'qabul_qilindi' || order.status === 'tayyorlanmoqda';
            const canConfirmDelivered = order.status === 'yolda';

            return (
              <article
                key={order.id}
                className="rounded-2xl border border-black/[0.08] bg-white overflow-hidden transition-shadow hover:shadow-sm"
              >
                {/* Order Summary Row */}
                <button
                  type="button"
                  onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                  aria-expanded={isExpanded}
                  className="w-full text-left px-5 sm:px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FAFAFB] transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span className="font-mono text-sm font-bold text-[#111318]">
                        #{order.id}
                      </span>
                      <span aria-hidden="true" className="text-[#9CA3AF]">·</span>
                      <span className="text-xs text-[#6B7280]">
                        {formatDateTimeUz(order.createdAt)}
                      </span>
                      <span aria-hidden="true" className="text-[#9CA3AF]">·</span>
                      <span className={`text-xs font-semibold ${statusMeta.toneClass}`}>
                        {statusMeta.label}
                      </span>
                    </div>
                    <p className="text-sm text-[#4B5563]">
                      {order.items.map((i) => `${i.name} (${i.storage})`).join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-6">
                    <div className="text-left md:text-right">
                      <p className="text-xs text-[#6B7280]">{order.paymentLabel}</p>
                      <p className="font-mono text-base font-bold text-[#111318] tabular-nums">
                        {formatUZS(order.total)}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[#1D4ED8] whitespace-nowrap">
                      {isExpanded ? 'Yopish' : 'Kuzatish'}
                    </span>
                  </div>
                </button>

                {/* Expanded Tracking & Details */}
                {isExpanded && (
                  <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-black/[0.06] space-y-6">
                    {/* 4-Stage Visual Tracker */}
                    {order.status === 'bekor_qilindi' ? (
                      <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">
                        <XCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-rose-800">
                            Buyurtma bekor qilingan
                          </p>
                          <p className="text-xs text-rose-700 mt-0.5">
                            Agar onlayn karta orqali to‘lov qilingan bo‘lsa, mablag‘ 1–3 ish kunida kartangizga qaytariladi.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-2">
                        <h3 className="text-xs font-semibold text-[#111318] mb-4">
                          Yetkazib berish bosqichlari
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                          {order.trackingHistory.map((step, index) => {
                            const done = Boolean(step.completedAt);
                            return (
                              <div key={step.status} className="relative flex sm:flex-col gap-3 sm:gap-2.5">
                                <div className="flex sm:items-center gap-3">
                                  <div
                                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                      done ? 'bg-[#1D4ED8]' : 'bg-[#F3F4F6] border border-black/10'
                                    }`}
                                  >
                                    {renderStageIcon(step.status, done)}
                                  </div>
                                  {index < order.trackingHistory.length - 1 && (
                                    <div
                                      className={`hidden sm:block h-0.5 flex-1 ${
                                        order.trackingHistory[index + 1].completedAt
                                          ? 'bg-[#1D4ED8]'
                                          : 'bg-black/10'
                                      }`}
                                    />
                                  )}
                                </div>
                                <div>
                                  <p
                                    className={`text-xs font-semibold ${
                                      done ? 'text-[#111318]' : 'text-[#6B7280]'
                                    }`}
                                  >
                                    {step.label}
                                  </p>
                                  <p className="text-xs text-[#6B7280] mt-0.5 leading-relaxed">
                                    {step.description}
                                  </p>
                                  {step.completedAt && (
                                    <p className="font-mono text-[11px] text-[#1D4ED8] mt-1 tabular-nums">
                                      {formatDateTimeUz(step.completedAt)}
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Delivery & Courier + Items Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-black/[0.06]">
                      {/* Items */}
                      <div className="lg:col-span-7 space-y-3">
                        <h4 className="text-xs font-semibold text-[#111318]">
                          Buyurtma tarkibi
                        </h4>
                        <div className="divide-y divide-black/[0.06] border border-black/[0.08] rounded-xl px-4">
                          {order.items.map((item) => (
                            <div key={item.key} className="py-3 flex items-center gap-3.5">
                              <div className="w-14 h-14 rounded-lg bg-[#F3F4F6] overflow-hidden shrink-0">
                                <PhoneImage
                                  src={item.image}
                                  alt={item.name}
                                  title={item.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-[#111318] truncate">
                                  {item.name}
                                </p>
                                <p className="text-xs text-[#6B7280]">
                                  {item.color.name} · {item.storage} · {item.quantity} dona
                                </p>
                              </div>
                              <span className="font-mono text-xs font-semibold text-[#111318] tabular-nums whitespace-nowrap">
                                {formatUZS(item.unitPrice * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Address & Payment summary */}
                      <div className="lg:col-span-5 space-y-3">
                        <h4 className="text-xs font-semibold text-[#111318]">
                          Manzil va kuryer ma’lumotlari
                        </h4>
                        <div className="p-4 rounded-xl bg-[#F8F9FA] border border-black/[0.08] space-y-2.5 text-xs">
                          <div className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-[#6B7280] shrink-0 mt-0.5" />
                            <div>
                              <p className="font-medium text-[#111318]">{order.city}</p>
                              <p className="text-[#4B5563] mt-0.5">{order.address}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-[#6B7280] shrink-0" />
                            <span className="font-mono text-[#111318]">{order.customerPhone}</span>
                          </div>
                          {order.courierName && (
                            <div className="pt-2 border-t border-black/[0.06] flex items-center justify-between">
                              <span className="text-[#6B7280]">Biriktirilgan kuryer:</span>
                              <span className="font-medium text-[#111318]">
                                {order.courierName} · {order.courierPhone}
                              </span>
                            </div>
                          )}
                          <div className="pt-2 border-t border-black/[0.06] flex items-center justify-between">
                            <span className="text-[#6B7280]">To‘lov holati:</span>
                            <span className="font-medium text-[#111318]">
                              {order.paymentStatus === 'Tolangan' ? 'To‘langan' : 'Yetkazib berganda'} ({order.paymentLabel})
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="pt-4 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setReceiptOrder(order)}
                          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-black/15 bg-white text-xs font-medium text-[#111318] hover:bg-[#F3F4F6] transition-colors"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Elektron chek</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onReorder(order)}
                          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-black/15 bg-white text-xs font-medium text-[#111318] hover:bg-[#F3F4F6] transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Qayta buyurtma</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        {canConfirmDelivered && (
                          <button
                            type="button"
                            onClick={() => onConfirmReceived(order.id)}
                            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800 transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Qabul qilganimni tasdiqlash</span>
                          </button>
                        )}

                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => onCancelOrder(order.id)}
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-rose-200 bg-rose-50 text-xs font-medium text-rose-700 hover:bg-rose-100 transition-colors"
                          >
                            <span>Bekor qilish</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receiptOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setReceiptOrder(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl border border-black/10 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-black/[0.08] pb-4">
              <div>
                <p className="font-display text-lg font-bold text-[#111318]">Sado Mobile</p>
                <p className="text-xs text-[#6B7280] mt-0.5">Rasmiy elektron xarid cheki</p>
              </div>
              <span className="font-mono text-xs font-semibold text-[#111318]">
                #{receiptOrder.id}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Sana:</span>
                <span className="font-mono text-[#111318]">{formatDateTimeUz(receiptOrder.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Xaridor:</span>
                <span className="text-[#111318] font-medium">{receiptOrder.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">To‘lov:</span>
                <span className="text-[#111318]">{receiptOrder.paymentLabel}</span>
              </div>
            </div>

            <div className="border-t border-b border-dashed border-black/15 py-3 space-y-2 text-xs">
              {receiptOrder.items.map((item) => (
                <div key={item.key} className="flex justify-between gap-4">
                  <span className="text-[#111318]">
                    {item.name} ({item.storage}) × {item.quantity}
                  </span>
                  <span className="font-mono tabular-nums text-[#111318]">
                    {formatUZS(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 text-xs">
              {receiptOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Chegirma</span>
                  <span className="font-mono tabular-nums">−{formatUZS(receiptOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-[#111318]">
                <span>Jami to‘langan summa</span>
                <span className="font-mono tabular-nums">{formatUZS(receiptOrder.total)}</span>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 h-10 rounded-lg bg-[#111318] text-white text-xs font-medium hover:bg-[#1D4ED8] transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Chop etish</span>
              </button>
              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                className="h-10 px-4 rounded-lg border border-black/15 text-xs font-medium text-[#111318] hover:bg-[#F3F4F6]"
              >
                Yopish
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
