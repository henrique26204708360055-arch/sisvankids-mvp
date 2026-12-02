import React, { useState } from 'react';
import type { AuthUser, Navigate, Store, Triage } from '../types/index.ts';
import {
  PageTitle,
  Card,
  Button,
  Icon,
  Field,
  Notice,
  Avatar,
  Badge,
  Metric,
  Empty,
} from '../components/ui.tsx';
import { ageLabel, dateLabel, todayISO } from '../services/store.ts';
import { validateTriagePayload } from '../services/validation.ts';

export function NewTriage({
  store: s,
  user,
  childId,
  go,
  save,
}: {
  store: Store;
  user: AuthUser;
  childId?: string;
  go: Navigate;
  save: (t: {
    childId: string;
    date: string;
    weight: number;
    height: number;
    nutrition: string;
    social: string;
    notes: string;
  }) => Promise<Triage>;
}) {
  const today = todayISO();
  const [step, setStep] = useState(childId ? 2 : 1);
  const [child, setChild] = useState(childId ?? '');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [nutrition, setNutrition] = useState('');
  const [social, setSocial] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(today);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const c = s.children.find((x) => x.id === child);

  async function next() {
    setErr('');
    if (step === 1) {
      if (!c || !date) {
        setErr('Selecione a criança e informe a data.');
        return;
      }
      if (date > today) {
        setErr('A data da triagem não pode ser futura.');
        return;
      }
      if (date < c.birth) {
        setErr('A data da triagem não pode anteceder o nascimento da criança.');
        return;
      }
    }
    if (
      step === 2 &&
      (!Number.isFinite(Number(weight)) ||
        !Number.isFinite(Number(height)) ||
        Number(weight) <= 0 ||
        Number(height) <= 0)
    ) {
      setErr('Informe peso e altura positivos.');
      return;
    }
    if (step === 3 && (!nutrition.trim() || !social.trim())) {
      setErr('Registre informações nutricionais e sociais.');
      return;
    }
    if (step < 4) {
      setStep(step + 1);
      return;
    }

    if (!c) {
      setErr('Selecione uma criança válida.');
      return;
    }
    const check = validateTriagePayload(
      { childId: child, date, weight, height, nutrition, social, notes },
      c.birth,
      today,
    );
    if (!check.ok) {
      setErr(check.error);
      return;
    }

    setSaving(true);
    try {
      const saved = await save(check.data);
      go('resultado', saved.id);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Erro ao registrar triagem.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack">
      <PageTitle
        eyebrow="TRIAGEM INTEGRADA · MVP"
        title="Nova Triagem Nutricional e Social"
        description={`Etapa ${step} de 4`}
      />
      <Card>
        <ol className="stepper">
          {[
            'Identificação',
            'Antropometria',
            'Nutrição & Social',
            'Revisão e conclusão',
          ].map((n, i) => (
            <li key={n} className={i + 1 <= step ? 'current' : ''}>
              <button
                type="button"
                disabled={i + 1 > step || saving}
                onClick={() => {
                  setStep(i + 1);
                  setErr('');
                }}
                aria-current={step === i + 1 ? 'step' : undefined}
              >
                {i + 1 < step ? '✓' : i + 1}
              </button>
              <strong>{n}</strong>
              <small>
                {i + 1 < step ? 'Concluído' : i + 1 === step ? 'Em preenchimento' : 'Pendente'}
              </small>
            </li>
          ))}
        </ol>
      </Card>
      {c && (
        <Card className="patient-strip">
          <div className="person-cell">
            <Avatar name={c.name} />
            <div>
              <strong>{c.name}</strong>
              <small>
                {ageLabel(c, date >= c.birth ? date : today)} · {c.id}
              </small>
            </div>
          </div>
          <Button variant="ghost" onClick={() => setStep(1)} disabled={saving}>
            Trocar criança
          </Button>
        </Card>
      )}
      <div className="triage-grid">
        <Card className="stack">
          {step === 1 ? (
            <>
              <h2>Identificação da criança</h2>
              <Field label="Criança cadastrada" required>
                <select value={child} onChange={(e) => setChild(e.target.value)}>
                  <option value="">Selecione uma criança</option>
                  {s.children.map((x) => (
                    <option value={x.id} key={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Data da triagem" required>
                <input
                  type="date"
                  min={c?.birth}
                  max={today}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </Field>
              <Field label="Profissional">
                <input readOnly value={user.name} />
              </Field>
              {!s.children.length && (
                <Button onClick={() => go('cadastro')}>Cadastrar criança</Button>
              )}
            </>
          ) : step === 2 ? (
            <>
              <h2>Avaliação antropométrica direta</h2>
              <p className="muted">
                Registre medidas observadas. Nenhum limite clínico é calculado automaticamente.
              </p>
              <div className="form-grid">
                <Field label="Peso (kg)" required>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="Ex.: 9,10"
                  />
                </Field>
                <Field label="Altura / comprimento (cm)" required>
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="Ex.: 81,5"
                  />
                </Field>
              </div>
            </>
          ) : step === 3 ? (
            <>
              <h2>Hábitos e acesso nutricional</h2>
              <Field label="Informações nutricionais" required>
                <textarea
                  value={nutrition}
                  onChange={(e) => setNutrition(e.target.value)}
                  placeholder="Descreva os hábitos e o acesso à alimentação (exemplo fictício)."
                />
              </Field>
              <h2>Vulnerabilidade socioeconômica e domiciliar</h2>
              <Field label="Informações sociais" required>
                <textarea
                  value={social}
                  onChange={(e) => setSocial(e.target.value)}
                  placeholder="Descreva as condições observadas, sem dados reais."
                />
              </Field>
              <Field label="Observações adicionais">
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
              </Field>
            </>
          ) : (
            <>
              <h2>Revisão dos dados</h2>
              <dl className="details">
                <dt>Criança</dt>
                <dd>{c?.name}</dd>
                <dt>Data</dt>
                <dd>{dateLabel(date)}</dd>
                <dt>Peso</dt>
                <dd>{weight} kg</dd>
                <dt>Altura</dt>
                <dd>{height} cm</dd>
                <dt>Nutrição</dt>
                <dd>{nutrition}</dd>
                <dt>Condições sociais</dt>
                <dd>{social}</dd>
                <dt>Observações</dt>
                <dd>{notes || '—'}</dd>
              </dl>
              <Notice>
                A classificação permanecerá pendente até a integração de um instrumento validado.
              </Notice>
            </>
          )}
        </Card>
        <Card className="side-info">
          <h2>
            <Icon name="monitor_heart" /> Resumo da avaliação
          </h2>
          <div className="subpanel">
            <span className="muted">Peso informado</span>
            <strong className="large-number">{weight || '—'} kg</strong>
          </div>
          <div className="subpanel">
            <span className="muted">Altura informada</span>
            <strong className="large-number">{height || '—'} cm</strong>
          </div>
          <Badge risk="Pendente" />
          <Notice>
            Não há cálculo de escore OMS, diagnóstico, prescrição ou encaminhamento automático
            neste protótipo.
          </Notice>
        </Card>
      </div>
      {err && (
        <p role="alert" className="error-msg">
          {err}
        </p>
      )}
      <Card className="action-footer">
        <Button
          variant="secondary"
          disabled={saving}
          onClick={() => (step > 1 ? setStep(step - 1) : go('historico'))}
        >
          <Icon name="arrow_back" /> {step > 1 ? 'Etapa anterior' : 'Cancelar'}
        </Button>
        <Button disabled={saving} onClick={() => void next()}>
          {saving ? 'Salvando...' : step === 4 ? 'Concluir triagem' : 'Avançar'}{' '}
          <Icon name="arrow_forward" />
        </Button>
      </Card>
    </div>
  );
}

export function Result({
  store: s,
  triageId,
  go,
}: {
  store: Store;
  triageId?: string;
  go: Navigate;
}) {
  const t = s.triages.find((x) => x.id === triageId);
  const c = s.children.find((x) => x.id === t?.childId);
  if (!t || !c) {
    return (
      <Card>
        <div className="empty">
          <Empty text="Selecione uma triagem no histórico." />
          <Button onClick={() => go('historico')}>Abrir histórico</Button>
        </div>
      </Card>
    );
  }
  return (
    <div className="stack">
      <PageTitle
        eyebrow="RESULTADO DA TRIAGEM"
        title="Triagem registrada"
        description="Registro demonstrativo · Sem validade clínica"
        actions={
          <Button variant="secondary" onClick={() => go('historico')}>
            Ver histórico
          </Button>
        }
      />
      <Card className="patient-strip">
        <div className="person-cell">
          <Avatar name={c.name} />
          <div>
            <strong>{c.name}</strong>
            <small>
              {c.id} · {dateLabel(t.date)} · {t.professional}
            </small>
          </div>
        </div>
        <Button variant="ghost" onClick={() => go('perfil-crianca', c.id)}>
          Ver perfil
        </Button>
      </Card>
      <Card className={`result-highlight ${t.risk === 'Alto risco' ? 'result-high' : ''}`}>
        <div>
          <p className="eyebrow">CLASSIFICAÇÃO DE RISCO DA TRIAGEM</p>
          <h2>{t.risk}</h2>
          <p>
            {t.risk === 'Pendente'
              ? 'Aguardando mecanismo validado de classificação.'
              : 'Classificação ilustrativa de uma triagem fictícia, sem interpretação clínica.'}
          </p>
        </div>
        <Badge risk={t.risk} />
      </Card>
      <div className="two-col">
        <Card>
          <h2>Indicadores antropométricos e nutricionais</h2>
          <div className="two-col">
            <Metric
              label="Peso"
              value={`${t.weight} kg`}
              icon="scale"
              detail="Medida registrada"
            />
            <Metric
              label="Altura"
              value={`${t.height} cm`}
              icon="straighten"
              detail="Medida registrada"
            />
          </div>
          <p className="preserve">{t.nutrition}</p>
        </Card>
        <Card>
          <h2>Vulnerabilidade socioeconômica e domiciliar</h2>
          <p className="preserve">{t.social}</p>
          <h3>Observações registradas</h3>
          <p className="preserve">{t.notes || 'Sem observações.'}</p>
        </Card>
      </div>
      <Card>
        <h2>Acompanhamento profissional</h2>
        <Notice>
          O SISVANKids é um instrumento de apoio. As condutas e os encaminhamentos devem ser
          definidos por profissionais autorizados, não pelo protótipo.
        </Notice>
      </Card>
      <Card className="action-footer">
        <Button variant="secondary" onClick={() => go('dashboard')}>
          <Icon name="home" /> Voltar ao dashboard
        </Button>
        <Button onClick={() => go('acompanhamento', c.id)}>
          <Icon name="clinical_notes" /> Registrar acompanhamento
        </Button>
      </Card>
    </div>
  );
}
