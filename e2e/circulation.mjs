// End-to-end run of the client's six requests against a running server (demo profile recommended).
//   E2E_URL=http://127.0.0.1:8090 E2E_SHOTS=<folder> node e2e/circulation.mjs
// Uses the Edge installed on the machine, headless, with a throwaway profile. Synthetic data only.
import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const BASE = process.env.E2E_URL ?? 'http://127.0.0.1:8090'
const SHOTS = process.env.E2E_SHOTS ?? 'e2e-screens'
const PASSWORD = process.env.E2E_PASSWORD ?? 'demo1234'
const tag = Date.now().toString(36).slice(-4).toUpperCase()
const CODE1 = `T${tag}1`
const CODE2 = `T${tag}2`
const BOOK = `Livro de Teste ${tag}`
const READER = `Leitora Teste ${tag}`
mkdirSync(SHOTS, { recursive: true })

const problems = []
let step = 0
const check = (ok, what) => {
  if (!ok) throw new Error(`Falhou: ${what}`)
  console.log(`ok ${++step} - ${what}`)
}

/** Polls until the condition gives something truthy (the lists keep the old rows while they refresh). */
async function until(condition, timeout = 10000) {
  const end = Date.now() + timeout
  for (;;) {
    const result = await condition()
    if (result || Date.now() > end) return result
    await new Promise(resolve => setTimeout(resolve, 200))
  }
}

async function shot(page, name) {
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(350) // transitions
  await page.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: true })
}

async function open(browser, width, height) {
  const context = await browser.newContext({ viewport: { width, height }, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', acceptDownloads: true })
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  page.on('pageerror', error => problems.push(`pageerror: ${error.message}`))
  page.on('console', message => {
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) problems.push(`console: ${message.text()}`)
  })
  return page
}

async function login(page, username, shotName) {
  await page.goto(BASE)
  await page.getByLabel('Login').fill(username)
  await page.getByLabel('Senha').fill(PASSWORD)
  if (shotName) await shot(page, shotName)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await page.getByRole('heading', { level: 1, name: /^Olá/ }).waitFor()
}

const snackbar = (page, text) => page.getByRole('alert').filter({ hasText: text }).first().waitFor()
const menu = (page, label) => page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: label, exact: true }).click()

async function newBook(page, title, code) {
  await menu(page, 'Acervo')
  await page.getByRole('link', { name: 'Novo livro' }).click()
  await page.locator('input[name="title"]').waitFor()
  await page.locator('input[name="title"]').fill(title)
  await page.locator('input[name="code"]').fill(code)
}

async function lend(page, code, reader) {
  const codeField = page.getByLabel('Código do livro')
  await codeField.fill(code)
  await codeField.press('Enter')
  const picker = page.getByRole('combobox', { name: 'Leitor' })
  if ((await picker.inputValue()) !== reader) {
    await picker.fill(reader.slice(0, 14))
    await page.getByRole('option', { name: new RegExp(reader) }).click()
  }
  const confirm = page.getByRole('button', { name: /^Emprestar até/ })
  await confirm.and(page.locator(':enabled')).waitFor()
}

const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  // ---------------------------------------------------------------- desktop, librarian
  const page = await open(browser, 1440, 900)
  await login(page, 'biblioteca', '01-login')
  check(true, 'login como bibliotecário')
  await shot(page, '02-inicio')
  const mainMenu = await page.getByRole('navigation', { name: 'Principal' }).getByRole('link').allInnerTexts()
  check(mainMenu.slice(0, 5).join('|') === 'Início|Empréstimo e devolução|Acervo|Leitores|Relatórios', `menu principal: ${mainMenu.slice(0, 5).join(', ')}`)
  check(!mainMenu.includes('Usuários'), 'bibliotecário não vê Usuários')

  // Client 2: Acervo with nome, autor, código, gênero, localização
  await menu(page, 'Acervo')
  await page.getByRole('table', { name: 'Acervo' }).waitFor()
  const headers = await page.getByRole('columnheader').allInnerTexts()
  check(['Nome', 'Autor', 'Código', 'Gênero', 'Localização', 'Disponibilidade'].every(h => headers.some(x => x.trim() === h)), 'Acervo mostra Nome, Autor, Código, Gênero, Localização e Disponibilidade')
  await shot(page, '03-acervo')

  await newBook(page, BOOK, CODE1)
  const author = page.getByRole('combobox', { name: 'Autor' })
  await author.fill('Autora Exemplo')
  await author.press('Enter')
  const genre = page.getByRole('combobox', { name: 'Gênero' })
  await genre.fill('Aventura')
  await genre.press('Enter')
  await page.locator('input[name="shelf"]').fill('Estante Z, prateleira 1')
  await shot(page, '04-livro-novo')
  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await page.getByRole('heading', { level: 1, name: BOOK }).waitFor()
  check(await page.getByText('Estante Z, prateleira 1').first().isVisible(), 'livro cadastrado em um passo, com código e localização')
  await shot(page, '05-livro-detalhe')

  await newBook(page, 'Dom Casmurro', CODE2)
  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  const twins = page.getByRole('dialog', { name: 'Este livro já está no acervo' })
  await twins.waitFor()
  await shot(page, '06-livro-repetido')
  await twins.getByRole('button', { name: 'É mais um exemplar deste' }).first().click()
  await page.getByRole('heading', { level: 1, name: 'Dom Casmurro' }).waitFor()
  check(await page.getByRole('cell', { name: CODE2, exact: true }).isVisible(), 'mesmo nome vira mais um exemplar do livro existente')

  // Client 1: readers with nome, endereço, telefone, turma
  await menu(page, 'Leitores')
  await page.getByRole('table', { name: 'Leitores' }).waitFor()
  await shot(page, '07-leitores')
  await page.getByRole('link', { name: 'Novo leitor' }).click()
  await page.locator('input[name="fullName"]').waitFor()
  const fields = await page.locator('form input:visible').evaluateAll(inputs => inputs.map(input => input.labels?.[0]?.textContent?.replace(/\s*\*$/, '').trim()))
  check(fields.join('|') === 'Nome|Endereço|Telefone|Turma', `formulário de leitor mostra ${fields.join(', ')}`)
  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  check(await page.getByText('Informe o nome').isVisible(), 'só o nome é obrigatório e a mensagem aparece no campo')
  await page.locator('input[name="fullName"]').fill(READER)
  await page.locator('input[name="address"]').fill('Rua das Flores, 100')
  await page.locator('input[name="contact"]').fill('(11) 98888-7777')
  await page.locator('input[name="classGroup"]').fill('5º A')
  await shot(page, '08-leitor-novo')
  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await page.getByRole('heading', { level: 1, name: READER }).waitFor()
  const readerUrl = page.url()
  await page.getByRole('link', { name: 'Editar' }).click()
  await page.locator('input[name="address"]').fill('Rua das Flores, 200')
  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await page.getByText('Rua das Flores, 200').waitFor()
  check(true, 'leitor cadastrado e editado (endereço, telefone, turma)')
  await shot(page, '09-leitor-detalhe')

  // Client 3: lend and return
  await menu(page, 'Empréstimo e devolução')
  await lend(page, CODE1, READER)
  await shot(page, '10-emprestimo')
  await page.keyboard.press('Enter') // the confirm button has the focus
  await snackbar(page, `emprestado para ${READER}`)
  // Regra 1.0.1: cada leitor pode ficar com 1 livro por vez
  const codeField = page.getByLabel('Código do livro')
  await codeField.fill(CODE2)
  await codeField.press('Enter')
  await page.getByText(/já está com 1 livro/).first().waitFor()
  check(await page.getByRole('button', { name: /^Emprestar até/ }).isDisabled().catch(() => true), 'segundo livro para o mesmo leitor é recusado, com mensagem clara')
  await shot(page, '11-emprestados')

  await page.goto(readerUrl)
  await page.getByRole('button', { name: 'Excluir' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir' }).click()
  await snackbar(page, 'Registre a devolução antes de excluir')
  check(true, 'excluir leitor com livro emprestado é recusado com mensagem clara')
  await shot(page, '12-excluir-recusado')

  // Client 4 and 5 while the books are out
  await menu(page, 'Relatórios')
  await shot(page, '13-relatorios')
  await page.getByRole('link', { name: /Livros emprestados/ }).click()
  await page.getByRole('table', { name: 'Livros emprestados' }).waitFor()
  check(await page.getByRole('cell', { name: CODE1, exact: true }).isVisible(), 'relatório de emprestados mostra o livro recém-emprestado')
  await shot(page, '14-rel-emprestados')
  await page.getByLabel('Turma').click()
  await page.getByRole('option', { name: '5º A' }).click()
  const classes = () => page.getByRole('table', { name: 'Livros emprestados' }).locator('tbody tr td:nth-child(4)').allInnerTexts()
  const filtered = await until(async () => {
    const shown = await classes()
    return shown.length >= 1 && shown.every(name => name === '5º A') && shown
  })
  check(!!filtered, `filtro por turma: ${(filtered || await classes()).length} linhas, todas da 5º A`)

  await page.goto(`${BASE}/relatorios/atrasos`)
  await page.getByRole('table', { name: 'Atrasos na devolução' }).waitFor()
  const late = await page.locator('tbody tr td:last-child').allInnerTexts()
  check(late.length > 0 && late.every((days, i) => i === 0 || Number(late[i - 1]) >= Number(days)), `atrasos do maior para o menor (${late.slice(0, 5).join(', ')}...)`)
  await shot(page, '15-rel-atrasos')
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Baixar CSV' }).click()])
  const csvPath = join(SHOTS, 'atrasos.csv')
  await download.saveAs(csvPath)
  const csv = readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)
  check(csv.length - 1 >= late.length && /Dias de atraso/i.test(csv[0]), `CSV de atrasos: ${csv.filter(Boolean).length - 1} linhas; cabeçalho ${csv[0].slice(0, 80)}`)
  await page.pdf({ path: join(SHOTS, '16-rel-atrasos-A4.pdf'), format: 'A4', printBackground: true })
  check(true, 'PDF A4 do relatório de atrasos gerado pela impressão')

  // Return (client 3) and the reading record (client 6)
  await menu(page, 'Empréstimo e devolução')
  await page.getByRole('tab', { name: 'Devolver' }).click()
  for (const code of [CODE1, null, CODE2]) {
    if (!code) { // liberado o primeiro livro, o segundo empréstimo passa
      await page.getByRole('tab', { name: 'Emprestar' }).click()
      await lend(page, CODE2, READER)
      await page.getByRole('button', { name: /^Emprestar até/ }).click()
      await snackbar(page, 'Dom Casmurro')
      await page.getByRole('tab', { name: 'Devolver' }).click()
      continue
    }
    const field = page.getByLabel('Código do livro')
    await field.fill(code)
    await field.press('Enter')
    await page.getByText(`Devolvido por ${READER}`).first().waitFor()
  }
  check(true, 'devolução em um passo pelo código')
  await shot(page, '17-devolucao')

  await page.goto(readerUrl)
  await page.getByRole('heading', { name: 'Livros lidos (2)' }).waitFor()
  check(await page.getByRole('table', { name: 'Livros lidos' }).getByText(BOOK).isVisible(), 'página do leitor registra os livros lidos com datas')
  await shot(page, '18-leitor-livros-lidos')

  await page.goto(`${BASE}/relatorios/livros-lidos?turma=${encodeURIComponent('5º A')}`)
  const readersTable = page.getByRole('table', { name: 'Livros lidos' })
  await readersTable.waitFor()
  const mine = readersTable.getByRole('row').filter({ hasText: READER })
  check((await mine.innerText()).includes('2'), 'relatório de livros lidos conta 2 para a leitora, filtrado por turma')
  await shot(page, '19-rel-livros-lidos')

  // Client 1: delete keeps the history
  await menu(page, 'Leitores')
  await page.getByLabel('Nome, turma ou matrícula').fill(READER)
  await page.getByRole('button', { name: `Excluir ${READER}` }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir' }).click()
  await snackbar(page, `Cadastro de ${READER} excluído`)
  await page.goto(`${BASE}/relatorios/livros-lidos?mostrar=livros&turma=${encodeURIComponent('5º A')}`)
  await page.getByRole('table', { name: 'Livros lidos' }).getByText(BOOK).waitFor()
  check(true, 'leitor excluído; os livros que leu continuam no relatório')
  await shot(page, '20-rel-livros-lidos-por-livro')

  // ---------------------------------------------------------------- admin
  await page.getByRole('button', { name: /^Conta de/ }).click()
  await page.getByRole('menuitem', { name: 'Sair' }).click()
  await login(page, 'admin')
  await menu(page, 'Usuários')
  await page.getByRole('table', { name: 'Usuários' }).waitFor()
  await shot(page, '21-usuarios')
  await menu(page, 'Atividades')
  await page.getByRole('table', { name: 'Atividades' }).waitFor()
  await shot(page, '22-atividades')
  await page.getByLabel('Procurar no texto').fill('Rua das Flores')
  await page.getByText('Nenhuma atividade encontrada').waitFor()
  check(true, 'o endereço do leitor não aparece no registro de atividades')

  // ---------------------------------------------------------------- phone, 375 px
  const phone = await open(browser, 375, 812)
  await login(phone, 'biblioteca')
  await shot(phone, '23-celular-inicio')
  await phone.getByRole('button', { name: 'Abrir menu' }).click()
  await shot(phone, '24-celular-menu')
  await menu(phone, 'Empréstimo e devolução')
  await shot(phone, '25-celular-emprestimo')
  await phone.goto(`${BASE}/acervo`)
  await phone.getByRole('list', { name: 'Acervo' }).waitFor()
  await shot(phone, '26-celular-acervo')
  await phone.goto(`${BASE}/leitores/novo`)
  await shot(phone, '27-celular-leitor-novo')
  await phone.goto(`${BASE}/relatorios/atrasos`)
  await phone.getByRole('list', { name: 'Atrasos na devolução' }).waitFor()
  await shot(phone, '28-celular-rel-atrasos')
  const overflow = await phone.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  check(overflow <= 0, `nada passa da largura de 375 px (${overflow})`)
} finally {
  await browser.close()
}
check(problems.length === 0, `sem erros no console do navegador${problems.length ? `: ${problems.join(' | ')}` : ''}`)
console.log(`\n${step} verificações ok`)
