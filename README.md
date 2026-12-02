# SISVANKids — MVP Acadêmico (FAETERJ-Rio)

## 1. Apresentação do SISVANKids

O **SISVANKids** é um MVP acadêmico desenvolvido como projeto de extensão da **FAETERJ-Rio**, voltado ao apoio da vigilância nutricional e à identificação de vulnerabilidade social de crianças de **0 a 6 anos** (0 a 83 meses). A aplicação reúne em um fluxo unificado o cadastro infantil, o registro de triagens antropométricas e socioeconômicas, a consulta ao histórico e o registro de acompanhamentos assistenciais, preservando as 10 interfaces visuais concebidas no projeto original.

> **Aviso importante:** utilize exclusivamente **dados fictícios**. Este sistema é um protótipo acadêmico sem certificação clínica ou integração com sistemas governamentais.

---

## 2. Objetivos do projeto

- Apoiar profissionais de saúde e educação no registro estruturado de informações antropométricas, nutricionais e sociais na primeira infância (0 a 6 anos).
- Centralizar o histórico individual de triagens e acompanhamentos vinculados a cada criança cadastrada.
- Fornecer um painel consolidado com indicadores gerados a partir dos registros persistidos em banco de dados.
- Entregar uma base funcional, segura em nível de MVP e documentada para continuidade acadêmica na FAETERJ-Rio.

---

## 3. Funcionalidades implementadas

- **RF01 — Cadastro e edição de crianças (`#/criancas`, `#/cadastro`):** criação e atualização de cadastros com validação da faixa etária de 0 a 6 anos completos no cliente e no servidor.
- **RF02 — Autenticação básica e segura (`#/login`, `#/perfil-usuario`):** configuração guiada da primeira conta profissional (*Primeiro Acesso*), login por e-mail e senha, cadastro adicional de profissionais, troca de senha autenticada e encerramento de sessão com revogação de token.
- **RF03 — Registro de triagens nutricionais e sociais (`#/nova-triagem`):** formulário guiado em 4 etapas (identificação, antropometria direta, informações nutricionais/sociais e revisão).
- **RF04 — Classificação de risco (`#/resultado/:id`):** exibe a classificação vinculada ao registro; **novas triagens permanecem com classificação `Pendente`**, pois **a classificação de risco depende da validação dos critérios nutricionais e sociais** por profissionais habilitados e orientadores do projeto.
- **RF05 — Consulta ao histórico (`#/historico`, `#/perfil-crianca/:id`):** histórico geral filtrável (criança, classificação e mês) e prontuário individual com evolução registrada e linha do tempo.
- **RF06 — Dashboard consolidado (`#/dashboard`):** totalizadores, estratificação de risco, evolução mensal de triagens, distribuição por faixa etária e casos prioritários alimentados pelos registros persistidos.
- **RF07 — Pesquisa e filtros de crianças (`#/criancas`):** busca sem distinção de acentuação por nome, responsável ou identificador, além de filtros por classificação de risco e faixa etária.
- **RF08 — Registro de acompanhamentos (`#/acompanhamento`):** registro de intervenções, observações, status e data da próxima avaliação vinculados à criança e automaticamente à sua triagem mais recente.

---

## 4. Tecnologias efetivamente utilizadas

- **Front-end:** React 18, TypeScript 5.6, Vite 6, Tailwind CSS 3 e CSS customizado (`src/styles.css`).
- **Back-end:** Node.js 22+ e Express 5 (`server.ts`, `server/routes.ts`).
- **Banco de dados:** SQLite nativo do Node.js (`node:sqlite` / `DatabaseSync`) com modo WAL e integridade referencial ativada (`PRAGMA foreign_keys = ON`) em `server/db.ts`.
- **Segurança e autenticação:** módulo nativo `node:crypto` (`scryptSync` com salt aleatório de 16 bytes + `timingSafeEqual` para senhas; HMAC-SHA256 para tokens Bearer com expiração e revogação em memória no logout) em `server/auth.ts`.
- **Testes automatizados:** runner nativo `node:test` executado via `tsx --test` (`src/services/validation.test.ts` e `server/api.test.ts`).

---

## 5. Arquitetura do sistema

A aplicação segue uma arquitetura monolítica simples e modular (princípios KISS e YAGNI), executada em um único servidor HTTP na porta `3000`:

1. **Camada de apresentação (`src/`):** SPA em React com roteamento por hash (`#/rota`), cliente HTTP tipado (`src/services/api.ts`) que mantém o token de sessão exclusivamente em memória React (sem persistir segredos em `localStorage`/`sessionStorage`) e regras compartilhadas de validação (`src/services/validation.ts`).
2. **Camada de API (`server/routes.ts` e `server/auth.ts`):** servidor Express 5 responsável por autenticação, controle de acesso (`requireAuth`), validação server-side de payloads, aplicação da regra de status `Pendente` em novas triagens e resposta JSON padronizada.
3. **Camada de persistência (`server/db.ts`):** banco relacional SQLite com quatro tabelas integradas (`users`, `children`, `triages` e `followups`), chaves estrangeiras obrigatórias e semeadura inicial automática de 6 crianças fictícias, 6 triagens demonstrativas e 2 acompanhamentos quando o banco está vazio.
4. **Servidor unificado (`server.ts`):** em desenvolvimento (`npm run dev`), acopla `vite.middlewares` ao Express; em produção (`npm run build && npm start`), serve o bundle estático de `dist/` com fallback SPA e a API em `/api/*`.

---

## 6. Instruções de instalação e execução

### Pré-requisitos

- **Node.js 22.x+** (obrigatório pelo módulo nativo `node:sqlite` e suporte a execução de TypeScript no servidor)
- **npm 10+**

### Passo a passo

```bash
# 1. Instalar dependências
npm install

# 2. Executar em modo desenvolvimento (Express + Vite na porta 3000)
npm run dev
```

Acesse `http://localhost:3000`.

### Testes, verificação de tipos e execução em produção

```bash
# Executar testes unitários e de integração da API/SQLite
npm test

# Verificar tipagem TypeScript
npm run lint

# Gerar build de produção (tsc --noEmit + vite build)
npm run build

# Executar em produção na porta 3000
npm start
```

---

## 7. Configuração das variáveis de ambiente

Copie o arquivo `.env.example` para `.env` quando desejar personalizar as configurações locais (o arquivo `.env` é ignorado pelo Git):

```bash
cp .env.example .env
```

Variáveis documentadas em `.env.example`:
- `PORT=3000` — porta HTTP utilizada pelo servidor Express.
- `DB_PATH=./data/sisvankids.db` — caminho do arquivo SQLite local onde os dados são persistidos.
- `SESSION_SECRET=` — segredo HMAC (mínimo recomendado de 16 caracteres) para assinatura de tokens de sessão em execução contínua. Caso fique vazio em desenvolvimento, o servidor gera automaticamente uma chave segura aleatória em memória a cada inicialização.

---

## 8. Instruções de primeiro acesso

1. Inicie a aplicação (`npm run dev` ou `npm start`) e abra `http://localhost:3000`.
2. Como o banco inicial não possui usuários cadastrados, a tela de login exibirá automaticamente o fluxo **Primeiro Acesso · Criar Conta**.
3. Preencha o nome do profissional, um e-mail institucional fictício, selecione a unidade e defina uma senha com **pelo menos 8 caracteres**.
4. Ao enviar, o servidor cria a primeira conta com hash seguro (`scrypt`), inicializa a sessão e redireciona para o **Dashboard** já populado com os 6 registros infantis fictícios de demonstração.
5. Em acessos posteriores, a tela exibirá o login padrão (**Acesso ao Sistema**), com opção para cadastrar novas contas profissionais quando necessário.

---

## 9. Limitações conhecidas do MVP

- **Classificação de risco pendente de validação:** **a classificação de risco depende da validação dos critérios nutricionais e sociais** por profissionais de saúde e orientadores acadêmicos; por isso, os 6 casos iniciais trazem classificações meramente ilustrativas e todas as novas triagens registradas são gravadas com status **`Pendente`**.
- **Sem critérios clínicos automatizados:** não há cálculo de escores Z/curvas da OMS, diagnósticos médicos, prescrições ou encaminhamentos automáticos.
- **Autenticação e sessão de MVP:** o token Bearer é mantido em memória no navegador (ao recarregar a página, solicita novo login) e a lista de tokens revogados no logout fica em memória do processo do servidor.
- **Armazenamento local:** o banco SQLite armazena os dados em arquivo local único (`DB_PATH`), adequado ao escopo acadêmico, sem replicação distribuída ou backups automatizados em nuvem.
- **Fora de escopo:** não contempla microsserviços, integrações com SUS/Gov.br/CadÚnico, certificações digitais, gestão complexa multi-institucional, auditoria avançada ou inteligência artificial generativa.

Para detalhes técnicos adicionais, consulte os documentos em `docs/` (`REQUISITOS.md`, `REGRAS_DE_NEGOCIO.md`, `MIGRACAO.md`, `TESTES.md` e `DESIGN.md`).
