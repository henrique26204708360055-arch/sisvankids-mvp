import React, { useCallback, useEffect, useState } from 'react';
import type { AuthUser, Child, Followup, Navigate, Route, Store, Triage } from './types/index.ts';
import { api } from './services/api.ts';
import { Layout } from './components/Layout.tsx';
import { Button, Card, Empty } from './components/ui.tsx';
import Login from './pages/Login.tsx';
import Dashboard from './pages/Dashboard.tsx';
import { Children, Register } from './pages/Children.tsx';
import { NewTriage, Result } from './pages/Triage.tsx';
import { ChildProfile, Followups, History } from './pages/Records.tsx';
import UserProfile from './pages/UserProfile.tsx';

const valid: Route[] = [
  'login',
  'dashboard',
  'criancas',
  'cadastro',
  'perfil-crianca',
  'nova-triagem',
  'resultado',
  'historico',
  'acompanhamento',
  'perfil-usuario',
];

function readRoute(): { page: Route; id?: string } {
  const [p, raw] = window.location.hash.replace(/^#\/?/, '').split('/');
  let id: string | undefined;
  try {
    id = raw ? decodeURIComponent(raw) : undefined;
  } catch {
    id = undefined;
  }
  return { page: valid.includes(p as Route) ? (p as Route) : 'login', id };
}

const emptyStore: Store = { children: [], triages: [], followups: [] };

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [store, setStore] = useState<Store>(emptyStore);
  const [auth, setAuth] = useState<{ token: string; user: AuthUser } | null>(null);
  const [loadingStore, setLoadingStore] = useState(false);
  const [storeError, setStoreError] = useState('');
  const [childrenSearch, setChildrenSearch] = useState<{ query: string; nonce: number } | undefined>(
    undefined,
  );

  useEffect(() => {
    const change = () => {
      setRoute(readRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);

  const go: Navigate = useCallback((page, id) => {
    const hash = `#/${page}${id ? '/' + encodeURIComponent(id) : ''}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      setRoute({ page, id });
    }
    window.scrollTo(0, 0);
  }, []);

  const handleGlobalSearch = useCallback(
    (query: string) => {
      setChildrenSearch({ query, nonce: Date.now() });
      go('criancas');
    },
    [go],
  );

  const loadStore = useCallback(async (token: string) => {
    setLoadingStore(true);
    setStoreError('');
    try {
      const data = await api.getStore(token);
      setStore(data);
    } catch (error) {
      setStoreError(
        error instanceof Error ? error.message : 'Não foi possível carregar os registros.',
      );
    } finally {
      setLoadingStore(false);
    }
  }, []);

  function handleEnter(token: string, user: AuthUser) {
    setAuth({ token, user });
    setChildrenSearch(undefined);
    void loadStore(token);
    go('dashboard');
  }

  function handleLogout() {
    const currentToken = auth?.token;
    setAuth(null);
    setStore(emptyStore);
    setStoreError('');
    setChildrenSearch(undefined);
    if (currentToken) {
      void api.logout(currentToken).catch(() => {});
    }
    go('login');
  }

  async function saveChild(c: Child): Promise<Child> {
    if (!auth) throw new Error('Sessão expirada.');
    const { id, ...fields } = c;
    const { child } = id
      ? await api.updateChild(auth.token, id, fields)
      : await api.createChild(auth.token, fields);

    setStore((s) => ({
      ...s,
      children: s.children.some((x) => x.id === child.id)
        ? s.children.map((x) => (x.id === child.id ? child : x))
        : [...s.children, child],
    }));
    return child;
  }

  async function saveTriage(input: {
    childId: string;
    date: string;
    weight: number;
    height: number;
    nutrition: string;
    social: string;
    notes: string;
  }): Promise<Triage> {
    if (!auth) throw new Error('Sessão expirada.');
    const { triage } = await api.createTriage(auth.token, input);
    setStore((s) => ({ ...s, triages: [...s.triages, triage] }));
    return triage;
  }

  async function saveFollowup(input: Omit<Followup, 'id'>): Promise<Followup> {
    if (!auth) throw new Error('Sessão expirada.');
    const { followup } = await api.createFollowup(auth.token, input);
    setStore((s) => ({ ...s, followups: [...s.followups, followup] }));
    return followup;
  }

  if (!auth || route.page === 'login') {
    return <Login onEnter={handleEnter} />;
  }

  const { page, id } = route;
  let content: React.ReactNode;

  if (loadingStore) {
    content = (
      <Card>
        <div className="empty">
          <p>Carregando registros do servidor...</p>
        </div>
      </Card>
    );
  } else if (storeError) {
    content = (
      <Card>
        <div className="empty">
          <Empty text={storeError} />
          <Button onClick={() => void loadStore(auth.token)}>Tentar novamente</Button>
        </div>
      </Card>
    );
  } else {
    switch (page) {
      case 'dashboard':
        content = <Dashboard store={store} user={auth.user} go={go} />;
        break;
      case 'criancas':
        content = <Children store={store} go={go} initialSearch={childrenSearch} />;
        break;
      case 'cadastro':
        content = (
          <Register child={store.children.find((c) => c.id === id)} save={saveChild} go={go} />
        );
        break;
      case 'perfil-crianca':
        content = <ChildProfile store={store} childId={id} go={go} />;
        break;
      case 'nova-triagem':
        content = (
          <NewTriage
            store={store}
            user={auth.user}
            childId={id}
            go={go}
            save={saveTriage}
          />
        );
        break;
      case 'resultado':
        content = <Result store={store} triageId={id} go={go} />;
        break;
      case 'historico':
        content = <History store={store} childId={id} go={go} />;
        break;
      case 'acompanhamento':
        content = <Followups store={store} childId={id} go={go} save={saveFollowup} />;
        break;
      case 'perfil-usuario':
        content = (
          <UserProfile store={store} user={auth.user} token={auth.token} onLogout={handleLogout} />
        );
        break;
      default:
        content = <Dashboard store={store} user={auth.user} go={go} />;
    }
  }

  return (
    <Layout
      page={page}
      go={go}
      onGlobalSearch={handleGlobalSearch}
      store={store}
      user={auth.user}
      onLogout={handleLogout}
    >
      <div key={`${page}/${id ?? ''}`}>{content}</div>
    </Layout>
  );
}
