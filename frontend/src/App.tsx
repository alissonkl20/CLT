import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { useUser } from './contexts/UserContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Escalas from './pages/Escalas';
import HorasExtras from './pages/HorasExtras';
import RegistrosPonto from './pages/RegistrosPonto';
import Usuarios from './pages/Usuarios';
import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';

function AppRoutes() {
  useUser();

  const router = createBrowserRouter(
    [
      {
        path: '/login',
        element: <Login />,
      },
      {
        path: '/',
        element: (
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        ),
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: 'dashboard', element: <Dashboard /> },
          { path: 'registros-ponto', element: <RegistrosPonto /> },
          { path: 'escalas', element: <Escalas /> },
          { path: 'horas-extras', element: <HorasExtras /> },
          { path: 'usuarios', element: <Usuarios /> },
        ],
      },
    ],
    {
      future: {
        v7_relativeSplatPath: true,
      },
    }
  );

  return <RouterProvider router={router} />;
}

function App() {
  return <AppRoutes />;
}

export default App;

