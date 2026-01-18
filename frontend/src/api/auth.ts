import api from './client';

export interface LoginData {
  email: string;
  senha: string;
}

export interface RegisterData {
  nome: string;
  email: string;
  senha: string;
  tipo: 'admin' | 'funcionario';
  cargo: string;
  departamento?: string;
  taxa_hora_extra?: number;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    nome: string;
    email: string;
    tipo: 'admin' | 'funcionario';
    cargo: string;
    departamento?: string;
    taxa_hora_extra?: number;
  };
}

export const authApi = {
  login: async (data: LoginData): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },
  register: async (data: RegisterData): Promise<{ user: any }> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
  getProfile: async (): Promise<{ user: any }> => {
    const response = await api.get('/auth/profile');
    return response.data;
  },
};

