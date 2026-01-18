import api from './client';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  tipo: 'admin' | 'funcionario';
  cargo: string;
  departamento?: string;
  taxa_hora_extra?: number;
  ativo: boolean;
  criado_em: string;
}

export interface CreateUsuarioData {
  nome: string;
  email: string;
  senha: string;
  tipo: 'admin' | 'funcionario';
  cargo: string;
  departamento?: string;
  taxa_hora_extra?: number;
}

export const usuariosApi = {
  getAll: async (): Promise<{ usuarios: Usuario[] }> => {
    const response = await api.get('/usuarios');
    return response.data;
  },
  getById: async (id: string): Promise<{ usuario: Usuario }> => {
    const response = await api.get(`/usuarios/${id}`);
    return response.data;
  },
  create: async (data: CreateUsuarioData): Promise<{ user: Usuario }> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
  update: async (id: string, data: Partial<Usuario>): Promise<{ usuario: Usuario }> => {
    const response = await api.put(`/usuarios/${id}`, data);
    return response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/usuarios/${id}`);
  },
};

