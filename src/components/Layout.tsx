import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { AuthUser, Navigate, Route, Store } from '../types/index.ts';
import { ageLabel, filterChildren, riskOf } from '../services/store.ts';
import { Avatar, Badge, Icon } from './ui.tsx';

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
  onGlobalSearch,
  store,
  user,
  onLogout,
  children,
}: {
  page: Route;
  go: Navigate;
  onGlobalSearch: (query: string) => void;
  store: Store;
  user: AuthUser;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  const trimmedQuery = search.trim();
  const matches = useMemo(
    () => (trimmedQuery ? filterChildren(store.children, trimmedQuery) : []),
    [store.children, trimmedQuery],
  );
  const suggestions = matches.slice(0, 6);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setActiveIdx(-1);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, []);

  function navigate(p: Route) {
    setOpen(false);
    setSearchOpen(false);
    go(p);
  }

  function selectChild(childId: string) {
    setSearch('');
    setSearchOpen(false);
    setActiveIdx(-1);
    setOpen(false);
    go('perfil-crianca', childId);
  }

  function submitSearch() {
    setSearchOpen(false);
    setActiveIdx(-1);
    setOpen(false);
    onGlobalSearch(trimmedQuery);
  }

  function handleSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      setSearchOpen(false);
      setActiveIdx(-1);
      return;
    }
    if (e.key === 'ArrowDown') {
      if (!trimmedQuery || !suggestions.length) return;
      e.preventDefault();
      setSearchOpen(true);
      setActiveIdx((prev) => (prev + 1) % suggestions.length);
      return;
    }
    if (e.key === 'ArrowUp') {
      if (!trimmedQuery || !suggestions.length) return;
      e.preventDefault();
      setSearchOpen(true);
      setActiveIdx((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (searchOpen && activeIdx >= 0 && suggestions[activeIdx]) {
        selectChild(suggestions[activeIdx].id);
      } else {
        submitSearch();
      }
    }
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
          <div className="top-search-wrap" ref={searchWrapRef}>
            <div className="top-search" role="search">
              <Icon name="search" />
              <input
                type="search"
                role="combobox"
                aria-label="Buscar crianças e registros"
                aria-expanded={Boolean(searchOpen && trimmedQuery)}
                aria-controls="global-search-results"
                aria-autocomplete="list"
                placeholder="Buscar crianças e registros"
                value={search}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSearchOpen(true);
                  setActiveIdx(-1);
                }}
                onKeyDown={handleSearchKeyDown}
              />
              {search && (
                <button
                  type="button"
                  className="top-search-clear"
                  aria-label="Limpar pesquisa"
                  onClick={() => {
                    setSearch('');
                    setActiveIdx(-1);
                  }}
                >
                  <Icon name="close" />
                </button>
              )}
            </div>
            {searchOpen && trimmedQuery && (
              <div
                id="global-search-results"
                className="top-search-menu"
                role="listbox"
                aria-label="Resultados da pesquisa"
              >
                {suggestions.length > 0 ? (
                  <>
                    {suggestions.map((c, index) => (
                      <button
                        type="button"
                        key={c.id}
                        role="option"
                        aria-selected={index === activeIdx}
                        className={`top-search-item ${index === activeIdx ? 'active' : ''}`}
                        onClick={() => selectChild(c.id)}
                      >
                        <Avatar name={c.name} />
                        <span className="top-search-meta">
                          <strong>{c.name}</strong>
                          <small>
                            {c.id} · {ageLabel(c)}
                            {c.guardian ? ` · Resp.: ${c.guardian}` : ''}
                          </small>
                        </span>
                        <Badge risk={riskOf(store, c.id)} />
                      </button>
                    ))}
                    <button
                      type="button"
                      className="top-search-footer"
                      onClick={submitSearch}
                    >
                      <span>
                        Ver {matches.length}{' '}
                        {matches.length === 1 ? 'resultado' : 'resultados'} na listagem
                      </span>
                      <Icon name="arrow_forward" />
                    </button>
                  </>
                ) : (
                  <div className="top-search-empty" role="status">
                    Nenhuma criança encontrada para "{trimmedQuery}".
                  </div>
                )}
              </div>
            )}
          </div>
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
