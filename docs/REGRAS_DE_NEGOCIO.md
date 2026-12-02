# Regras de negócio

Fonte: TCC, seção 2.2.

- **RN01 — Cadastro e identificação da criança:** Cada criança deverá possuir um registro próprio no sistema, com os dados necessários para identificação e acompanhamento.
- **RN02 — Triagem integrada:** A triagem deverá considerar informações antropométricas e socioeconômicas organizadas em um único fluxo de preenchimento.
- **RN03 — Classificação e acompanhamento:** Após o preenchimento dos dados definidos para a triagem, o sistema deverá apresentar a classificação de risco prevista pelo instrumento e permitir o acompanhamento do histórico registrado.

## Regras implementadas e decisões do MVP acadêmico

- **Faixa etária atendida (RN01):** Cadastro e triagem validados para crianças de **0 a 6 anos completos** (0 a 83 meses na data de referência, antes do sétimo aniversário), validados tanto no cliente quanto no servidor (`src/services/validation.ts`).
- **Classificação de risco pendente de validação (RN03):** **A classificação de risco depende da validação dos critérios nutricionais e sociais** (incluindo parâmetros clínicos e antropométricos) por profissionais habilitados e orientadores do projeto. Por esse motivo, os 6 registros iniciais mantêm classificações ilustrativas e o back-end força o status **`Pendente`** em todas as novas triagens criadas via `POST /api/triages`, sem cálculo automático de escore Z da OMS.
- **Integridade de triagens e acompanhamentos (RN02 / RN03):** A data da triagem deve ser válida, não futura e igual ou posterior à data de nascimento da criança, com peso e altura estritamente positivos. Cada acompanhamento vincula-se obrigatoriamente a uma criança existente e, automaticamente, à sua triagem mais recente quando disponível, exigindo próxima avaliação igual ou posterior à data do registro.
- **Persistência e controle de acesso:** Os registros são persistidos em banco SQLite local (`node:sqlite`) com chaves estrangeiras ativadas (`PRAGMA foreign_keys = ON`), acessíveis apenas mediante autenticação de conta profissional. Utilize exclusivamente dados fictícios.
