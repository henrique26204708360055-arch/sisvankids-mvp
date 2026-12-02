# Prompt inicial para o Google AI Studio (modo Build)

Atue como engenheiro de software full-stack sênior. Este repositório é o SISVANKids, MVP acadêmico da FAETERJ-Rio para triagem nutricional e identificação de vulnerabilidade social de crianças de 0 a 6 anos, usado por profissionais de saúde e educação.

O front-end React/TypeScript já está organizado em dez interfaces navegáveis. O código ativo é `src/`. As dez exportações originais do Stitch estão em `reference/` (HTML e PNG de cada tela, apenas referência de design, não executar os scripts originais). Leia `docs/DESIGN.md`, `docs/REQUISITOS.md`, `docs/REGRAS_DE_NEGOCIO.md` e `docs/MIGRACAO.md` antes de alterar qualquer arquivo.

Nesta etapa:
1. Identifique a estrutura atual e instale as dependências do package.json, preservando a stack.
2. Execute npm run build e npm run dev; corrija erros reais de compilação/preview.
3. Verifique as dez rotas e o fluxo login demonstrativo → dashboard → crianças → cadastrar/editar → perfil → triagem de quatro etapas → resultado → histórico → acompanhamento → perfil do usuário.
4. Compare a interface ativa com as referências do Stitch. Preserve a paleta, tipografia, navegação, disposição visual e componentes. Corrija somente discrepâncias que comprometam o layout ou a usabilidade, sem redesign completo.
5. Verifique que todos os dados são fictícios e que as alterações de cadastro, triagem e acompanhamento se refletem no estado e dashboard compartilhados. Não invente resultados clínicos: novas triagens devem ficar pendentes até a validação do instrumento.
6. Teste desktop e mobile e preserve o aviso de ambiente demonstrativo.
7. Apresente relatório de validação: compilação, rotas, testes, erros corrigidos, diferenças visuais e pendências, e proponha a arquitetura de API REST, autenticação/autorização e banco relacional para a próxima fase.

Restrições: não recrie o front-end do zero; não remova telas; não implemente o back-end, banco ou autenticação real ainda; não crie regras clínicas, escores OMS, recomendações médicas ou integrações governamentais fictícias; não envie dados externos; não configure serviços pagos, faturamento ou deploy. Não utilize dados pessoais reais. Aguarde minha aprovação antes de escolher tecnologias definitivas ou fazer mudanças estruturais.
