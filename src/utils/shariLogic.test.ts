import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseQueryFlags,
  lerpHexColor,
  nearestStepIndex,
  nextStepDown,
  computeReleaseVelocity,
  clampCenterOffset,
  calculateOrderTotal,
  validateReservation,
} from './shariLogic';

test('parseQueryFlags handles temas and skip flags', () => {
  assert.deepEqual(parseQueryFlags(''), { tema: 'padrao', skipIntro: false });
  assert.deepEqual(parseQueryFlags('?tema=matcha&pronto'), {
    tema: 'matcha',
    skipIntro: true,
  });
  assert.deepEqual(parseQueryFlags('?tema=rosa&autostart=1'), {
    tema: 'rosa',
    skipIntro: true,
  });
  assert.deepEqual(parseQueryFlags('?tema=unknown'), {
    tema: 'padrao',
    skipIntro: false,
  });
});

test('lerpHexColor interpolates cleanly between endpoints', () => {
  assert.equal(lerpHexColor('#000000', '#ffffff', 0), '#000000');
  assert.equal(lerpHexColor('#000000', '#ffffff', 1), '#ffffff');
  assert.equal(lerpHexColor('#1e3a8a', '#f7eedb', 0.5), '#8b94b3');
});

test('day step snapping gates downward gestures and finds nearest step', () => {
  assert.equal(nearestStepIndex(0, 4), 0);
  assert.equal(nearestStepIndex(0.34, 4), 1);
  assert.equal(nearestStepIndex(0.68, 4), 2);
  assert.equal(nearestStepIndex(1, 4), 3);

  assert.equal(nextStepDown(0, 40, 4), 1);
  assert.equal(nextStepDown(3, 40, 4), null);
  assert.equal(nextStepDown(1, -30, 4), null);
});

test('drag release velocity and center bounds clamp properly', () => {
  const vel = computeReleaseVelocity([
    { x: 0, y: 0, t: 100 },
    { x: 20, y: -10, t: 116.67 },
  ]);
  assert.ok(vel.x > 18 && vel.x <= 21);
  assert.ok(vel.y < -8 && vel.y >= -11);

  const clamped = clampCenterOffset({ x: 900, y: -500 }, { x: 200, y: 200 }, 1000, 700, 24);
  assert.equal(clamped.x, 776);
  assert.equal(clamped.y, -176);
});

test('order total and reservation validation enforce business rules', () => {
  const catalog = [
    { id: 'combinado', price: 129 },
    { id: 'nigiri', price: 18 },
  ];
  assert.deepEqual(calculateOrderTotal(catalog, { combinado: 1, nigiri: 2 }), {
    subtotal: 165,
    itemCount: 3,
  });

  assert.equal(
    validateReservation({
      nome: '',
      telefone: '11999998888',
      data: '2026-12-05',
      horario: '20:00',
      pessoas: 2,
    }),
    'Informe seu nome para a reserva.'
  );
  assert.equal(
    validateReservation({
      nome: 'Mariana',
      telefone: '11999998888',
      data: '2026-12-05',
      horario: '20:00',
      pessoas: 2,
    }),
    null
  );
});
