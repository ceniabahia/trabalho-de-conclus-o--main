# Relatorio de padronizacao e auditoria

## Alteracoes aplicadas
- Imports relativos do frontend corrigidos para respeitar a grafia real dos arquivos (Linux e Windows).
- Arquivos de servicos do frontend padronizados em camelCase: `departamentoService.ts`, `vendasService.ts`, `clienteService.ts`, `produtoService.ts`, `authService.ts`, `dashboardService.ts`.
- Arquivos C# movidos da pasta duplicada `MinhaApi/Service` para `MinhaApi/Services`, mantendo os namespaces existentes.
- Removido o arquivo vazio e obsoleto `Frontend/frontend/src/service/ProdutoService`.
- Verificacao estatica dos imports relativos: nenhum caminho relativo quebrado foi encontrado apos as alteracoes.

## Pontos que ainda exigem validacao/decisao
1. O build do frontend nao foi concluido nesta sessao: `npm ci` excedeu o tempo limite durante a instalacao das dependencias. Execute `npm ci` e `npm run build` no seu computador.
2. Nao foi possivel compilar o backend nesta sessao porque o SDK `dotnet` nao esta disponivel no ambiente de auditoria. Execute `dotnet restore` e `dotnet build` em `MinhaApi`.
3. O SQL inicial nao cria a tabela de usuarios e nao declara a coluna `foto` consultada pelo repository de produtos. A estrutura do banco precisa ser alinhada com os repositories antes da execucao completa.
4. `Program.cs` imprime um hash BCrypt de uma senha fixa ao iniciar. Isso e codigo temporario e deve ser removido da inicializacao normal.
5. A secao `VITE_API_URL` no `.env.example` esta vazia; configurar a URL base da API incluindo `/api`, conforme a porta real do backend.
6. `EmailService` contem um overload com `NotImplementedException`; mantido sem alteracao por ser funcionalidade fora do escopo solicitado.
7. `appsettings.json` deve ser revisado para que credenciais e chave JWT nao sejam usadas como segredos de producao.

## Comandos de validacao no Linux Mint ou Windows
Frontend (na pasta `Frontend/frontend`):
```bash
npm ci
npm run build
npm run lint
```
Backend (na pasta `MinhaApi`):
```bash
dotnet restore
dotnet build
```

A padronizacao de nomes e caminhos foi aplicada; os builds ainda precisam ser executados no ambiente de desenvolvimento com dependencias disponiveis.
