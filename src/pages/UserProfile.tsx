import React, { useState } from 'react';
import type { AuthUser, Store } from '../types/index.ts';
import { api } from '../services/api.ts';
import { PageTitle, Card, Button, Icon, Avatar, Notice, Metric, Field } from '../components/ui.tsx';

export default function UserProfile({
  store: s,
  user,
  token,
  onLogout,
}: {
  store: Store;
  user: AuthUser;
  token: string;
  onLogout: () => void;
}) {
  const [pref, setPref] = useState([true, false, true]);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [err, setErr] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    setSuccess('');
    if (!currentPassword || newPassword.length < 8) {
      setErr('Informe a senha atual e uma nova senha com pelo menos 8 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErr('A confirmação da nova senha não confere.');
      return;
    }
    setSaving(true);
    try {
      await api.changePassword(token, { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess('Senha atualizada com sucesso.');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Não foi possível atualizar a senha.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack">
      <PageTitle
        eyebrow="SISVANKIDS · CONFIGURAÇÕES"
        title="Meu Perfil & Configurações de Acesso"
        description="Identidade profissional, troca de senha e preferências locais."
      />
      <div className="two-col profile-grid">
        <div className="stack">
          <Card className="professional">
            <div className="professional-cover" />
            <Avatar name={user.name} />
            <h2>{user.name}</h2>
            <p className="muted">Profissional de saúde (conta acadêmica)</p>
            <dl className="details">
              <dt>Unidade</dt>
              <dd>{user.unit}</dd>
              <dt>E-mail</dt>
              <dd>{user.email}</dd>
              <dt>Perfil</dt>
              <dd>{user.role}</dd>
            </dl>
          </Card>
          <Card>
            <h2>Atividade no SISVANKids</h2>
            <div className="two-col">
              <Metric
                label="Triagens"
                value={s.triages.length}
                icon="vital_signs"
                detail="Registros persistidos"
              />
              <Metric
                label="Acompanhamentos"
                value={s.followups.length}
                icon="monitoring"
                detail="Registros persistidos"
              />
            </div>
          </Card>
        </div>
        <div className="stack">
          <Card className="stack">
            <h2>
              <Icon name="lock_reset" /> Segurança e acesso
            </h2>
            <form className="stack" noValidate onSubmit={handleChangePassword}>
              <Field label="Senha atual" required>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </Field>
              <div className="form-grid">
                <Field label="Nova senha (mín. 8 caracteres)" required>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                </Field>
                <Field label="Confirmar nova senha" required>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                </Field>
              </div>
              {err && (
                <p role="alert" className="error-msg">
                  {err}
                </p>
              )}
              {success && (
                <p role="status" className="notice">
                  {success}
                </p>
              )}
              <Button type="submit" disabled={saving}>
                <Icon name="save" /> {saving ? 'Atualizando...' : 'Atualizar Senha'}
              </Button>
            </form>
          </Card>
          <Card>
            <h2>Preferências do sistema</h2>
            {['Avisos de acompanhamento', 'Resumo de atividades', 'Lembretes de revisão'].map(
              (x, i) => (
                <label className="switch-row" key={x}>
                  <div>
                    <strong>{x}</strong>
                    <small>Preferência visual local, sem envio de notificações.</small>
                  </div>
                  <input
                    type="checkbox"
                    checked={pref[i]}
                    onChange={(e) =>
                      setPref((p) => p.map((v, j) => (j === i ? e.target.checked : v)))
                    }
                  />
                </label>
              ),
            )}
          </Card>
          <Card className="stack">
            <h2>Privacidade &amp; responsabilidade</h2>
            <p>
              Ambiente acadêmico sem integrações governamentais, sem dados pessoais reais e sem
              certificação clínica. Os registros são salvos localmente no banco de dados SQLite do
              servidor.
            </p>
            <div>
              <Button variant="secondary" onClick={onLogout}>
                <Icon name="logout" /> Encerrar sessão
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
