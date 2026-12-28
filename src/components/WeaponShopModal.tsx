import { useState } from 'react';
import { Crosshair, Heart, Shield, X } from 'lucide-react';
import {
  SHOP_ARMOR_PRICE,
  SHOP_HEALTH_PRICE,
  WEAPON_LIST,
  WeaponCategory,
  WeaponId,
} from '../game/types';

interface WeaponShopModalProps {
  shopName: string;
  cash: number;
  ownedWeapons: WeaponId[];
  activeWeaponId: WeaponId;
  onBuyWeapon: (weaponId: WeaponId) => void;
  onBuyItem: (item: 'armor' | 'health') => void;
  onClose: () => void;
}

const TABS: { id: 'all' | WeaponCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'melee', label: 'Melee' },
  { id: 'pistol', label: 'Pistols' },
  { id: 'smg', label: 'SMG' },
  { id: 'shotgun', label: 'Shotgun' },
  { id: 'rifle', label: 'Rifles' },
  { id: 'heavy', label: 'Heavy' },
  { id: 'thrown', label: 'Thrown' },
];

export function WeaponShopModal({
  shopName,
  cash,
  ownedWeapons,
  activeWeaponId,
  onBuyWeapon,
  onBuyItem,
  onClose,
}: WeaponShopModalProps) {
  const [tab, setTab] = useState<'all' | WeaponCategory>('all');
  const ownedSet = new Set(ownedWeapons);

  const items = WEAPON_LIST.filter(
    (w) => w.id !== 'unarmed' && (tab === 'all' || w.category === tab)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      style={{ backgroundColor: 'rgba(5, 14, 18, 0.84)' }}
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-emerald-500/60 bg-[#0b1820] text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-emerald-500/30 bg-[#07151b] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <Crosshair className="h-6 w-6 text-emerald-400" />
            <div>
              <h2
                className="font-display text-2xl font-extrabold tracking-tight text-emerald-300 sm:text-3xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {shopName}
              </h2>
              <div className="text-xs text-slate-400">
                Buy weapons, ammo refills, armor & medkits with cash
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                Cash
              </div>
              <div className="font-mono text-xl font-bold text-emerald-400 tabular-nums sm:text-2xl">
                ${cash.toLocaleString()}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-600 bg-slate-900 text-slate-200 hover:border-emerald-400 hover:text-white cursor-pointer"
              aria-label="Close weapon shop"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Armor & Medkit Quick Strip + Category Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#0a141c] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  tab === t.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onBuyItem('armor')}
              disabled={cash < SHOP_ARMOR_PRICE}
              className="flex items-center gap-1.5 rounded border border-sky-400/60 bg-sky-950/60 px-3 py-1.5 text-xs font-bold text-sky-200 hover:bg-sky-900/70 disabled:opacity-45 cursor-pointer"
            >
              <Shield className="h-3.5 w-3.5" />
              Armor · ${SHOP_ARMOR_PRICE}
            </button>
            <button
              type="button"
              onClick={() => onBuyItem('health')}
              disabled={cash < SHOP_HEALTH_PRICE}
              className="flex items-center gap-1.5 rounded border border-emerald-400/60 bg-emerald-950/60 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-900/70 disabled:opacity-45 cursor-pointer"
            >
              <Heart className="h-3.5 w-3.5" />
              Medkit · ${SHOP_HEALTH_PRICE}
            </button>
          </div>
        </div>

        {/* Weapons Grid */}
        <div className="grid flex-1 grid-cols-1 gap-3 overflow-y-auto p-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((w) => {
            const owned = ownedSet.has(w.id);
            const active = activeWeaponId === w.id;
            const canAfford = owned
              ? w.ammoPrice === 0 || cash >= w.ammoPrice
              : cash >= w.price;

            return (
              <div
                key={w.id}
                className={`flex flex-col justify-between rounded-md border p-3.5 transition-colors ${
                  active
                    ? 'border-emerald-400 bg-emerald-950/35'
                    : owned
                      ? 'border-slate-600/80 bg-slate-900/75'
                      : 'border-slate-800 bg-[#0d1922]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white">{w.name}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
                      {w.hotkey}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="uppercase">{w.category}</span>
                    <span className="font-mono text-slate-300 tabular-nums">
                      DMG {w.damage}
                      {w.pellets > 1 ? `×${w.pellets}` : ''}
                    </span>
                  </div>
                  {/* Simple power bar */}
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-sm bg-slate-950">
                    <div
                      className="h-full"
                      style={{
                        width: `${Math.min(100, (w.damage * w.pellets) / 2.2)}%`,
                        backgroundColor: w.color,
                      }}
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-400">
                    {owned ? (active ? 'Equipped' : 'Owned') : `$${w.price.toLocaleString()}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => onBuyWeapon(w.id)}
                    disabled={!canAfford}
                    className={`rounded px-3 py-1.5 text-xs font-bold transition-colors disabled:opacity-40 cursor-pointer ${
                      !owned
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                        : w.ammoPrice > 0
                          ? 'border border-amber-400/60 bg-amber-500/20 text-amber-200 hover:bg-amber-500/35'
                          : 'border border-slate-500 bg-slate-800 text-slate-100 hover:bg-slate-700'
                    }`}
                  >
                    {!owned
                      ? `Buy $${w.price.toLocaleString()}`
                      : w.ammoPrice > 0
                        ? `Ammo +${w.ammoBundle} · $${w.ammoPrice}`
                        : active
                          ? 'Equipped'
                          : 'Equip'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
