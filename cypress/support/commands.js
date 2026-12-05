// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

Cypress.Commands.add('stepNotImplemented', () => { 
  console.log('O step não foi implementado!');
  cy.log('O step não foi implementado!');
});

Cypress.on('uncaught:exception', (err, runnable) => {
  return false;
});

Cypress.Commands.add('acessar_dominio_externo', (site, sent_args = {}) => {
  return cy.origin(site, { args: sent_args }, ({ sent_args }) => {
    cy.visit('/');
  });
});

Cypress.Commands.add('setBugbankUserLocalStorage', () => {
  cy.log('armazenando usuário e contas no localStorage')

  cy.window().then((win) => {
    const users = Cypress.env('users')
    const bugbankContas = Cypress.env('bugbank_contas')
    
    const email = users.bugbank.email
    const password = users.bugbank.password
    const conta_origem = bugbankContas.conta_origem.conta
    const digito_origem = bugbankContas.conta_origem.digito
    const saldo_origem = bugbankContas.conta_origem.saldo

    const email_destino = users.bugbank.email_destino
    const senha_destino = users.bugbank.password_destino
    const conta_destino = bugbankContas.conta_destino.conta
    const digito_destino = bugbankContas.conta_destino.digito
    const saldo_destino = bugbankContas.conta_destino.saldo
    
    win.localStorage.setItem(
      email,
      JSON.stringify({
        name: 'teste',
        email: email,
        password: password,
        accountNumber: conta_origem + '-' + digito_origem,
        balance: saldo_origem,
        logged: false
      })
 
    );
    win.localStorage.setItem(
      email_destino,
      JSON.stringify({
        name: 'caio teste destino',
        email: email_destino,
        password: senha_destino,
        accountNumber: conta_destino + '-' + digito_destino,
        balance: saldo_destino,
        logged: false
      })
    );
  });
});
// ***********************************************
// ---------------- Demo (app/) ----------------
// Seleciona pelo atributo data-test (padrão de identificadores da página de teste).
Cypress.Commands.add('getByData', (value, options) => cy.get(`[data-test="${value}"]`, options));

// Abre a demo interceptando a API. Cada recurso aceita:
//  - undefined          -> resposta real (app/api/*.json), apenas observada
//  - 'fixture.json'     -> mock com fixture
//  - objeto intercept   -> ex.: { statusCode: 500 } ou { fixture, delay }
Cypress.Commands.add('visitDemo', (path = '/', mocks = {}) => {
  ['products', 'accounts', 'posts'].forEach((r) => {
    const m = mocks[r];
    const reply = m === undefined ? undefined : typeof m === 'string' ? { fixture: `demo/${m}` } : m;
    cy.intercept('GET', `**/api/${r}.json`, reply).as(r);
  });
  cy.visit(path);
  if (!mocks.skipWait) cy.wait(['@products', '@accounts', '@posts']);
});

Cypress.Commands.add('abrirAba', (tab) => {
  cy.getByData(`tab-${tab}`).click();
  cy.getByData(`panel-${tab}`).should('be.visible');
});

// Registra o "o que foi testado / resultado esperado" exibidos na aba Cypress.
Cypress.Commands.add('caso', (testado, esperado) => {
  const title = Cypress.currentTest.titlePath.join(' ');
  cy.task('demo:meta', { title, testado, esperado }, { log: false });
});

// Executa os passos em linguagem natural com cy.prompt (IA, exige login no Cypress Cloud)
// quando USE_PROMPT=true; caso contrário roda o fallback determinístico com data-test.
// Assim a suíte roda no CI sem depender da IA, mas o mesmo cenário pode ser guiado por prompt.
Cypress.Commands.add('passos', (steps, fallback, options = {}) => {
  if (Cypress.env('USE_PROMPT')) return cy.prompt(steps, options);
  cy.log(`🧠 prompt (fallback data-test): ${steps.length} passos`);
  return fallback();
});

// ---------------- Eventos (broker mock da demo) ----------------
// Injeta um evento direto no broker (simula outro serviço/produtor). Retorna o evento publicado.
Cypress.Commands.add('publicarEvento', (type, payload, meta = {}) =>
  cy.window({ log: false }).then((win) => win.__bus.publish(type, payload, meta)));

// Eventos do log filtrados por tipo/status/correlationId.
Cypress.Commands.add('eventos', (type, { status = 'DELIVERED', correlationId } = {}) =>
  cy.window({ log: false }).then((win) => win.__events().filter(
    (e) => e.type === type && e.status === status && (!correlationId || e.correlationId === correlationId))));

// Polling (nunca sleep) até o evento aparecer `count` vezes no log. Retorna o primeiro.
Cypress.Commands.add('aguardarEvento', (type, { status = 'DELIVERED', correlationId, count = 1 } = {}) => {
  let found = [];
  return cy.window({ log: false })
    .should((win) => {
      found = win.__events().filter((e) => e.type === type && e.status === status && (!correlationId || e.correlationId === correlationId));
      expect(found.length, `evento "${type}" [${status}]`).to.be.at.least(count);
    })
    .then(() => found[0]);
});
