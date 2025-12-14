const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    // La URL base de tu aplicación de frontend
    baseUrl: 'http://localhost:5173',
    
    // Configuración para que Cypress no falle si hay errores no capturados
    // en la aplicación (útil en desarrollo)
    supportFile: false,
    
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
});
