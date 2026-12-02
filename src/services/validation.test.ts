import test from 'node:test';
import assert from 'node:assert/strict';
import { age, ageLabel, filterChildren, latest, normalize, riskOf } from './store.ts';
import {
  isValidIsoDate,
  validateChildPayload,
  validateFollowupPayload,
  validateRegistrationInput,
  validateTriagePayload,
} from './validation.ts';
import { initialStore } from '../mocks/data.ts';

test('date and age calculations cover 0 to 6 years boundaries accurately', () => {
  assert.equal(isValidIsoDate('2024-02-29'), true);
  assert.equal(isValidIsoDate('2023-02-29'), false);
  assert.equal(isValidIsoDate('2024/05/10'), false);

  assert.equal(age('2024-05-10', '2026-12-01'), 30);
  assert.equal(age('2020-01-01', '2026-12-31'), 83);
  assert.equal(age('2019-12-01', '2026-12-01'), 84);

  const label = ageLabel(
    {
      id: 'T1',
      name: 'Teste',
      birth: '2024-05-10',
      sex: 'Feminino',
      guardian: '',
      phone: '',
      unit: 'UBS Teste',
      school: '',
      city: '',
      notes: '',
    },
    '2026-12-01',
  );
  assert.equal(label, '2a 6m');
});

test('latest, riskOf, normalize, and filterChildren work on demo store', () => {
  const store = structuredClone(initialStore);
  assert.equal(normalize('Ágatha Nogueira'), 'agatha nogueira');
  const latestTriage = latest(store, store.children[0].id);
  assert.ok(latestTriage);
  assert.equal(riskOf(store, store.children[0].id), latestTriage.risk);
  assert.equal(riskOf(store, 'INEXISTENTE'), 'Pendente');

  assert.equal(filterChildren(store.children, '').length, 6);
  assert.equal(filterChildren(store.children, 'kaua')[0]?.name, 'Kauã Ribeiro Almeida');
  assert.equal(filterChildren(store.children, 'demo-2')[0]?.id, 'DEMO-2');
  assert.equal(filterChildren(store.children, 'monica')[0]?.name, 'Larissa Ferreira Farias');
  assert.equal(filterChildren(store.children, 'inexistente').length, 0);
});

test('validateChildPayload enforces required fields and 0-6 years age range', () => {
  const missing = validateChildPayload({ name: '', birth: '2024-05-10', sex: 'Feminino' }, '2026-12-01');
  assert.equal(missing.ok, false);

  const future = validateChildPayload({ name: 'Ana', birth: '2027-01-01', sex: 'Feminino' }, '2026-12-01');
  assert.equal(future.ok, false);

  const sevenYears = validateChildPayload({ name: 'Lucas', birth: '2019-12-01', sex: 'Masculino' }, '2026-12-01');
  assert.equal(sevenYears.ok, false);

  const valid = validateChildPayload(
    {
      name: '  Sofia Teste  ',
      birth: '2024-05-10',
      sex: 'Feminino',
      guardian: 'Maria Teste',
      unit: 'UBS Vila Esperança (demo)',
    },
    '2026-12-01',
  );
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.name, 'Sofia Teste');
    assert.equal(valid.data.sex, 'Feminino');
  }
});

test('validateTriagePayload enforces positive measurements and chronological dates', () => {
  const invalidMeasurements = validateTriagePayload(
    {
      childId: 'CH-1',
      date: '2026-11-10',
      weight: 0,
      height: 88,
      nutrition: 'Adequada',
      social: 'Sem vulnerabilidade',
    },
    '2024-05-10',
    '2026-12-01',
  );
  assert.equal(invalidMeasurements.ok, false);

  const beforeBirth = validateTriagePayload(
    {
      childId: 'CH-1',
      date: '2024-05-01',
      weight: 12,
      height: 88,
      nutrition: 'Adequada',
      social: 'Sem vulnerabilidade',
    },
    '2024-05-10',
    '2026-12-01',
  );
  assert.equal(beforeBirth.ok, false);

  const future = validateTriagePayload(
    {
      childId: 'CH-1',
      date: '2026-12-05',
      weight: 12,
      height: 88,
      nutrition: 'Adequada',
      social: 'Sem vulnerabilidade',
    },
    '2024-05-10',
    '2026-12-01',
  );
  assert.equal(future.ok, false);

  const valid = validateTriagePayload(
    {
      childId: 'CH-1',
      date: '2026-11-10',
      weight: '12.4',
      height: '88.5',
      nutrition: 'Aleitamento ou alimentação variada',
      social: 'Acompanhamento regular',
      notes: 'Sem intercorrências',
    },
    '2024-05-10',
    '2026-12-01',
  );
  assert.equal(valid.ok, true);
});

test('validateFollowupPayload and validateRegistrationInput check invariants', () => {
  const badNextDate = validateFollowupPayload({
    childId: 'CH-1',
    date: '2026-11-15',
    nextDate: '2026-11-10',
    notes: 'Visita agendada',
    status: 'Em acompanhamento',
  });
  assert.equal(badNextDate.ok, false);

  const goodFollowup = validateFollowupPayload({
    childId: 'CH-1',
    date: '2026-11-15',
    nextDate: '2026-12-15',
    notes: 'Orientações nutricionais reforçadas.',
    status: 'Em acompanhamento',
  });
  assert.equal(goodFollowup.ok, true);

  const weakPassword = validateRegistrationInput({
    name: 'Dra. Luana',
    email: 'luana@sisvan.demo',
    password: '123',
    unit: 'UBS Teste',
  });
  assert.equal(weakPassword.ok, false);

  const validReg = validateRegistrationInput({
    name: 'Dra. Luana',
    email: 'LUANA@sisvan.demo',
    password: 'Password123!',
    unit: 'UBS Teste',
  });
  assert.equal(validReg.ok, true);
  if (validReg.ok) {
    assert.equal(validReg.data.email, 'luana@sisvan.demo');
  }
});
