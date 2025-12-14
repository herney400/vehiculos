# Instrucciones para Ejecutar las Pruebas Automatizadas

Este documento proporciona los comandos necesarios para ejecutar las pruebas automatizadas, asumiendo que el ambiente de pruebas (dependencias, configuraciones de Vitest/Cypress, fixtures de Pytest, etc.) ya ha sido configurado como se describe en `QA_TESTING_SUMMARY.md`.

---

### 1. Pruebas del Backend (Unitarias y de Integración)

Estas pruebas están escritas en Python con `Pytest` y se encuentran en los directorios `apps/*/tests/`.

*   **Requisito:** Tener el entorno virtual activado y las dependencias de `requirements.txt` instaladas.
*   **Comando:**

    ```bash
    # Desde la raíz del proyecto (donde se encuentra manage.py)
    pytest
    ```

### 2. Pruebas del Frontend (Unitarias y de Integración)

Estas pruebas están escritas en JavaScript/React con `Vitest` y `React Testing Library`, y utilizan `Mock Service Worker (MSW)` para mockear las llamadas a la API. No requieren que el servidor de backend esté funcionando.

*   **Requisito:** Tener las dependencias de desarrollo (`npm install --save-dev ...`) instaladas en el directorio `frontend`.
*   **Comando:**

    ```bash
    # Navega al directorio del frontend
    cd frontend

    # Ejecuta el script de prueba definido en package.json (que llama a Vitest)
    npm test
    ```

### 3. Pruebas End-to-End (E2E)

Estas pruebas utilizan `Cypress` para simular flujos de usuario completos en un navegador real.

*   **Requisito fundamental:** **Tanto el servidor de backend (Django) como el de frontend (Vite) deben estar funcionando** simultáneamente en terminales separadas.

*   **Pasos:**

    1.  **Iniciar Backend (en una terminal):**
        ```bash
        # Desde la raíz del proyecto
        python manage.py runserver
        ```

    2.  **Iniciar Frontend (en otra terminal):**
        ```bash
        # Desde el directorio 'frontend'
        cd frontend
        npm run dev
        ```

    3.  **Abrir Cypress (en una tercera terminal, desde el directorio 'frontend'):**
        ```bash
        cd frontend
        npx cypress open
        ```
        Esto abrirá el panel de Cypress. Desde allí, podrás seleccionar y ejecutar las pruebas E2E (por ejemplo, el archivo `auth.cy.js`).

---

**Nota:** Asegúrate de que las credenciales utilizadas en las pruebas E2E (ej. `testuser`/`password123`) coincidan con un usuario existente en tu base de datos de desarrollo para que el inicio de sesión sea exitoso.
