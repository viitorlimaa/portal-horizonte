# Portal Horizonte

Portal editorial desenvolvido com Next.js.

## Requisitos

- Node.js 24.x
- pnpm 12.4.1

O `package.json` fixa a versão do pnpm usada pelo projeto.

## Instalação e execução local

```sh
npm install --global pnpm@12.4.1
pnpm install
pnpm dev
```

Abra <http://localhost:3000>. Em desenvolvimento, se `NEWS_API_URL` não
estiver configurada, o portal usa dados de demonstração e pode ser iniciado
sem backend.

Para conectar uma API, crie `.env.local` com base em `.env.example` e substitua
os domínios ilustrativos pelos valores fornecidos para o ambiente. Não use os
domínios de exemplo como endpoints reais.

## Variáveis de ambiente

| Variável              | Obrigatória? | Uso                                                                                                          |
| --------------------- | ------------ | ------------------------------------------------------------------------------------------------------------ |
| `NEWS_API_URL`        | Em produção  | URL base da API de conteúdo. O portal acrescenta `/api/v1` e consulta notícias, vídeos, podcasts e galerias. |
| `NEWS_IMAGE_BASE_URL` | Não          | URL base HTTPS opcional para resolver caminhos relativos de imagens retornados pela API.                     |

O arquivo `.env.example` contém domínios reservados para documentação, não
credenciais nem endereços de produção.

Os dados de demonstração são usados quando `NEWS_API_URL` está ausente em
desenvolvimento. Em produção, a ausência dessa variável causa erro; o build
também precisa dela quando pré-renderiza páginas que consultam a API. Se a URL
estiver configurada, mas a API estiver indisponível ou retornar dados inválidos,
o portal não troca silenciosamente para os dados de demonstração.

## Fluxo entre o portal e a API

As consultas em `lib/api/queries.ts` solicitam listas nos caminhos
`/api/v1/{recurso}/{página}/{quantidade}` e detalhes em
`/api/v1/{recurso}/{id}`. Os recursos são `news`, `videos`, `podcasts` e
`galleries`. As respostas são validadas pelo contrato em
`lib/api/validation.ts` e depois normalizadas para uso nas páginas.

Na CI, o build usa uma fixture local com conteúdo sintético; ela não é usada em
produção e não requer acesso ao backend real.

## Comandos

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm format:check
pnpm build
pnpm start
```

`pnpm start` inicia a versão de produção após `pnpm build`. Para formatar os
arquivos, use `pnpm format`.
