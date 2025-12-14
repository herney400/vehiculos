import { http, HttpResponse } from 'msw';

export const handlers = [
  // Handler para la autenticación de usuarios
  http.post('http://127.0.0.1:8000/api/token/', async ({ request }) => {
    // Lee el cuerpo de la petición para obtener las credenciales
    const { username, password } = await request.json();

    // Lógica de autenticación mock
    if (username === 'testuser' && password === 'password') {
      // Si las credenciales son correctas, devuelve un token de acceso falso
      return HttpResponse.json(
        {
          access: 'fake_access_token',
          refresh: 'fake_refresh_token',
        },
        { status: 200 }
      );
    } else {
      // Si las credenciales son incorrectas, devuelve un error de no autorizado
      return HttpResponse.json(
        { detail: 'No active account found with the given credentials' },
        { status: 401 }
      );
    }
  }),
];
