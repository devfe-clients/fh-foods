# Ampliação financeira e operacional

## Implementado
- Gestão: nove visões financeiras e exportação PDF/CSV para conferência contábil.
- Dados financeiros são consultados por período no servidor, sem limite arbitrário de 1.000 pedidos.
- Configuração de taxas percentuais/fixas e prazos de repasse, CNPJ e custos fixos; taxas históricas são registradas no pagamento.
- Frente de caixa exclusiva da direção, com sabores, tamanho, borda, bebidas como itens separados, quantidades, observações, canal e registro manual do pagamento. Preços são recalculados no servidor.
- Motoboys: cadastro, atribuição, dinheiro recebido e acerto por data de criação do pedido. Diária usa a maior diária registrada nas entregas do dia; cada entrega conserva sua taxa. Acerto fechado não aceita novas atribuições. Despesa e marcação das entregas são atômicas.
- Estoque: insumos, entradas auditadas e fichas por produto/tamanho. Consumo e pedido são atômicos; cancelamentos restauram o consumo original uma vez. Pedidos cancelados não são reabertos.
- Contador sequencial transacional compartilhado por checkout e caixa; inicializa a partir do maior número antigo.

## Configurar e verificar no Firebase/Vercel
1. Manter as credenciais Firebase Admin somente nas variáveis privadas do servidor. Este ambiente não as possui: o acesso a `/gestao` retorna 500 antes da autenticação.
2. Publicar `firestore.rules` com `firebase deploy --only firestore:rules` no projeto correto. Elas negam acesso direto aos documentos pelo navegador; o Admin SDK depende de IAM e das validações das funções. A publicação não foi executada aqui.
3. Confirmar que o runtime Vercel suporta Firebase Admin com a configuração existente; não houve novo deploy externo nesta tarefa.
4. Entrar como diretor e executar: configurar taxas, cadastrar insumo, registrar entrada, salvar ficha, criar pedido real no caixa, conferir na cozinha, cancelar e verificar estorno, criar entrega, confirmar dinheiro recebido, atribuir motoboy, concluir entrega e fechar acerto. Conferir despesa e impedir repetição.
5. Repetir consultas e tentativas de escrita como funcionário comum: financeiro, caixa, estoque e motoboys devem ser recusados pelas funções.
6. Conferir PDF/CSV com dados reais e conciliar com extratos e documentos fiscais.

## Limitações explícitas
- Pagamento é registro manual: não cobra cartão nem confirma Pix automaticamente.
- PDF é gerencial, não fiscal; não apura tributos, folha ou obrigações legais e não substitui o contador.
- Custos fixos do simulador não criam despesas automaticamente.
- Produtos sem ficha continuam vendáveis e são sinalizados no PDF; bordas adicionais ainda não têm consumo separado. Estoque real não é afetado por demonstrações.
- Custo histórico é capturado quando a ficha completa existe; custos antigos e fichas ausentes usam o custo do produto. Insumos são informados na unidade cadastrada, sem conversão automática.
- Relatório por mês/data usa os timestamps ISO armazenados; fechamento de motoboys usa a data de criação do pedido, não a data de entrega.
- Publicação das regras e verificações autenticadas dependem do ambiente Firebase do proprietário.
- Integrações iFood, 99Food e Keeta não foram incluídas neste pedido.

## Verificado localmente
- 38 testes aprovados: cálculos financeiros, estoque, regras existentes e geração de PDF.
- PDF gerado abre com três páginas e contém a despesa do cenário de teste.
- Compilação automática sem erros após as correções.
- Navegador confirmou o bloqueio ambiental (500 por credenciais ausentes); telas autenticadas e persistência real não foram verificadas.