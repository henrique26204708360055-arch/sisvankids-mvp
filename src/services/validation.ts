import type { Child } from '../types/index.ts';
import { age, todayISO } from './store.ts';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_SEX = new Set(['Feminino', 'Masculino', 'Não informado']);
const ALLOWED_STATUS = new Set(['Em acompanhamento', 'Concluído']);

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function validateChildPayload(
  input: Partial<Child>,
  refDate = todayISO(),
): { ok: true; data: Omit<Child, 'id'> & { id?: string } } | { ok: false; error: string } {
  const name = String(input.name ?? '').trim();
  const birth = String(input.birth ?? '').trim();
  const sex = String(input.sex ?? '').trim();
  const guardian = String(input.guardian ?? '').trim();
  const phone = String(input.phone ?? '').trim();
  const unit = String(input.unit ?? '').trim() || 'UBS Vila Esperança (demo)';
  const school = String(input.school ?? '').trim();
  const city = String(input.city ?? '').trim();
  const notes = String(input.notes ?? '').trim();

  if (!name || !birth || !sex) {
    return { ok: false, error: 'Preencha nome, nascimento e sexo.' };
  }
  if (!isValidIsoDate(birth)) {
    return { ok: false, error: 'Data de nascimento inválida.' };
  }
  if (!ALLOWED_SEX.has(sex)) {
    return { ok: false, error: 'Selecione uma opção válida para o sexo.' };
  }
  const months = age(birth, refDate);
  if (!Number.isFinite(months) || months < 0 || months >= 84) {
    return {
      ok: false,
      error: 'O cadastro deve corresponder a uma criança de 0 a 6 anos completos.',
    };
  }

  return {
    ok: true,
    data: {
      id: input.id ? String(input.id).trim() : undefined,
      name,
      birth,
      sex,
      guardian,
      phone,
      unit,
      school,
      city,
      notes,
    },
  };
}

export function validateTriagePayload(
  input: {
    childId?: unknown;
    date?: unknown;
    weight?: unknown;
    height?: unknown;
    nutrition?: unknown;
    social?: unknown;
    notes?: unknown;
  },
  childBirth: string,
  refDate = todayISO(),
):
  | {
      ok: true;
      data: {
        childId: string;
        date: string;
        weight: number;
        height: number;
        nutrition: string;
        social: string;
        notes: string;
      };
    }
  | { ok: false; error: string } {
  const childId = String(input.childId ?? '').trim();
  const date = String(input.date ?? '').trim();
  const weight = Number(input.weight);
  const height = Number(input.height);
  const nutrition = String(input.nutrition ?? '').trim();
  const social = String(input.social ?? '').trim();
  const notes = String(input.notes ?? '').trim();

  if (!childId || !date) {
    return { ok: false, error: 'Selecione a criança e informe a data.' };
  }
  if (!isValidIsoDate(date)) {
    return { ok: false, error: 'Data da triagem inválida.' };
  }
  if (date > refDate) {
    return { ok: false, error: 'A data da triagem não pode ser futura.' };
  }
  if (date < childBirth) {
    return { ok: false, error: 'A data da triagem não pode anteceder o nascimento da criança.' };
  }
  if (!Number.isFinite(weight) || !Number.isFinite(height) || weight <= 0 || height <= 0) {
    return { ok: false, error: 'Informe peso e altura positivos.' };
  }
  if (!nutrition || !social) {
    return { ok: false, error: 'Registre informações nutricionais e sociais.' };
  }

  return {
    ok: true,
    data: { childId, date, weight, height, nutrition, social, notes },
  };
}

export function validateFollowupPayload(input: {
  childId?: unknown;
  triageId?: unknown;
  date?: unknown;
  type?: unknown;
  notes?: unknown;
  nextDate?: unknown;
  status?: unknown;
}):
  | {
      ok: true;
      data: {
        childId: string;
        triageId?: string;
        date: string;
        type: string;
        notes: string;
        nextDate: string;
        status: string;
      };
    }
  | { ok: false; error: string } {
  const childId = String(input.childId ?? '').trim();
  const triageId = input.triageId ? String(input.triageId).trim() : undefined;
  const date = String(input.date ?? '').trim();
  const type = String(input.type ?? '').trim() || 'Visita domiciliar';
  const notes = String(input.notes ?? '').trim();
  const nextDate = String(input.nextDate ?? '').trim();
  const status = String(input.status ?? '').trim() || 'Em acompanhamento';

  if (!childId || !date || !notes) {
    return { ok: false, error: 'Selecione a criança e preencha data e observações.' };
  }
  if (!isValidIsoDate(date)) {
    return { ok: false, error: 'Data do acompanhamento inválida.' };
  }
  if (nextDate && !isValidIsoDate(nextDate)) {
    return { ok: false, error: 'Data da próxima avaliação inválida.' };
  }
  if (nextDate && nextDate < date) {
    return { ok: false, error: 'A próxima avaliação não pode anteceder o registro.' };
  }
  if (!ALLOWED_STATUS.has(status)) {
    return { ok: false, error: 'Status de acompanhamento inválido.' };
  }

  return {
    ok: true,
    data: { childId, triageId, date, type, notes, nextDate, status },
  };
}

export function validateRegistrationInput(input: {
  name?: unknown;
  email?: unknown;
  password?: unknown;
  unit?: unknown;
}):
  | { ok: true; data: { name: string; email: string; password: string; unit: string } }
  | { ok: false; error: string } {
  const name = String(input.name ?? '').trim();
  const email = String(input.email ?? '').trim().toLowerCase();
  const password = String(input.password ?? '');
  const unit = String(input.unit ?? '').trim() || 'UBS Vila Esperança (demo)';

  if (!name || name.length < 2) {
    return { ok: false, error: 'Informe o nome completo do profissional.' };
  }
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: 'Informe um e-mail válido.' };
  }
  if (password.length < 8) {
    return { ok: false, error: 'A senha deve ter pelo menos 8 caracteres.' };
  }

  return { ok: true, data: { name, email, password, unit } };
}
