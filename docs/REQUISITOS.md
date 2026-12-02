# Requisitos do TCC SISVANKids

Fonte: TCC_SISVANKids_Henrique_Arthur_Igor_COMPLETO_V2.docx, seção 2.3.

## Requisitos Funcionais

- **RF01 — Cadastrar criança:** O sistema deve permitir o cadastro e a atualização dos dados básicos da criança.
  - *Status no MVP:* **Implementado.** Cadastro e edição persistidos em SQLite (`POST /api/children`, `PUT /api/children/:id`) com validação de 0 a 6 anos.
- **RF02 — Autenticar usuário:** O sistema deve permitir a autenticação de profissionais autorizados.
  - *Status no MVP:* **Implementado.** Primeiro acesso atômico (`POST /api/auth/bootstrap`), login, cadastro de conta, alteração de senha e logout com revogação de token; senhas protegidas com `scrypt` + salt aleatório.
- **RF03 — Registrar triagem:** O sistema deve permitir registrar os dados necessários à triagem nutricional e social.
  - *Status no MVP:* **Implementado.** Fluxo em 4 etapas persistido em SQLite (`POST /api/triages`) com validação antropométrica e cronológica.
- **RF04 — Classificar risco:** O sistema deve processar os indicadores definidos para apresentar a classificação de risco da triagem.
  - *Status no MVP:* **Parcial / Pendente de validação técnica.** A interface exibe a classificação vinculada ao registro, porém **a classificação de risco depende da validação dos critérios nutricionais e sociais** por equipe técnica e orientadores; novas triagens são gravadas obrigatoriamente como `Pendente`, preservando apenas exemplos ilustrativos nos registros iniciais.
- **RF05 — Consultar histórico:** O sistema deve permitir visualizar registros anteriores de triagem e acompanhamento da criança.
  - *Status no MVP:* **Implementado.** Histórico geral filtrável e prontuário individual com abas e evolução de peso.
- **RF06 — Visualizar dashboard:** O sistema deve apresentar informações consolidadas para apoiar o acompanhamento dos casos.
  - *Status no MVP:* **Implementado.** Painel alimentado dinamicamente pela base persistida no servidor.
- **RF07 — Pesquisar crianças:** O sistema deve permitir localizar registros de crianças cadastradas por critérios disponíveis na aplicação.
  - *Status no MVP:* **Implementado.** Busca sem distinção de acentos e filtros por classificação de risco e faixa etária.
- **RF08 — Registrar acompanhamento:** O sistema deve permitir inserir informações de acompanhamento relacionadas às triagens realizadas.
  - *Status no MVP:* **Implementado.** Persistência em SQLite (`POST /api/followups`) com vínculo automático à criança e à triagem mais recente.

## Requisitos Não Funcionais

- **RNF01 — Acessibilidade de uso:** Layout responsivo para desktop, tablet e smartphone, formulários rotulados, navegação por teclado e menu móvel acessível.
- **RNF02 — Usabilidade:** Fluxo guiado em etapas, mensagens de validação claras e linguagem em português brasileiro compatível com uso em campo.
- **RNF03 — Desempenho:** Operações locais com SQLite em modo WAL e build otimizado via Vite, mantendo respostas imediatas no MVP.
- **RNF04 — Compatibilidade:** Front-end SPA em React 18 compatível com navegadores modernos e back-end executado em Node.js 22+.
- **RNF05 — Segurança:** Todas as rotas de dados exigem token Bearer HMAC-SHA256 válido; senhas armazenadas com `scrypt` + salt; segredo de sessão configurável via `SESSION_SECRET`; token mantido exclusivamente em memória no cliente.
- **RNF06 — Integridade dos dados:** Esquema relacional em SQLite com `PRAGMA foreign_keys = ON`, restrições `CHECK` no banco e validação server-side obrigatória garantindo a associação entre crianças, triagens e acompanhamentos.
