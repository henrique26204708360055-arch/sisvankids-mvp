# Arquitetura, Migração e Estado da Entrega

As dez exportações visuais definitivas do Google Stitch foram preservadas em `reference/<tela>/code.html` e `screen.png`, e o guia visual original permanece em `DESIGN.md` e `docs/DESIGN.md`. Os arquivos HTML de referência continuam apenas como consulta visual e não são executados pela aplicação.

A aplicação ativa preserva as dez interfaces em React + TypeScript + Tailwind CSS, agora integradas a um back-end completo em **Node.js 22 + Express 5** com persistência relacional em **SQLite nativo (`node:sqlite`)** e autenticação por senha com hash `scrypt` e tokens HMAC-SHA256.

| Exportação | Pasta de referência | Rota (hash) | Página / Módulo |
|---|---|---|---|
| 11 | dashboard | `/dashboard` | `src/pages/Dashboard.tsx` |
| 12 | login | `/login` | `src/pages/Login.tsx` |
| 13 | criancas | `/criancas` | `src/pages/Children.tsx` |
| 14 | nova-triagem | `/nova-triagem/:id?` | `src/pages/Triage.tsx` |
| 15 | cadastro | `/cadastro/:id?` | `src/pages/Children.tsx` |
| 16 | resultado | `/resultado/:id` | `src/pages/Triage.tsx` |
| 17 | perfil-crianca | `/perfil-crianca/:id` | `src/pages/Records.tsx` |
| 18 | historico | `/historico/:id?` | `src/pages/Records.tsx` |
| 19 | acompanhamento | `/acompanhamento/:id?` | `src/pages/Records.tsx` |
| 20 | perfil-usuario | `/perfil-usuario` | `src/pages/UserProfile.tsx` |

## Banco de dados adotado e arquitetura implementada

- **SGBD embarcado:** SQLite via módulo nativo `node:sqlite` (`DatabaseSync`), configurado em `server/db.ts` com `PRAGMA journal_mode = WAL` e `PRAGMA foreign_keys = ON`.
- **Modelo relacional (`server/db.ts`):**
  - `users`: credenciais dos profissionais (`id`, `name`, `email` único, `password_hash`, `unit`, `role`, `created_at`).
  - `children`: cadastro infantil de 0 a 6 anos (`id`, `name`, `birth`, `sex`, `guardian`, `phone`, `unit`, `school`, `city`, `notes`, `created_by`, `created_at`, `updated_at`).
  - `triages`: registros de triagem vinculados a `children(id)` com `ON DELETE CASCADE` (`id`, `child_id`, `date`, `weight > 0`, `height > 0`, `nutrition`, `social`, `notes`, `risk`, `professional`, `simulated`, `created_by`, `created_at`).
  - `followups`: acompanhamentos vinculados a `children(id)` (`ON DELETE CASCADE`) e à última triagem `triages(id)` (`ON DELETE SET NULL`).
- **Carga inicial:** na primeira inicialização com a tabela `children` vazia, uma transação grava os 6 registros infantis fictícios, 6 triagens demonstrativas e 2 acompanhamentos iniciais definidos em `src/mocks/data.ts`.
- **Autenticação e API (`server/auth.ts`, `server/routes.ts`):**
  - Primeiro acesso atômico (`POST /api/auth/bootstrap`, protegido contra recriação com `409 Conflict`).
  - Login (`POST /api/auth/login`), cadastro adicional (`POST /api/auth/register`), troca de senha (`POST /api/auth/change-password`), logout com revogação do identificador `jti` (`POST /api/auth/logout`) e consulta da sessão (`GET /api/auth/me`).
  - Endpoints protegidos por Bearer token: `GET /api/store`, `POST /api/children`, `PUT /api/children/:id`, `POST /api/triages` e `POST /api/followups`.

## Escopo entregue por requisito

- **RF01:** cadastro e edição persistidos no SQLite, com validação compartilhada de campos obrigatórios e faixa etária de 0 a 6 anos completos (`src/services/validation.ts`).
- **RF02:** autenticação real básica com `crypto.scryptSync` + salt aleatório por usuário e sessões por token assinado mantidas em memória no cliente.
- **RF03:** formulário em quatro etapas persistido em `triages` com validação cronológica (data entre nascimento e data atual) e medidas positivas.
- **RF04:** **a classificação de risco depende da validação dos critérios nutricionais e sociais**; portanto, os registros demonstrativos iniciais preservam exemplos de interface e toda nova triagem é gravada no servidor obrigatoriamente como `Pendente`.
- **RF05:** histórico geral e prontuário individual alimentados pelos registros persistidos.
- **RF06:** dashboard calculado dinamicamente sobre a base persistida.
- **RF07:** busca sem distinção de acentos e filtros por risco e faixa etária.
- **RF08:** acompanhamentos persistidos com vínculo automático à criança e à triagem mais recente.

## Limites conhecidos

- A ausência de classificação automática de risco é intencional até que os critérios nutricionais, sociais e referências clínicas da OMS sejam formalmente validados pela equipe acadêmica e por profissionais habilitados.
- Não há integrações com SUS/Gov.br/CadÚnico, envio de notificações externas, certificação WCAG/LGPD formal, microsserviços ou recursos de inteligência artificial generativa. Use exclusivamente dados fictícios.
