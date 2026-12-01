export type TemaKey = 'padrao' | 'matcha' | 'rosa';

export interface TemaPalette {
  hero: string;
  papel: string;
  tinta: string;
  fria: string;
  quente: string;
  acento: string;
  destaque: string;
}

export const TEMAS: Record<TemaKey, TemaPalette> = {
  padrao: {
    hero: '#E5322B',
    papel: '#F7EEDB',
    tinta: '#16181B',
    fria: '#1E3A8A',
    quente: '#FF8A5C',
    acento: '#A8C83A',
    destaque: '#FFE14A',
  },
  matcha: {
    hero: '#2D6A4F',
    papel: '#F6F3E7',
    tinta: '#151B16',
    fria: '#1F3A2C',
    quente: '#E76F51',
    acento: '#D9ED47',
    destaque: '#FFE14A',
  },
  rosa: {
    hero: '#D9386A',
    papel: '#FFF2EC',
    tinta: '#1D1221',
    fria: '#3D1E42',
    quente: '#FF9E7D',
    acento: '#7EE081',
    destaque: '#FFE14A',
  },
};

export interface QueryFlags {
  tema: TemaKey;
  skipIntro: boolean;
}

export function resolveTema(rawTema: string | null | undefined): TemaKey {
  if (rawTema === 'matcha' || rawTema === 'rosa') {
    return rawTema;
  }
  return 'padrao';
}

export function parseQueryFlags(search: string): QueryFlags {
  const params = new URLSearchParams(search);
  const tema = resolveTema(params.get('tema'));
  const skipIntro =
    params.has('pronto') ||
    params.get('autostart') === '1' ||
    params.get('autostart') === 'true';
  return { tema, skipIntro };
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const normalized =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(normalized, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function lerpHexColor(hexA: string, hexB: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const r = Math.round(r1 + (r2 - r1) * clamped);
  const g = Math.round(g1 + (g2 - g1) * clamped);
  const b = Math.round(b1 + (b2 - b1) * clamped);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function nearestStepIndex(progress: number, totalSteps: number): number {
  if (totalSteps <= 1) return 0;
  const clamped = Math.max(0, Math.min(1, progress));
  return Math.round(clamped * (totalSteps - 1));
}

export function nextStepDown(
  currentIndex: number,
  deltaY: number,
  totalSteps: number
): number | null {
  if (deltaY <= 8) return null;
  if (currentIndex >= totalSteps - 1) return null;
  return currentIndex + 1;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface VelocitySample extends Point2D {
  t: number;
}

export function computeReleaseVelocity(samples: VelocitySample[]): Point2D {
  if (samples.length < 2) return { x: 0, y: 0 };
  const last = samples[samples.length - 1];
  const first = samples[0];
  const dt = Math.max(16, last.t - first.t);
  const scale = 16.67 / dt;
  const maxSpeed = 34;
  const vx = (last.x - first.x) * scale;
  const vy = (last.y - first.y) * scale;
  return {
    x: Math.max(-maxSpeed, Math.min(maxSpeed, vx)),
    y: Math.max(-maxSpeed, Math.min(maxSpeed, vy)),
  };
}

export function clampCenterOffset(
  offset: Point2D,
  centerOrigin: Point2D,
  boundsWidth: number,
  boundsHeight: number,
  margin = 24
): Point2D {
  const minX = margin - centerOrigin.x;
  const maxX = boundsWidth - margin - centerOrigin.x;
  const minY = margin - centerOrigin.y;
  const maxY = boundsHeight - margin - centerOrigin.y;
  return {
    x: Math.max(minX, Math.min(maxX, offset.x)),
    y: Math.max(minY, Math.min(maxY, offset.y)),
  };
}

export interface CartItemInput {
  id: string;
  price: number;
}

export function calculateOrderTotal(
  catalog: CartItemInput[],
  quantities: Record<string, number>
): { subtotal: number; itemCount: number } {
  let subtotal = 0;
  let itemCount = 0;
  for (const item of catalog) {
    const qty = Math.max(0, Math.floor(quantities[item.id] ?? 0));
    if (qty > 0) {
      subtotal += item.price * qty;
      itemCount += qty;
    }
  }
  return { subtotal, itemCount };
}

export interface ReservationInput {
  nome: string;
  telefone: string;
  data: string;
  horario: string;
  pessoas: number;
}

export function validateReservation(input: ReservationInput): string | null {
  if (!input.nome.trim() || input.nome.trim().length < 2) {
    return 'Informe seu nome para a reserva.';
  }
  const digits = input.telefone.replace(/\D/g, '');
  if (digits.length < 10) {
    return 'Informe um WhatsApp ou telefone válido com DDD.';
  }
  if (!input.data) {
    return 'Escolha o dia da reserva.';
  }
  if (!input.horario) {
    return 'Escolha o horário.';
  }
  if (input.pessoas < 1 || input.pessoas > 14) {
    return 'Nosso balcão e salão comportam de 1 a 14 pessoas por reserva.';
  }
  return null;
}

export function formatBRL(value: number): string {
  return `R$ ${value.toFixed(0)}`;
}
