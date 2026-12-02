# Validação e Testes do MVP

## Suíte automatizada disponível (`npm test`)

Os testes automatizados utilizam o runner nativo `node:test` via `tsx --test` e cobrem lógica de domínio, validação e integração HTTP/SQLite:

1. **`src/services/validation.test.ts` (5 suítes de teste):**
   - Validação de formato ISO de datas, cálculo exato de idade em meses e limites de 0 a 6 anos completos (`0–83` meses).
   - Seleção da última triagem, resolução de risco (`riskOf`) e normalização de busca sem acentos (`normalize`).
   - Regras de `validateChildPayload` (campos obrigatórios, bloqueio de datas futuras e de crianças com 7+ anos).
   - Regras de `validateTriagePayload` (peso/altura positivos, data não futura e não anterior ao nascimento).
   - Regras de `validateFollowupPayload` (próxima avaliação >= data do registro) e `validateRegistrationInput` (e-mail válido e senha >= 8 caracteres).

2. **`server/api.test.ts` (2 cenários completos de integração):**
   - Fluxo completo de autenticação: status inicial sem usuários, bloqueio `401` em `/api/store` sem token, criação atômica da primeira conta (`/api/auth/bootstrap`), bloqueio `409` em bootstrap repetido, login com senha incorreta/correta, alteração de senha (`/api/auth/change-password`), revogação imediata do token no logout (`/api/auth/logout`) e novo login com a senha atualizada.
   - Persistência real em arquivo SQLite temporário e reabertura do banco: verificação da carga inicial de 6 crianças/6 triagens, criação e edição de criança, rejeição `404` para triagem em criança inexistente, imposição server-side de `risk: 'Pendente'` (mesmo quando enviado outro valor na requisição — aguardando validação dos critérios nutricionais e sociais), vínculo automático de acompanhamento à última triagem e confirmação dos dados após reiniciar a instância do servidor/banco.

## Comandos de verificação

- `npm test`: executa todos os testes unitários e de integração (`src/services/*.test.ts` e `server/*.test.ts`).
- `npm run lint`: valida toda a tipagem TypeScript (`tsc --noEmit`) cobrindo `src/`, `server/` e `server.ts`.
- `npm run build`: executa `tsc --noEmit` e gera o bundle de produção do Vite em `dist/`.
- `npm start`: inicia o servidor Express em produção (`node server.ts`), servindo `/api/*` e `dist/`.

## Validação manual e em navegador real

Os fluxos principais (primeiro acesso, login/logout, listagem com busca e filtros, cadastro e edição infantil, triagem em 4 etapas com resultado `Pendente`, acompanhamento contínuo, histórico, perfil do profissional, dashboard persistente e responsividade em desktop e smartphone) foram validados manualmente e em navegador automatizado (Playwright), sem erros de console.
