// Importa los matchers de jest-dom para extender expect
import '@testing-library/jest-dom';

import { server } from './mocks/server.js';

// Establece el servidor de mocking antes de que comiencen todas las pruebas
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

// Resetea cualquier handler que podamos añadir durante las pruebas,
// para que no afecten a otras pruebas.
afterEach(() => server.resetHandlers());

// Limpia después de que las pruebas hayan finalizado.
afterAll(() => server.close());
