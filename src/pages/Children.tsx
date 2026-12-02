import React, { useEffect, useState } from 'react';
import type { Child, Navigate, Store } from '../types/index.ts';
import {
  PageTitle,
  Card,
  Metric,
  Button,
  Icon,
  Badge,
  Avatar,
  Empty,
  Field,
  Notice,
} from '../components/ui.tsx';
import {
  age,
  ageLabel,
  countRisk,
  riskOf,
  latest,
  dateLabel,
  filterChildren,
  todayISO,
} from '../services/store.ts';
import { validateChildPayload } from '../services/validation.ts';

export function Children({
  store: s,
  go,
  initialSearch,
}: {
  store: Store;
  go: Navigate;
  initialSearch?: { query: string; nonce: number };
}) {
  const [q, setQ] = useState(initialSearch?.query ?? '');
  const [risk, setRisk] = useState('Todos');
  const [range, setRange] = useState('Todos');
  const [page, setPage] = useState(1);
  const per = 8;
  const hasFilter = Boolean(q || risk !== 'Todos' || range !== 'Todos');

  useEffect(() => {
    if (!initialSearch) return;
    setQ(initialSearch.query);
    setRisk('Todos');
    setRange('Todos');
    setPage(1);
  }, [initialSearch?.nonce]);

  const rows = filterChildren(s.children, q).filter(
    (c) =>
      (risk === 'Todos' || riskOf(s, c.id) === risk) &&
      (range === 'Todos' ||
        (range === '0–11 meses'
          ? age(c.birth) < 12
          : range === '1–3 anos'
            ? age(c.birth) >= 12 && age(c.birth) < 48
            : age(c.birth) >= 48 && age(c.birth) < 84)),
  );
  const max = Math.max(1, Math.ceil(rows.length / per));
  const p = Math.min(page, max);

  return (
    <div className="stack">
      <PageTitle
        eyebrow="PRONTUÁRIO E CADASTRO"
        title="Crianças cadastradas"
        description={`${s.children.length} registros persistidos na base`}
        actions={
          <Button onClick={() => go('cadastro')}>
            <Icon name="person_add" /> Cadastrar Nova Criança
          </Button>
        }
      />
      <div className="metrics">
        <Metric
          label="Total de crianças"
          value={s.children.length}
          icon="child_care"
          detail="Cadastros ativos"
        />
        <Metric
          label="Alto risco"
          value={countRisk(s, 'Alto risco')}
          icon="warning"
          detail="Classificação simulada"
        />
        <Metric
          label="Risco moderado"
          value={countRisk(s, 'Risco moderado')}
          icon="monitor_heart"
          detail="Classificação simulada"
        />
        <Metric
          label="Baixo risco"
          value={countRisk(s, 'Baixo risco')}
          icon="verified"
          detail="Classificação simulada"
        />
      </div>
      <Card>
        <div className="filter-row">
          <Field label="Pesquisar criança">
            <input
              placeholder="Nome, responsável ou identificador"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
          </Field>
          <Field label="Classificação de risco">
            <select
              value={risk}
              onChange={(e) => {
                setRisk(e.target.value);
                setPage(1);
              }}
            >
              {['Todos', 'Baixo risco', 'Risco moderado', 'Alto risco', 'Pendente'].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </Field>
          <Field label="Faixa etária">
            <select
              value={range}
              onChange={(e) => {
                setRange(e.target.value);
                setPage(1);
              }}
            >
              {['Todos', '0–11 meses', '1–3 anos', '4–6 anos'].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </Field>
        </div>
      </Card>
      <Card className="table-panel">
        <div className="table-scroll">
          <table className="children-table">
            <thead>
              <tr>
                <th>Criança &amp; ID</th>
                <th>Idade / Sexo</th>
                <th>Responsável</th>
                <th>Última triagem</th>
                <th>Classificação de risco</th>
                <th>Acompanhamento</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice((p - 1) * per, p * per).map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="person-cell">
                      <Avatar name={c.name} />
                      <span>
                        <strong>{c.name}</strong>
                        <small>{c.id}</small>
                      </span>
                    </div>
                  </td>
                  <td>
                    {ageLabel(c)}
                    <small>{c.sex}</small>
                  </td>
                  <td>{c.guardian || '—'}</td>
                  <td>{dateLabel(latest(s, c.id)?.date ?? '')}</td>
                  <td>
                    <Badge risk={riskOf(s, c.id)} />
                  </td>
                  <td>
                    {s.followups.some(
                      (f) => f.childId === c.id && f.status === 'Em acompanhamento',
                    )
                      ? 'Em acompanhamento'
                      : 'Sem registro ativo'}
                  </td>
                  <td>
                    <div className="actions">
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Nova triagem de ${c.name}`}
                        title="Nova triagem"
                        onClick={() => go('nova-triagem', c.id)}
                      >
                        <Icon name="monitor_weight" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Perfil de ${c.name}`}
                        title="Ver perfil"
                        onClick={() => go('perfil-crianca', c.id)}
                      >
                        <Icon name="visibility" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Editar ${c.name}`}
                        title="Editar cadastro"
                        onClick={() => go('cadastro', c.id)}
                      >
                        <Icon name="edit" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && (
            <div className="empty">
              <Empty text="Nenhuma criança corresponde aos filtros selecionados." />
              {hasFilter && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setQ('');
                    setRisk('Todos');
                    setRange('Todos');
                    setPage(1);
                  }}
                >
                  Limpar filtros
                </Button>
              )}
            </div>
          )}
        </div>
        <div className="pagination">
          <span>
            Mostrando {rows.length ? (p - 1) * per + 1 : 0} a {Math.min(p * per, rows.length)} de{' '}
            {rows.length}
          </span>
          <div className="actions">
            <Button variant="ghost" disabled={p === 1} onClick={() => setPage(p - 1)}>
              Anterior
            </Button>
            <span>
              {p} / {max}
            </span>
            <Button variant="ghost" disabled={p === max} onClick={() => setPage(p + 1)}>
              Próxima
            </Button>
          </div>
        </div>
      </Card>
      <Notice>
        Cadastros fictícios. Documentos pessoais, fotos e identificadores governamentais não são
        coletados nesta versão.
      </Notice>
    </div>
  );
}

const blank: Child = {
  id: '',
  name: '',
  birth: '',
  sex: '',
  guardian: '',
  phone: '',
  unit: 'UBS Vila Esperança (demo)',
  school: '',
  city: '',
  notes: '',
};

export function Register({
  child,
  save,
  go,
}: {
  child?: Child;
  save: (c: Child) => Promise<Child>;
  go: Navigate;
}) {
  const [c, setC] = useState<Child>(child ?? blank);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const change = (k: keyof Child, v: string) => {
    setC((p) => ({ ...p, [k]: v }));
    if (err) setErr('');
  };
  const today = todayISO();

  async function finish(triage = false) {
    const check = validateChildPayload(c, today);
    if (!check.ok) {
      setErr(check.error);
      return;
    }
    setSaving(true);
    setErr('');
    try {
      const saved = await save({ ...check.data, id: c.id });
      go(triage ? 'nova-triagem' : 'perfil-crianca', saved.id);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Erro ao salvar cadastro.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack">
      <PageTitle
        eyebrow="CRIANÇAS / CADASTRO"
        title={child ? 'Editar cadastro' : 'Cadastrar Nova Criança'}
        description="Preencha os dados básicos. Campos complementares são opcionais."
        actions={
          <Button variant="secondary" onClick={() => go('criancas')}>
            <Icon name="arrow_back" /> Voltar à listagem
          </Button>
        }
      />
      <form
        className="stack"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void finish();
        }}
      >
        <Card className="accent-panel">
          <h2>1. Identificação e dados básicos da criança</h2>
          <p className="muted">Informações essenciais para identificação e acompanhamento.</p>
          <div className="form-grid">
            <Field label="Nome completo" required>
              <input required value={c.name} onChange={(e) => change('name', e.target.value)} />
            </Field>
            <Field label="Data de nascimento" required>
              <input
                type="date"
                max={today}
                required
                value={c.birth}
                onChange={(e) => change('birth', e.target.value)}
              />
            </Field>
            <Field label="Sexo" required>
              <select required value={c.sex} onChange={(e) => change('sex', e.target.value)}>
                <option value="">Selecione</option>
                <option>Feminino</option>
                <option>Masculino</option>
                <option>Não informado</option>
              </select>
            </Field>
          </div>
        </Card>
        <Card className="accent-panel">
          <h2>2. Filiação e responsável legal</h2>
          <div className="form-grid">
            <Field label="Nome do responsável (opcional)">
              <input value={c.guardian} onChange={(e) => change('guardian', e.target.value)} />
            </Field>
            <Field label="Telefone fictício (opcional)">
              <input type="tel" value={c.phone} onChange={(e) => change('phone', e.target.value)} />
            </Field>
          </div>
        </Card>
        <Card className="accent-panel">
          <h2>3. Vínculo territorial e institucional</h2>
          <div className="form-grid">
            <Field label="Unidade de atendimento">
              <input value={c.unit} onChange={(e) => change('unit', e.target.value)} />
            </Field>
            <Field label="Instituição de ensino (opcional)">
              <input value={c.school} onChange={(e) => change('school', e.target.value)} />
            </Field>
            <Field label="Município (opcional)">
              <input value={c.city} onChange={(e) => change('city', e.target.value)} />
            </Field>
          </div>
          <Field label="Observações (opcional)">
            <textarea value={c.notes} onChange={(e) => change('notes', e.target.value)} />
          </Field>
        </Card>
        <Notice>
          Use apenas dados fictícios. As informações inseridas serão persistidas na base local da
          aplicação.
        </Notice>
        {err && (
          <p className="error-msg" role="alert">
            {err}
          </p>
        )}
        <Card className="action-footer">
          <Button variant="ghost" onClick={() => go('criancas')} disabled={saving}>
            Cancelar
          </Button>
          <div className="actions">
            <Button
              variant="secondary"
              disabled={saving}
              onClick={() => void finish(true)}
            >
              <Icon name="vital_signs" /> Salvar e Iniciar Triagem
            </Button>
            <Button type="submit" disabled={saving}>
              <Icon name="save" /> {saving ? 'Salvando...' : 'Salvar Cadastro'}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
