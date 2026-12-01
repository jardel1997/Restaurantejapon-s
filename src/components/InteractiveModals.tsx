import { useEffect, useState } from 'react';
import { Minus, Plus, X, Check } from 'lucide-react';
import {
  CARDAPIO_CARDS,
  CardapioCard,
  DishKey,
  FULL_MENU_EXTRAS,
} from '../data/shariData';
import {
  calculateOrderTotal,
  formatBRL,
  validateReservation,
} from '../utils/shariLogic';

interface ReserveModalProps {
  open: boolean;
  onClose: () => void;
}

export function ReserveModal({ open, onClose }: ReserveModalProps) {
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [data, setData] = useState('2026-12-05');
  const [horario, setHorario] = useState('20:00');
  const [pessoas, setPessoas] = useState(2);
  const [local, setLocal] = useState<'balcao' | 'salao'>('balcao');
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateReservation({ nome, telefone, data, horario, pessoas });
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setConfirmed(true);
  };

  const resetAndClose = () => {
    setConfirmed(false);
    setError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserve-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-md bg-[var(--cor-papel)] text-[var(--cor-tinta)] border-[3px] border-[var(--cor-tinta)] shadow-[0_12px_0_var(--cor-tinta)] rounded-[22px] p-6 sm:p-7 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Fechar janela de reserva"
          className="absolute top-4 right-4 w-10 h-10 rounded-full border-2 border-[var(--cor-tinta)] flex items-center justify-center hover:bg-[var(--cor-destaque)] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 id="reserve-title" className="font-display text-2xl sm:text-3xl mb-1">
          Reservar mesa
        </h2>
        <p className="text-sm font-medium opacity-80 mb-5">
          Liberdade · Rua Galvão Bueno, 412 · Rodízio R$ 119/pessoa
        </p>

        {confirmed ? (
          <div className="bg-[var(--cor-acento)] border-2 border-[var(--cor-tinta)] rounded-2xl p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 font-display text-xl">
              <Check className="w-6 h-6" />
              <span>Lugar guardado!</span>
            </div>
            <p className="text-sm font-bold">
              {nome} · {pessoas} {pessoas === 1 ? 'lugar' : 'lugares'} no{' '}
              {local === 'balcao' ? 'Balcão dos Sushimen' : 'Salão Principal'}
            </p>
            <p className="text-sm font-medium">
              Dia {data} às {horario}. Se precisar mudar o horário, ligue para (11) 3208-4419.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="shari-pill-btn mt-2 bg-[var(--cor-tinta)] text-[var(--cor-papel)] py-3 text-sm"
            >
              Fechar
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5" noValidate>
            <div>
              <label htmlFor="res-nome" className="block text-xs font-bold mb-1">
                Seu nome
              </label>
              <input
                id="res-nome"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Mariana Silva"
                className="w-full rounded-xl border-2 border-[var(--cor-tinta)] bg-white px-3.5 py-2.5 text-sm font-medium"
              />
            </div>

            <div>
              <label htmlFor="res-tel" className="block text-xs font-bold mb-1">
                WhatsApp com DDD
              </label>
              <input
                id="res-tel"
                type="tel"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="(11) 99999-8888"
                className="w-full rounded-xl border-2 border-[var(--cor-tinta)] bg-white px-3.5 py-2.5 text-sm font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="res-data" className="block text-xs font-bold mb-1">
                  Data
                </label>
                <input
                  id="res-data"
                  type="date"
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  className="w-full rounded-xl border-2 border-[var(--cor-tinta)] bg-white px-3 py-2.5 text-sm font-medium"
                />
              </div>

              <div>
                <label htmlFor="res-hora" className="block text-xs font-bold mb-1">
                  Horário
                </label>
                <select
                  id="res-hora"
                  value={horario}
                  onChange={(e) => setHorario(e.target.value)}
                  className="w-full rounded-xl border-2 border-[var(--cor-tinta)] bg-white px-3 py-2.5 text-sm font-medium"
                >
                  <option value="12:00">12:00 (Almoço)</option>
                  <option value="18:30">18:30 (Rodízio)</option>
                  <option value="20:00">20:00 (Rodízio)</option>
                  <option value="21:30">21:30 (Rodízio)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="res-pessoas" className="block text-xs font-bold mb-1">
                  Pessoas (1 a 14)
                </label>
                <input
                  id="res-pessoas"
                  type="number"
                  min={1}
                  max={14}
                  value={pessoas}
                  onChange={(e) => setPessoas(Number(e.target.value))}
                  className="w-full rounded-xl border-2 border-[var(--cor-tinta)] bg-white px-3.5 py-2.5 text-sm font-medium tabular-nums"
                />
              </div>

              <div>
                <span className="block text-xs font-bold mb-1">Preferência</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLocal('balcao')}
                    className={`rounded-xl border-2 border-[var(--cor-tinta)] py-2.5 text-xs font-bold cursor-pointer ${
                      local === 'balcao'
                        ? 'bg-[var(--cor-acento)]'
                        : 'bg-white'
                    }`}
                  >
                    Balcão
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocal('salao')}
                    className={`rounded-xl border-2 border-[var(--cor-tinta)] py-2.5 text-xs font-bold cursor-pointer ${
                      local === 'salao'
                        ? 'bg-[var(--cor-acento)]'
                        : 'bg-white'
                    }`}
                  >
                    Salão
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs font-bold text-[var(--cor-hero)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="shari-pill-btn mt-1 bg-[var(--cor-tinta)] text-[var(--cor-papel)] py-3.5 text-base min-h-[48px]"
            >
              Confirmar reserva
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

interface MenuOrderModalProps {
  open: boolean;
  initialDishId?: string;
  dishes: Record<DishKey, string>;
  onClose: () => void;
}

const ALL_DISHES: CardapioCard[] = [...CARDAPIO_CARDS, ...FULL_MENU_EXTRAS];
const CATEGORIES = ['Todos', 'Combinados', 'Sushi', 'Temaki & Rolls', 'Quentes'] as const;

export function MenuOrderModal({
  open,
  initialDishId,
  dishes,
  onClose,
}: MenuOrderModalProps) {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Todos');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [endereco, setEndereco] = useState('');
  const [orderSent, setOrderSent] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialDishId) {
      setQuantities((prev) => ({
        ...prev,
        [initialDishId]: (prev[initialDishId] ?? 0) + 1,
      }));
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, initialDishId, onClose]);

  if (!open) return null;

  const filtered =
    category === 'Todos'
      ? ALL_DISHES
      : ALL_DISHES.filter((item) => item.categoria === category);

  const { subtotal, itemCount } = calculateOrderTotal(
    ALL_DISHES.map((d) => ({ id: d.id, price: d.preco })),
    quantities
  );

  const changeQty = (id: string, delta: number) => {
    setOrderSent(false);
    setOrderError(null);
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  const handleSendOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (itemCount === 0) {
      setOrderError('Adicione pelo menos um prato antes de enviar.');
      return;
    }
    if (!endereco.trim() || endereco.trim().length < 6) {
      setOrderError('Informe o endereço completo para entrega.');
      return;
    }
    setOrderError(null);
    setOrderSent(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="menu-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90svh] flex flex-col bg-[var(--cor-papel)] text-[var(--cor-tinta)] border-[3px] border-[var(--cor-tinta)] shadow-[0_12px_0_var(--cor-tinta)] rounded-[22px] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-[var(--cor-tinta)] bg-[var(--cor-fria)] text-[var(--cor-papel)]">
          <div>
            <h2 id="menu-modal-title" className="font-display text-2xl sm:text-3xl leading-none">
              Cardápio &amp; Delivery
            </h2>
            <p className="text-xs sm:text-sm font-medium opacity-85 mt-1">
              Entregas até 23h · Embalado na hora no balcão
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar cardápio"
            className="w-10 h-10 rounded-full border-2 border-[var(--cor-papel)] flex items-center justify-center hover:bg-[var(--cor-hero)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="px-6 py-3 border-b border-[var(--cor-tinta)]/20 flex items-center gap-2 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full border-2 border-[var(--cor-tinta)] text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                category === cat
                  ? 'bg-[var(--cor-acento)] text-[var(--cor-tinta)]'
                  : 'bg-white text-[var(--cor-tinta)] hover:bg-[var(--cor-destaque)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Scrollable Dish List */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const qty = quantities[item.id] ?? 0;
            return (
              <div
                key={item.id}
                className="flex gap-3.5 p-3 rounded-2xl border-2 border-[var(--cor-tinta)] bg-white"
              >
                <img
                  src={dishes[item.dishKey]}
                  alt={item.nome}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-xl object-cover border border-[var(--cor-tinta)] shrink-0"
                />
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-base truncate">{item.nome}</h3>
                      <span className="font-bold text-sm tabular-nums shrink-0">
                        {item.precoLabel}
                      </span>
                    </div>
                    <p className="text-[11px] font-bold opacity-65">{item.quantidade}</p>
                    <p className="text-xs leading-snug opacity-90 mt-1 line-clamp-2">
                      {item.descricao}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => changeQty(item.id, -1)}
                      aria-label={`Remover ${item.nome}`}
                      className="w-8 h-8 rounded-full border-2 border-[var(--cor-tinta)] flex items-center justify-center hover:bg-[var(--cor-papel)] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-bold tabular-nums">{qty}</span>
                    <button
                      type="button"
                      onClick={() => changeQty(item.id, 1)}
                      aria-label={`Adicionar ${item.nome}`}
                      className="w-8 h-8 rounded-full border-2 border-[var(--cor-tinta)] bg-[var(--cor-acento)] flex items-center justify-center hover:brightness-95 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer checkout bar */}
        <form
          onSubmit={handleSendOrder}
          className="border-t-2 border-[var(--cor-tinta)] bg-[var(--cor-papel)] px-5 sm:px-6 py-4 flex flex-col gap-3"
        >
          {orderSent ? (
            <div className="bg-[var(--cor-acento)] border-2 border-[var(--cor-tinta)] rounded-xl px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-base">Pedido anotado na cozinha!</p>
                <p className="text-xs font-bold">
                  {itemCount} {itemCount === 1 ? 'item' : 'itens'} · Total {formatBRL(subtotal)} ·{' '}
                  Entrega em {endereco}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="shari-pill-btn bg-[var(--cor-tinta)] text-[var(--cor-papel)] px-4 py-2 text-xs"
              >
                Fechar
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <input
                  type="text"
                  aria-label="Endereço para entrega"
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Rua, número e complemento na região da Liberdade…"
                  className="flex-1 rounded-xl border-2 border-[var(--cor-tinta)] bg-white px-3.5 py-2.5 text-sm font-medium"
                />
                <button
                  type="submit"
                  className="shari-pill-btn bg-[var(--cor-tinta)] text-[var(--cor-papel)] px-6 py-2.5 text-sm min-h-[44px]"
                >
                  <span>Pedir ({itemCount})</span>
                  <span className="tabular-nums text-[var(--cor-acento)]">
                    {formatBRL(subtotal)}
                  </span>
                </button>
              </div>
              {orderError && (
                <p role="alert" className="text-xs font-bold text-[var(--cor-hero)]">
                  {orderError}
                </p>
              )}
            </>
          )}
        </form>
      </div>
    </div>
  );
}
