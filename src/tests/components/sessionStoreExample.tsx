import { useSessionStore } from '@/store/sessionStore';

const ExampleComponent = () => {
  const { session, createSession, clearSession } = useSessionStore();

  const handleLogin = () => {
    createSession({
      user_id: 1,
      token: 'mock_token_123',
      expires_at: new Date(Date.now() + 3600 * 1000).toISOString(),
    });
  };

  return (
    <div>
      {session ? (
        <>
          <p>Sesión activa para el usuario {session.user_id}</p>
          <button onClick={clearSession}>Cerrar sesión</button>
        </>
      ) : (
        <button onClick={handleLogin}>Iniciar sesión</button>
      )}
    </div>
  );
};