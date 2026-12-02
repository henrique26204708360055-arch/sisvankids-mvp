import React, { useEffect, useState } from 'react';
import type { AuthUser } from '../types/index.ts';
import { api } from '../services/api.ts';
import { Logo } from '../components/Layout.tsx';
import { Button, Field, Icon, Notice } from '../components/ui.tsx';

type Mode = 'login' | 'bootstrap' | 'register';

export default function Login({
  onEnter,
}: {
  onEnter: (token: string, user: AuthUser) => void;
}) {
  const [mode, setMode] = useState<Mode>('login');
  const [hasUsers, setHasUsers] = useState<boolean | null>(null);
  const [name, setName] = useState('Dra. Luana Silva');
  const [email, setEmail] = useState('luana.silva@sisvan.demo');
  const [unit, setUnit] = useState('UBS Vila Esperança (demo)');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getAuthStatus()
      .then((res) => {
        if (!active) return;
        setHasUsers(res.hasUsers);
        setMode(res.hasUsers ? 'login' : 'bootstrap');
      })
      .catch(() => {
        if (!active) return;
        setHasUsers(true);
        setMode('login');
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');

    if (mode === 'bootstrap' || mode === 'register') {
      if (!name.trim() || !email.trim()) {
        setErr('Informe o nome profissional e o e-mail.');
        return;
      }
      if (password.length < 8) {
        setErr('A senha deve ter pelo menos 8 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setErr('As senhas informadas não conferem.');
        return;
      }
    } else {
      if (!email.trim() || !password) {
        setErr('Informe e-mail e senha para entrar.');
        return;
      }
    }

    setLoading(true);
    try {
      const result =
        mode === 'bootstrap'
          ? await api.bootstrap({ name, email, password, unit })
          : mode === 'register'
            ? await api.register({ name, email, password, unit })
            : await api.login({ email, password });
      onEnter(result.token, result.user);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Falha ao autenticar.');
    } finally {
      setLoading(false);
    }
  }

  function switchMode(nextMode: Mode) {
    setErr('');
    setPassword('');
    setConfirmPassword('');
    if (nextMode === 'register' && hasUsers) {
      setName('');
      setEmail('');
    }
    setMode(nextMode);
  }

  return (
    <main className="login-wrap">
      <div className="login-grid">
        <section className="login-intro">
          <div className="login-tag">
            <Icon name="science" /> PROJETO EXPERIMENTAL / MVP ACADÊMICO
          </div>
          <div className="login-copy">
            <p>PRIMEIRA INFÂNCIA PROTEGIDA (0 A 6 ANOS)</p>
            <h1>Vigilância nutricional, triagem precoce e proteção integral.</h1>
            <p>
              Instrumento unificado para profissionais de saúde e educação. Organize triagens,
              identifique situações de atenção e acompanhe a primeira infância.
            </p>
          </div>
          <div className="login-tag">
            <Icon name="school" /> Ambiente acadêmico com persistência local
          </div>
          <svg aria-hidden="true" className="login-wave" viewBox="0 0 450 180">
            <path
              d="M-30 80 Q70 5 170 85 T450 65"
              stroke="#6df5e1"
              strokeWidth="22"
              opacity=".12"
              fill="none"
            />
            <circle cx="90" cy="160" r="65" fill="#6df5e1" opacity=".08" />
          </svg>
        </section>

        <section className="login-form">
          <Logo />
          {mode === 'bootstrap' ? (
            <>
              <h2>Primeiro Acesso · Criar Conta</h2>
              <p className="muted">
                Configure a primeira credencial profissional para iniciar o ambiente persistente do
                SISVANKids.
              </p>
            </>
          ) : mode === 'register' ? (
            <>
              <h2>Cadastrar Profissional</h2>
              <p className="muted">Crie uma nova conta acadêmica para acessar o sistema.</p>
            </>
          ) : (
            <>
              <h2>Acesso ao Sistema</h2>
              <p className="muted">Entre no ambiente acadêmico do SISVANKids.</p>
            </>
          )}

          <form onSubmit={handleSubmit} noValidate className="stack">
            {(mode === 'bootstrap' || mode === 'register') && (
              <Field label="Nome completo do profissional" required>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex.: Dra. Luana Silva"
                  autoComplete="name"
                />
              </Field>
            )}

            <Field label="E-mail institucional (fictício)" required>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="profissional@sisvan.demo"
                autoComplete="email"
              />
            </Field>

            <Field label={mode === 'login' ? 'Senha' : 'Definir senha (mín. 8 caracteres)'} required>
              <div className="password-row">
                <input
                  type={show ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite sua senha"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}
                  onClick={() => setShow(!show)}
                >
                  <Icon name={show ? 'visibility_off' : 'visibility'} />
                </button>
              </div>
            </Field>

            {(mode === 'bootstrap' || mode === 'register') && (
              <>
                <Field label="Confirmar senha" required>
                  <input
                    type={show ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a senha"
                    autoComplete="new-password"
                  />
                </Field>
                <Field label="Unidade de atendimento">
                  <select value={unit} onChange={(e) => setUnit(e.target.value)}>
                    <option value="UBS Vila Esperança (demo)">UBS Vila Esperança (demo)</option>
                    <option value="UBS Jardim Aurora (demo)">UBS Jardim Aurora (demo)</option>
                  </select>
                </Field>
              </>
            )}

            {err && (
              <p className="error-msg" role="alert">
                {err}
              </p>
            )}

            <Button type="submit" disabled={loading || hasUsers === null}>
              {loading
                ? 'Processando...'
                : mode === 'bootstrap'
                  ? 'Criar Acesso e Entrar'
                  : mode === 'register'
                    ? 'Cadastrar e Entrar'
                    : 'Entrar no Sistema'}{' '}
              <Icon name="arrow_forward" />
            </Button>
          </form>

          {hasUsers && (
            <Button
              variant="ghost"
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
            >
              {mode === 'login'
                ? 'Cadastrar nova conta profissional'
                : 'Já tenho conta · Fazer login'}
            </Button>
          )}

          <Notice>
            Ambiente acadêmico com autenticação em servidor local e persistência em banco de dados.
            Utilize apenas dados fictícios; não está conectado a sistemas governamentais.
          </Notice>
          <p className="muted text-xs">SISVANKids · Projeto acadêmico FAETERJ-Rio</p>
        </section>
      </div>
    </main>
  );
}
