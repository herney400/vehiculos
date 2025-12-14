import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import LoginPage from './LoginPage';
import { AuthProvider, useAuth } from '../../context/AuthContext';

// Mock del hook useAuth y de useNavigate
vi.mock('../../context/AuthContext', async () => {
  const actual = await vi.importActual('../../context/AuthContext');
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    Navigate: ({ to }) => {
      mockNavigate(to);
      return null;
    },
  };
});

// Wrapper para proveer el contexto y el router necesarios
const renderWithProviders = (ui, { authContextValue = {} } = {}) => {
  useAuth.mockReturnValue({
    login: vi.fn().mockResolvedValue({}),
    logout: vi.fn(),
    error: null,
    loading: false,
    isAuthenticated: false,
    ...authContextValue,
  });

  return render(
    <Router>
      {/* El AuthProvider real no se usa directamente aquí, ya que mockeamos el hook */}
      {ui}
    </Router>
  );
};


describe('LoginPage', () => {
  beforeEach(() => {
    // Limpiar mocks antes de cada prueba
    vi.clearAllMocks();
  });

  it('debería renderizar el formulario de login correctamente', () => {
    renderWithProviders(<LoginPage />);
    
    expect(screen.getByLabelText(/usuario/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeInTheDocument();
  });

  it('debería permitir al usuario escribir en los campos de usuario y contraseña', () => {
    renderWithProviders(<LoginPage />);
    
    const usernameInput = screen.getByLabelText(/usuario/i);
    const passwordInput = screen.getByLabelText(/contraseña/i);

    fireEvent.change(usernameInput, { target: { value: 'testuser' } });
    fireEvent.change(passwordInput, { target: { value: 'password' } });

    expect(usernameInput.value).toBe('testuser');
    expect(passwordInput.value).toBe('password');
  });

  it('debería llamar a la función de login y navegar a la página principal en un inicio de sesión exitoso', async () => {
    const mockLogin = vi.fn().mockResolvedValue({});
    renderWithProviders(<LoginPage />, { authContextValue: { login: mockLogin } });

    fireEvent.change(screen.getByLabelText(/usuario/i), { target: { value: 'testuser' } });
    fireEvent.change(screen.getByLabelText(/contraseña/i), { target: { value: 'password' } });
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));
    
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledTimes(1);
      expect(mockLogin).toHaveBeenCalledWith('testuser', 'password');
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });

  it('debería mostrar un mensaje de error si el inicio de sesión falla', async () => {
    const errorMessage = 'Credenciales inválidas';
    const mockLogin = vi.fn().mockRejectedValue(new Error(errorMessage));
    
    renderWithProviders(<LoginPage />, { authContextValue: { login: mockLogin } });

    fireEvent.change(screen.getByLabelText(/usuario/i), { target: { value: 'wronguser' } });
    fireEvent.change(screen.getByLabelText(/contraseña/i), { target: { value: 'wrongpassword' } });
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));

    await waitFor(() => {
      // Busca el elemento que tiene el rol 'alert'
      const alert = screen.getByRole('alert');
      expect(alert).toBeInTheDocument();
      expect(alert).toHaveTextContent(errorMessage);
    });

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('debería redirigir si el usuario ya está autenticado', () => {
    renderWithProviders(<LoginPage />, { authContextValue: { isAuthenticated: true } });
    
    // El componente Navigate es mockeado para llamar a mockNavigate
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });
});

