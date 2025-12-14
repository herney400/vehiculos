/// <reference types="cypress" />

describe('Flujo de Autenticación E2E', () => {
  
  beforeEach(() => {
    // NOTA: Para que esta prueba se ejecute correctamente, tanto el servidor
    // de backend de Django como el de frontend de Vite deben estar corriendo.
    
    // Limpiar el estado de la aplicación antes de cada prueba
    cy.clearLocalStorage();
    cy.visit('/');
  });

  it('debería redirigir al login si el usuario no está autenticado', () => {
    cy.url().should('include', '/login');
    cy.contains('h2', 'Iniciar Sesión').should('be.visible');
  });

  it('debería mostrar un error con credenciales incorrectas', () => {
    // Escribir credenciales incorrectas
    cy.get('input#username').type('usuario_incorrecto');
    cy.get('input#password').type('password_incorrecto');

    // Enviar formulario
    cy.get('button[type="submit"]').click();

    // Verificar que el mensaje de error aparece
    cy.contains('[role="alert"]', 'No active account found with the given credentials')
      .should('be.visible');

    // Verificar que la URL no ha cambiado
    cy.url().should('include', '/login');
  });

  it('debería permitir a un usuario iniciar sesión y luego cerrar sesión', () => {
    // 1. INICIO DE SESIÓN
    cy.log('Iniciando sesión...');

    // Escribir credenciales correctas
    // Estas credenciales deben existir en la base de datos del backend
    cy.get('input#username').type('testuser');
    cy.get('input#password').type('password123');

    // Enviar formulario
    cy.get('button[type="submit"]').click();

    // Verificar que fuimos redirigidos a la página principal
    cy.url().should('not.include', '/login');
    cy.url().should('eq', Cypress.config().baseUrl + '/');

    // Verificar que el contenido de la página de login ya no está
    cy.contains('h2', 'Iniciar Sesión').should('not.exist');
    
    // Verificar que algún contenido de la página principal/dashboard es visible
    // Esto dependerá de tu implementación. Asumiremos que hay un AuthProvider
    // que muestra un botón de logout.
    cy.contains('button', /logout/i).should('be.visible');


    // 2. CIERRE DE SESIÓN
    cy.log('Cerrando sesión...');
    
    // Asumiendo que hay un botón de Logout en alguna parte de la app
    // Este selector puede necesitar ser ajustado
    cy.contains('button', /logout/i).click();

    // Verificar que fuimos redirigidos de nuevo a la página de login
    cy.url().should('include', '/login');
    cy.contains('h2', 'Iniciar Sesión').should('be.visible');
  });
});
