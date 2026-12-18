# Biblioteca Escolar: tela (LibraryFront)

React 19, Vite, TypeScript e MUI. Conversa só com `/api` no mesmo endereço; o servidor (`../LibraryBack`)
entrega o build pronto. O protótipo anterior está guardado em `_prototipo-antigo/` (fora do build).

Para os comandos abaixo, use o Node 24. O build pelo Maven (`mvn -f LibraryFront\pom.xml -DskipTests package`, na pasta `Library`) baixa
o seu próprio Node para `target/node` e não depende do Node instalado.

| Comando | O que faz |
|---|---|
| `npm ci` | Instala as dependências do `package-lock.json`. |
| `npm run dev` | Tela em http://localhost:5373, mandando `/api` para `LIBRARY_BACKEND` (padrão http://127.0.0.1:8080). |
| `npm run build` | Verifica os tipos e gera `dist/`, que o servidor copia para dentro do jar. |
| `npm run lint` | ESLint. |
| `npm test` | Testes dos componentes (Vitest, Testing Library e um servidor falso com MSW). |
| `npm run e2e` | Percorre o sistema num Edge sem janela: entra, cadastra livro e leitor, empresta, devolve, abre os relatórios, baixa o CSV, gera o PDF A4 e confere o celular (375 px). Precisa de um servidor rodando, de preferência em modo demonstração: `E2E_URL=http://127.0.0.1:8080 E2E_SHOTS=pasta-das-imagens npm run e2e`. |

## Onde fica cada coisa

- `src/pages`: uma pasta por área do menu (Empréstimo e devolução em `desk`, Acervo em `books`, Leitores em
  `students`, Relatórios em `reports`, Usuários e Atividades em `admin`).
- `src/components`: peças comuns (página, seção, tabela que vira cartões no celular, campos, mensagens).
- `src/api/requests.ts`: o único lugar que chama o servidor (sessão, CSRF e mensagens de erro em português).
