import { useEffect, useState } from 'react';
import { Check, ShieldCheck, ShoppingBag, Truck, X } from 'lucide-react';
import { PhoneColor, Smartphone } from '../types';
import { formatUZS } from '../utils/format';
import { PhoneImage } from './PhoneImage';

interface ProductModalProps {
  phone: Smartphone | null;
  onClose: () => void;
  onAddToCart: (phone: Smartphone, color: PhoneColor, storage: string, unitPrice: number, openCheckoutImmediately?: boolean) => void;
}

export function ProductModal({ phone, onClose, onAddToCart }: ProductModalProps) {
  const [selectedColor, setSelectedColor] = useState<PhoneColor | null>(null);
  const [selectedStorage, setSelectedStorage] = useState<string>('');
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (phone) {
      setSelectedColor(phone.colors[0]);
      setSelectedStorage(phone.storages[0].capacity);
      setJustAdded(false);
    }
  }, [phone]);

  useEffect(() => {
    if (!phone) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phone, onClose]);

  if (!phone || !selectedColor) return null;

  const storageObj =
    phone.storages.find((s) => s.capacity === selectedStorage) || phone.storages[0];
  const currentPrice = phone.basePrice + storageObj.priceDelta;

  const handleAdd = (buyNow = false) => {
    onAddToCart(phone, selectedColor, storageObj.capacity, currentPrice, buyNow);
    if (!buyNow) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1800);
    }
  };

  const specRows: Array<{ label: string; value: string }> = [
    { label: 'Displey', value: phone.specs.display },
    { label: 'Protsessor', value: phone.specs.processor },
    { label: 'Kamera', value: phone.specs.camera },
    { label: 'Batareya', value: phone.specs.battery },
    { label: 'Aloqa va SIM', value: phone.specs.connectivity },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 lg:p-6 bg-black/50 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full h-full sm:h-auto sm:max-h-[90vh] max-w-5xl bg-white sm:rounded-2xl overflow-y-auto shadow-2xl border border-black/[0.08]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Oynani yopish"
          className="sticky sm:absolute top-4 right-4 z-10 float-right m-4 sm:m-0 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#F3F4F6] text-[#111318] hover:bg-[#E5E7EB] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left column: Studio product imagery & quick highlights */}
          <div className="lg:col-span-6 bg-[#F3F4F6] p-6 sm:p-8 flex flex-col justify-between">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-white">
              <PhoneImage
                src={phone.image}
                alt={phone.name}
                title={phone.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="mt-6 pt-5 border-t border-black/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#4B5563]">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#111318]">{phone.warranty}</p>
                  <p className="mt-0.5">IMEI rasmiy ro‘yxatdan o‘tgan</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#111318]">Toshkentda 2 soatda</p>
                  <p className="mt-0.5">Bepul tezkor kuryer yetkazib beradi</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Contiguous purchase module */}
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#6B7280] font-medium">
                <span>{phone.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{phone.availability}</span>
              </div>

              <h2
                id="pdp-modal-title"
                className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111318]"
              >
                {phone.name}
              </h2>

              <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                {phone.description}
              </p>

              <div className="mt-5 font-mono text-2xl font-semibold text-[#111318] tabular-nums">
                {formatUZS(currentPrice)}
              </div>

              {/* Color selector */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#4B5563]">Korpus rangi</span>
                  <span className="font-medium text-[#111318]">{selectedColor.name}</span>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                  {phone.colors.map((color) => {
                    const active = color.name === selectedColor.name;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`inline-flex items-center gap-2 h-10 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#111318]'
                            : 'border-black/10 bg-white text-[#4B5563] hover:border-black/30'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span>{color.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Storage selector */}
              <div className="mt-5">
                <span className="block text-xs font-medium text-[#4B5563]">
                  Ichki xotira hajmi
                </span>
                <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                  {phone.storages.map((option) => {
                    const active = option.capacity === storageObj.capacity;
                    return (
                      <button
                        key={option.capacity}
                        type="button"
                        onClick={() => setSelectedStorage(option.capacity)}
                        className={`h-11 px-3 rounded-lg border text-sm font-mono font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                            : 'border-black/10 bg-white text-[#111318] hover:border-black/30'
                        }`}
                      >
                        {option.capacity}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Hardware specs table */}
              <div className="mt-6 pt-5 border-t border-black/[0.08]">
                <h3 className="text-xs font-semibold text-[#111318] tracking-wide">
                  Texnik ko‘rsatkichlar
                </h3>
                <dl className="mt-3 divide-y divide-black/[0.06] text-xs">
                  {specRows.map((row) => (
                    <div key={row.label} className="py-2 flex items-start justify-between gap-4">
                      <dt className="text-[#6B7280] shrink-0">{row.label}</dt>
                      <dd className="text-right font-medium text-[#111318]">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Primary purchase actions */}
            <div className="mt-7 pt-5 border-t border-black/[0.08] flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => handleAdd(false)}
                className="flex-1 inline-flex items-center justify-center gap-2 h-12 px-5 rounded-lg bg-[#111318] text-white text-sm font-medium hover:bg-[#1D4ED8] transition-colors whitespace-nowrap"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Savatga qo‘shildi</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Savatga qo‘shish</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleAdd(true)}
                className="sm:w-auto inline-flex items-center justify-center h-12 px-5 rounded-lg border border-black/15 bg-white text-[#111318] text-sm font-medium hover:bg-[#F3F4F6] transition-colors whitespace-nowrap"
              >
                Darhol xarid qilish
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
