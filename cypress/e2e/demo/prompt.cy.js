/// <reference types="cypress" />
// Cenários descritos em linguagem natural (cy.prompt) com fallback por data-test.
// Rodar com IA: npx cypress run --env USE_PROMPT=true --spec cypress/e2e/demo/prompt.cy.js

describe('Prompt (IA)', () => {
  it('compra guiada por linguagem natural', () => {
    cy.caso('Passos em linguagem natural: adicionar camiseta e finalizar compra', 'Pedido CONFIRMED (fallback por data-test no CI)');
    cy.visitDemo();
    cy.passos(
      [
        'clicar no botão Adicionar do produto Camiseta',
        'verificar que o contador do carrinho mostra 1',
        'clicar no botão Finalizar compra',
        'verificar que o pedido mostra o status CONFIRMED',
      ],
      () => {
        cy.getByData('add-p1').click();
        cy.getByData('cart-count').should('have.text', '1');
        cy.getByData('checkout-btn').click();
        cy.getByData('order-status').should('have.text', 'CONFIRMED');
      }
    );
  });

  it('transferência guiada por linguagem natural com saldo mockado', () => {
    cy.caso('API mockada (Alice R$ 20); passos em linguagem natural para transferir R$ 100', 'Transferência FAILED por saldo insuficiente');
    cy.visitDemo('/#bank', { accounts: 'accounts-baixo-saldo.json' });
    cy.passos(
      [
        'digitar {{valor}} no campo Valor',
        'clicar no botão Transferir',
        'verificar que a transferência mostra o status FAILED',
        'verificar que a página contém "Saldo insuficiente"',
      ],
      () => {
        cy.getByData('tx-amount').type('100');
        cy.getByData('transfer-btn').click();
        cy.getByData('transfer-status').should('have.text', 'FAILED');
        cy.getByData('transfer').should('contain', 'Saldo insuficiente');
      },
      { placeholders: { valor: '100' } }
    );
  });
});
