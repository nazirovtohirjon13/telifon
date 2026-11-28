import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CreditCard,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { HERO_IMAGE, SMARTPHONES } from './data/phones';
import { Brand, CartItem, Order, PhoneColor, Smartphone } from './types';
import { formatUZS } from './utils/format';
import { buildTrackingSteps, loadCart, loadOrders, saveCart, saveOrders } from './utils/storage';
import { ActivePage, Header } from './components/Header';
import { PhoneImage } from './components/PhoneImage';
import { ProductModal } from './components/ProductModal';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { OrdersTracker } from './components/OrdersTracker';

type BrandFilter = 'Barchasi' | Brand;
type SortOption = 'popular' | 'price_asc' | 'price_desc';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('store');
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());

  // Catalog filters
  const [brandFilter, setBrandFilter] = useState<BrandFilter>('Barchasi');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('popular');

  // Modals & Drawers
  const [selectedPhone, setSelectedPhone] = useState<Smartphone | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerInitialView, setDrawerInitialView] = useState<'cart' | 'checkout'>('cart');
  const [highlightedOrderId, setHighlightedOrderId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const filteredPhones = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = SMARTPHONES.filter((phone) => {
      const matchesBrand = brandFilter === 'Barchasi' || phone.brand === brandFilter;
      const matchesQuery =
        !q ||
        phone.name.toLowerCase().includes(q) ||
        phone.brand.toLowerCase().includes(q) ||
        phone.tagline.toLowerCase().includes(q);
      return matchesBrand && matchesQuery;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.basePrice - b.basePrice);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.basePrice - a.basePrice);
    }
    return list;
  }, [brandFilter, searchQuery, sortBy]);

  const handleNavigate = (page: ActivePage, sectionId?: string) => {
    setActivePage(page);
    if (page === 'store' && sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddToCart = (
    phone: Smartphone,
    color: PhoneColor,
    storage: string,
    unitPrice: number,
    openCheckoutImmediately = false
  ) => {
    const key = `${phone.id}-${color.name}-${storage}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          key,
          phoneId: phone.id,
          name: phone.name,
          brand: phone.brand,
          image: phone.image,
          color,
          storage,
          unitPrice,
          quantity: 1,
        },
      ];
    });

    if (openCheckoutImmediately) {
      setSelectedPhone(null);
      setDrawerInitialView('checkout');
      setDrawerOpen(true);
    } else {
      showToast(`${phone.name} (${storage}) savatga qo‘shildi`);
    }
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleOrderCreated = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setHighlightedOrderId(order.id);
  };

  const handleConfirmReceived = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const completedSteps = order.trackingHistory.map((step) => ({
          ...step,
          completedAt: step.completedAt || new Date().toISOString(),
        }));
        return {
          ...order,
          status: 'yetkazib_berildi',
          paymentStatus: 'Tolangan',
          trackingHistory: completedSteps,
        };
      })
    );
    showToast(`Buyurtma #${orderId} yetkazib berildi deb belgilandi`);
  };

  const handleCancelOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: 'bekor_qilindi',
              trackingHistory: buildTrackingSteps(order.createdAt, 0),
            }
          : order
      )
    );
    showToast(`Buyurtma #${orderId} bekor qilindi`);
  };

  const handleReorder = (order: Order) => {
    setCart((prev) => {
      const next = [...prev];
      order.items.forEach((orderItem) => {
        const existingIdx = next.findIndex((c) => c.key === orderItem.key);
        if (existingIdx >= 0) {
          next[existingIdx] = {
            ...next[existingIdx],
            quantity: next[existingIdx].quantity + orderItem.quantity,
          };
        } else {
          next.push({ ...orderItem });
        }
      });
      return next;
    });
    setDrawerInitialView('cart');
    setDrawerOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#111318]">
      <Header
        activePage={activePage}
        onNavigate={handleNavigate}
        cartCount={cartCount}
        onOpenCart={() => {
          setDrawerInitialView('cart');
          setDrawerOpen(true);
        }}
      />

      <main className="flex-1">
        {activePage === 'orders' ? (
          <OrdersTracker
            orders={orders}
            highlightedOrderId={highlightedOrderId}
            onConfirmReceived={handleConfirmReceived}
            onCancelOrder={handleCancelOrder}
            onReorder={handleReorder}
            onBackToStore={() => handleNavigate('store', 'katalog')}
          />
        ) : (
          <>
            {/* Section 1: Storefront Hero */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                {/* Left Column */}
                <div className="lg:col-span-6 flex flex-col justify-between py-2 sm:py-4">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-[#4B5563]">
                      Rasmiy IMEI kafolati · Toshkent va viloyatlarga yetkazib berish
                    </p>
                    <h1
                      className="mt-4 font-display font-bold tracking-tight text-[#111318] leading-[1.08]"
                      style={{
                        fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                        textWrap: 'balance',
                      }}
                    >
                      Aniq muhandislik va flagman smartfonlar to‘plami
                    </h1>
                    <p className="mt-5 text-base text-[#4B5563] leading-relaxed max-w-xl">
                      Eng so‘nggi avlod Apple, Samsung, Google va Xiaomi smartfonlarini rasmiy kafolat, Uzcard, Humo, Payme va Click orqali xavfsiz to‘lov hamda shaffof buyurtma kuzatuvi bilan xarid qiling.
                    </p>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <a
                      href="#katalog"
                      className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-[#111318] text-white text-sm font-medium hover:bg-[#1D4ED8] transition-colors duration-150 whitespace-nowrap shrink-0"
                    >
                      <span>Modellarni ko‘rish</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleNavigate('orders')}
                      className="inline-flex items-center justify-center h-12 px-5 rounded-lg border border-black/15 bg-white text-sm font-medium text-[#111318] hover:bg-[#F3F4F6] transition-colors duration-150 whitespace-nowrap shrink-0"
                    >
                      Buyurtmalarni kuzatish ({orders.length})
                    </button>
                  </div>
                </div>

                {/* Right Column: 16:9 Studio Campaign Photo */}
                <div className="lg:col-span-6">
                  <div className="h-full min-h-[260px] sm:min-h-[340px] rounded-2xl overflow-hidden bg-[#18181B] border border-black/[0.08]">
                    <PhoneImage
                      src={HERO_IMAGE}
                      alt="Flagman titan smartfon studiya ko‘rinishi"
                      title="Sado Mobile Flagship"
                      className="w-full h-full lg:h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Full-width 4-column Service Strip */}
              <div
                id="afzalliklar"
                className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-8 border-t border-black/[0.08]"
              >
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-display text-sm font-semibold text-[#111318]">
                      12 oylik rasmiy kafolat
                    </h2>
                    <p className="mt-1 text-xs text-[#6B7280] leading-relaxed">
                      Har bir qurilma UZIMEI tizimida ro‘yxatdan o‘tgan va muhrlangan.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Truck className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-display text-sm font-semibold text-[#111318]">
                      2 soatda bepul yetkazish
                    </h2>
                    <p className="mt-1 text-xs text-[#6B7280] leading-relaxed">
                      Toshkent shahri bo‘ylab tezkor kuryer, viloyatlarga 48 soatda.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CreditCard className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-display text-sm font-semibold text-[#111318]">
                      Qulay to‘lov usullari
                    </h2>
                    <p className="mt-1 text-xs text-[#6B7280] leading-relaxed">
                      Uzcard, Humo, Visa, Payme, Click va qabulda to‘lash imkoniyati.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <PackageCheck className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-display text-sm font-semibold text-[#111318]">
                      Jonli buyurtma kuzatuvi
                    </h2>
                    <p className="mt-1 text-xs text-[#6B7280] leading-relaxed">
                      Qadoqlashdan kuryer yetib kelishigacha bo‘lgan har bir bosqich nazoratda.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Featured Product Catalog */}
            <section
              id="katalog"
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 border-t border-black/[0.08]"
            >
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111318]">
                    Smartfonlar katalogi
                  </h2>
                  <p className="mt-1.5 text-sm text-[#4B5563]">
                    Xotira hajmi va rangini tanlab darhol savatga qo‘shing yoki batafsil ko‘ring.
                  </p>
                </div>

                {/* Search and Sort Controls */}
                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Model yoki brend qidirish..."
                      aria-label="Smartfon qidirish"
                      className="w-full h-10 pl-10 pr-3 rounded-lg border border-black/15 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    aria-label="Saralash tartibi"
                    className="h-10 px-3 rounded-lg border border-black/15 bg-white text-sm font-medium text-[#111318] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  >
                    <option value="popular">Ommabop modellar</option>
                    <option value="price_asc">Avval arzonlari</option>
                    <option value="price_desc">Avval qimmatlari</option>
                  </select>
                </div>
              </div>

              {/* Brand Segmented Filter Bar */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EAECEF] rounded-xl">
                  {(['Barchasi', 'Apple', 'Samsung', 'Google', 'Xiaomi'] as BrandFilter[]).map(
                    (brand) => (
                      <button
                        key={brand}
                        type="button"
                        onClick={() => setBrandFilter(brand)}
                        className={`h-9 px-3.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          brandFilter === brand
                            ? 'bg-white text-[#111318] shadow-xs'
                            : 'text-[#4B5563] hover:text-[#111318]'
                        }`}
                      >
                        {brand}
                      </button>
                    )
                  )}
                </div>

                <span className="text-xs text-[#6B7280] tabular-nums">
                  {filteredPhones.length} ta model topildi
                </span>
              </div>

              {/* 3-Column Uniform Product Grid */}
              {filteredPhones.length === 0 ? (
                <div className="mt-10 rounded-2xl border border-black/[0.08] bg-white p-10 text-center">
                  <p className="font-display text-base font-semibold text-[#111318]">
                    Qidiruv bo‘yicha smartfon topilmadi
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setBrandFilter('Barchasi');
                      setSearchQuery('');
                    }}
                    className="mt-4 h-10 px-4 rounded-lg bg-[#111318] text-white text-xs font-medium hover:bg-[#1D4ED8] transition-colors"
                  >
                    Filtrlarni tozalash
                  </button>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                  {filteredPhones.map((phone) => (
                    <article
                      key={phone.id}
                      className="group flex flex-col justify-between rounded-2xl bg-white border border-black/[0.08] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div>
                        {/* Image Container (4:3 uniform aspect) */}
                        <button
                          type="button"
                          onClick={() => setSelectedPhone(phone)}
                          className="block w-full aspect-[4/3] bg-[#F3F4F6] overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
                        >
                          <PhoneImage
                            src={phone.image}
                            alt={phone.name}
                            title={phone.name}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </button>

                        {/* Clean Metadata & Product Info */}
                        <div className="p-5 sm:p-6">
                          <div className="flex items-center gap-2 text-xs text-[#6B7280] font-medium">
                            <span>{phone.brand}</span>
                            <span aria-hidden="true">·</span>
                            <span>{phone.availability}</span>
                          </div>

                          <h3 className="mt-2 font-display text-lg font-semibold text-[#111318] leading-snug">
                            <button
                              type="button"
                              onClick={() => setSelectedPhone(phone)}
                              className="text-left hover:text-[#1D4ED8] transition-colors"
                            >
                              {phone.name}
                            </button>
                          </h3>

                          <p className="mt-1.5 text-sm text-[#4B5563] line-clamp-2 leading-relaxed">
                            {phone.tagline}
                          </p>
                        </div>
                      </div>

                      {/* Price Baseline & Actions */}
                      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 border-t border-black/[0.06] flex items-center justify-between gap-3">
                        <div>
                          <span className="block text-[11px] text-[#6B7280]">
                            {phone.storages[0].capacity} dan boshlab
                          </span>
                          <span className="font-mono text-[15px] font-semibold text-[#111318] tabular-nums">
                            {formatUZS(phone.basePrice)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setSelectedPhone(phone)}
                            className="h-10 px-3.5 rounded-lg border border-black/15 bg-white text-xs font-medium text-[#111318] hover:bg-[#F3F4F6] transition-colors whitespace-nowrap"
                          >
                            Batafsil
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleAddToCart(
                                phone,
                                phone.colors[0],
                                phone.storages[0].capacity,
                                phone.basePrice,
                                false
                              )
                            }
                            aria-label={`${phone.name} ni savatga qo‘shish`}
                            className="h-10 px-3.5 rounded-lg bg-[#111318] text-white text-xs font-medium hover:bg-[#1D4ED8] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Savatga</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Section 3: Purchase Confidence & Warranty */}
            <section
              id="kafolat"
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 border-t border-black/[0.08]"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111318]">
                    Shaffof xarid va kafolatlangan xizmat
                  </h2>
                  <p className="mt-3 text-sm text-[#4B5563] leading-relaxed">
                    Har bir buyurtma ombordan chiqishidan oldin seriya raqami va komplektatsiyasi bo‘yicha tekshiriladi. Xaridorlar buyurtma bergan daqiqadan boshlab kuryer eshikka yetib kelguniga qadar barcha bosqichlarni kuzatib boradilar.
                  </p>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="p-5 rounded-2xl bg-white border border-black/[0.08]">
                    <p className="font-mono text-xs font-semibold text-[#1D4ED8]">01</p>
                    <h3 className="mt-2 font-display text-base font-semibold text-[#111318]">
                      Mos modelni tanlang
                    </h3>
                    <p className="mt-1.5 text-xs text-[#4B5563] leading-relaxed">
                      Rang, xotira hajmi va texnik xususiyatlarni solishtirib savatga qo‘shing.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-black/[0.08]">
                    <p className="font-mono text-xs font-semibold text-[#1D4ED8]">02</p>
                    <h3 className="mt-2 font-display text-base font-semibold text-[#111318]">
                      Qulay usulda to‘lang
                    </h3>
                    <p className="mt-1.5 text-xs text-[#4B5563] leading-relaxed">
                      Uzcard, Humo, Visa, Payme, Click yoki qurilmani qo‘lga olganda to‘lang.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-black/[0.08]">
                    <p className="font-mono text-xs font-semibold text-[#1D4ED8]">03</p>
                    <h3 className="mt-2 font-display text-base font-semibold text-[#111318]">
                      Buyurtmani kuzating
                    </h3>
                    <p className="mt-1.5 text-xs text-[#4B5563] leading-relaxed">
                      Buyurtmalar tarixidan elektron chek va kuryer holatini istalgan vaqtda tekshiring.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-black/[0.08] bg-white no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B7280]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-display font-bold text-sm text-[#111318]">Sado Mobile</span>
            <span aria-hidden="true">·</span>
            <span>Toshkent, Amir Temur shoh ko‘chasi, 42</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">+998 71 200 44 00</span>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('store', 'katalog')}
              className="hover:text-[#111318] transition-colors"
            >
              Katalog
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('orders')}
              className="hover:text-[#111318] transition-colors"
            >
              Buyurtmalar tarixi
            </button>
            <span>© 2026 Sado Mobile</span>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductModal
        phone={selectedPhone}
        onClose={() => setSelectedPhone(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Cart & Payment Slide-Over Drawer */}
      <CartCheckoutDrawer
        isOpen={drawerOpen}
        initialView={drawerInitialView}
        onClose={() => setDrawerOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onOrderCreated={handleOrderCreated}
        onGoToOrderTracker={(orderId) => {
          setHighlightedOrderId(orderId);
          setActivePage('orders');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Non-intrusive Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#111318] text-white text-xs font-medium shadow-xl no-print"
        >
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
