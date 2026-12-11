# Consultar a API pelo Insomnia

A collection reúne autenticação e consultas de filiais, vendas, itens, pagamentos, produtos e estoque. Não inclui alterações administrativas nem ativação de webhooks. Os arquivos distribuídos não contêm token, chave privada ou cadastro de integração real.

## Arquivos para importar

- [Collection](exemplos/joinnetwork.postman_collection.json).
- [Ambiente de exemplo](exemplos/joinnetwork.postman_environment.json).

O formato Postman v2.1 é aceito pelo Insomnia. A documentação oficial explica a [importação](https://developer.konghq.com/insomnia/import-export/) e a [conversão dos scripts](https://developer.konghq.com/insomnia/scripts/). Os scripts desta collection guardam o token, o ETag e os cursores no ambiente selecionado, sem imprimir os valores.

## 1. Ter uma credencial válida

Você precisa do `client_id`, do identificador da chave (`kid`) e da chave privada correspondente à chave pública cadastrada. A credencial precisa estar ativa, com chave dentro da validade, filial autorizada e escopos suficientes.

Um token dura 15 minutos. Não existe token permanente nem refresh token; a renovação exige uma nova prova assinada. A prova dura até 60 segundos e só pode ser utilizada uma vez, inclusive em uma nova tentativa após falha de comunicação.

O endereço deve ser o informado para a credencial. Chamar um ambiente do Insomnia de “Homologação” não cria um servidor de testes nem muda o ambiente do cadastro. Consulte a disponibilidade de um ambiente separado antes de usar dados reais em testes.

## 2. Importar os arquivos

1. Abra o Insomnia e escolha **Import → File**.
2. Importe a collection e o ambiente de exemplo. Em versões que separam a importação, importe o ambiente também ou use **Import → From Folder** com os dois arquivos.
3. Selecione o ambiente importado. Se as variáveis não aparecerem, confira a seleção em **Base Environment** e a visualização JSON.
4. Use um ambiente local privado para os valores de autenticação. Não compartilhe nem exporte o ambiente preenchido. A chave privada permanece em arquivo local e não precisa ser colada no Insomnia.

## 3. Preencher as variáveis

| Variável | O que informar |
| --- | --- |
| `base_url` | Endereço da API, sem barra no fim; o exemplo usa `https://api-varejo.aeropostale.joinnetwork.com.br` |
| `client_id` | Identificador fornecido no cadastro da integração |
| `kid` | Identificador da chave pública cadastrada; usado ao gerar a prova |
| `scope` | Somente os escopos concedidos; o exemplo começa com `filiais:ler` |
| `filial_id` | `id` retornado pela consulta de filiais; `1001` é fictício |
| `inicio` e `fim` | Datas inclusivas em `YYYY-MM-DD`, até 31 dias civis por consulta |
| `limite` | Quantidade por página, entre 1 e 200; padrão 100 |
| `client_assertion` | Prova JWT nova, gerada no passo seguinte |
| `venda_id` | ID de uma venda; pode ficar vazio na primeira consulta |
| `produto_id` | `id` da listagem de produtos, diferente do `cod_produto` do item vendido |
| `sku` | SKU exato retornado nos itens ou nas variações |

`access_token`, `token_expira_em`, `venda_etag` e os campos terminados em `_cursor` são preenchidos pelos scripts. Se a versão do Insomnia não converter os scripts, copie esses valores das respostas para o ambiente manualmente.

Para consultar vendas e seus itens, a credencial precisa de `vendas:ler`; catálogo exige `produtos:ler` e estoque exige `estoques:ler`. Solicitar escopos não concedidos impede a emissão do token. Cliente e nome do vendedor exigem também `vendas:pessoas:ler`, além de `incluir_pessoas=true`.

## 4. Gerar a prova de autenticação

Com Node.js instalado, abra o Terminal na pasta do projeto e ajuste os três valores abaixo. São identificadores e o caminho do arquivo; não digite o conteúdo da chave no comando.

```bash
CLIENT_ID='SEU_CLIENT_ID' \
KEY_ID='SEU_KID' \
PRIVATE_KEY_FILE='/caminho/para/privada.pem' \
node docs/integracoes/exemplos/gerar-assertion.mjs | pbcopy
```

Esse comando de macOS coloca a prova na área de transferência, sem mostrá-la no Terminal. O exemplo Node usa RSA sem senha, mínimo 2048 bits, e apenas bibliotecas nativas. Há também o [exemplo Python](exemplos/gerar_assertion.py). Se o gerador apresentar erro, não envie a requisição com o conteúdo anterior da área de transferência.

Cole imediatamente a prova em `client_assertion` no ambiente local do Insomnia. Não envie chave privada ou prova pelo chat. O destino (`aud`) do gerador é o endereço público indicado acima; um ambiente com outro endereço exige o gerador ajustado para o destino correto.

## 5. Obter o token

1. Abra **01 · Autenticação → 01 · Obter token**.
2. Clique em **Send** em até 60 segundos após gerar a prova.
3. Confira HTTP 200. O script guarda `access_token` e a expiração no ambiente selecionado, e apaga `client_assertion`.
4. Se falhar, gere outra prova antes de tentar novamente. Não reutilize a anterior. Confira **Scripts → After-response** se o token não for preenchido automaticamente.

## 6. Consultar filiais, vendas e itens

1. Execute **02 · Filiais → Listar filiais**.
2. Copie o `id` da loja desejada para `filial_id` e preencha `inicio` e `fim`.
3. Execute **03 · Vendas e itens → 01 · Listar vendas por período**. Quando `venda_id` está vazio, o script seleciona a primeira venda da resposta. Para outra venda, informe seu `id` manualmente.
4. Execute **03 · Detalhar venda e guardar ETag**. Sempre repita este passo depois de trocar a venda.
5. Execute **04 · Produtos da venda**. Cada objeto de `data` é um item vendido, com código, SKU, descrição, quantidade e valores em centavos.
6. Se precisar, consulte os pagamentos da mesma revisão.

O primeiro carregamento de itens pode informar que o recurso ainda está pendente. Isso não significa lista vazia. O total dos itens e o total final do cabeçalho são campos distintos e podem ter ajustes.

## Paginação e respostas a observar

- Execute uma requisição de **Próxima página** somente quando `paginacao.tem_mais` for `true`. O script guarda `cursor_proximo` na variável da respectiva coleção. Mantenha os mesmos filtros e limite. Nunca misture cursores de vendas ou consultas diferentes.
- Para listas sem requisição de próxima página pronta, duplique a requisição e acrescente `cursor` com a variável correspondente: `produtos_cursor`, `estoques_cursor`, `variacoes_cursor` ou `pagamentos_cursor`. Preserve os demais parâmetros e, nos pagamentos, o mesmo `If-Match`.
- **401:** token expirado ou credencial recusada; gere nova prova e novo token.
- **403:** escopo ou filial não concedidos; trocar o token não amplia o acesso.
- **409:** recurso ainda não disponível, quando o código for `RESOURCE_NOT_READY`; confira o corpo da resposta.
- **412:** a venda mudou; consulte o detalhe e reinicie a coleção de itens/pagamentos na nova revisão.
- **428:** falta `If-Match`; execute o detalhe antes dos itens/pagamentos.
- **429:** respeite `Retry-After`; evite disparar a collection inteira de uma vez.

Os scripts foram verificados com respostas sintéticas, incluindo falha de autenticação e troca de revisão. A importação e execução na versão instalada do Insomnia devem ser conferidas pelo usuário. O funcionamento com uma credencial real depende das suas permissões e da posse da chave privada correspondente.
