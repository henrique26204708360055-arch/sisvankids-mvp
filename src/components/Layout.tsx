import React, { useEffect, useState } from 'react';
import type { AuthUser, Navigate, Route, Store } from '../types/index.ts';
import { Avatar, Icon } from './ui.tsx';

const nav: { page: Route; label: string; icon: string; match: Route[] }[] = [
  { page: 'dashboard', label: 'Dashboard', icon: 'grid_view', match: ['dashboard'] },
  {
    page: 'criancas',
    label: 'Crianças',
    icon: 'child_care',
    match: ['criancas', 'cadastro', 'perfil-crianca'],
  },
  {
    page: 'historico',
    label: 'Triagens',
    icon: 'vital_signs',
    match: ['historico', 'nova-triagem', 'resultado'],
  },
  {
    page: 'acompanhamento',
    label: 'Acompanhamentos',
    icon: 'monitoring',
    match: ['acompanhamento'],
  },
  { page: 'perfil-usuario', label: 'Meu Perfil', icon: 'person', match: ['perfil-usuario'] },
];

export function Logo() {
  return (
    <div className="logo">
      <span className="logo-icon">
        <Icon name="health_and_safety" />
      </span>
      <div>
        <strong>
          SISVAN<span>Kids</span>
        </strong>
        <small>Triagem &amp; Vulnerabilidade</small>
      </div>
    </div>
  );
}

export function Layout({
  page,
  go,
  store,
  user,
  onLogout,
  children,
}: {
  page: Route;
  go: Navigate;
  store: Store;
  user: AuthUser;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  function navigate(p: Route) {
    setOpen(false);
    go(p);
  }

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <Logo />
        <span className="nav-caption">MENU PRINCIPAL</span>
        <nav aria-label="Menu principal">
          {nav.map((n) => (
            <a
              key={n.page}
              href={`#/${n.page}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(n.page);
              }}
              aria-current={n.match.includes(page) ? 'page' : undefined}
              className={n.match.includes(page) ? 'active' : ''}
            >
              <Icon name={n.icon} />
              <span>{n.label}</span>
              {n.page === 'criancas' && <small>{store.children.length}</small>}
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Avatar name={user.name} />
          <div>
            <strong>{user.name}</strong>
            <small>{user.role}</small>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Sair"
            title="Encerrar sessão"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
          >
            <Icon name="logout" />
          </button>
        </div>
      </aside>
      {open && (
        <button
          type="button"
          className="backdrop"
          aria-label="Fechar menu"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="workspace">
        <header className="topbar">
          <button
            type="button"
            className="mobile-menu icon-btn"
            onClick={() => setOpen((v) => !v)}
            aria-label="Abrir menu"
            aria-expanded={open}
          >
            <Icon name="menu" />
          </button>
          <button type="button" className="top-search" onClick={() => go('criancas')}>
            <Icon name="search" /> Buscar crianças e registros
          </button>
          <div className="top-right">
            <div className="unit">
              <Icon name="location_on" />
              <div>
                <small>UNIDADE ATIVA</small>
                <strong>{user.unit}</strong>
              </div>
            </div>
            <button type="button" className="user-link" onClick={() => go('perfil-usuario')}>
              <Avatar name={user.name} />
              <span>
                {user.name}
                <small>{user.role} (MVP)</small>
              </span>
            </button>
          </div>
        </header>
        <main className="content" id="main-content">
          <div className="demo-bar">
            <Icon name="science" /> Protótipo acadêmico · Dados fictícios · Persistência local · Sem
            diagnóstico clínico
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
