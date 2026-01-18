import api from './client';

export interface Escala {
  id: string;
  funcionario_id: string;
  funcionario_nome?: string;
  data: string;
  horario_inicio: string;
  horario_fim: string;
  tipo: 'normal' | 'extra';
  local?: string;
  atividade?: string;
  status: 'pendente' | 'confirmada' | 'cancelada';
}

export interface CreateEscalaData {
  funcionario_id: string;
  data: string;
  horario_inicio: string;
  horario_fim: string;
  tipo: 'normal' | 'extra';
  local?: string;
  atividade?: string;
  status?: 'pendente' | 'confirmada' | 'cancelada';
}

export const escalasApi = {
  getAll: async (): Promise<{ escalas: Escala[] }> => {
    const response = await api.get('/escalas');
    return response.data;
  },
  getById: async (id: string): Promise<{ escala: Escala }> => {
    const response = await api.get(`/escalas/${id}`);
    return response.data;
  },
  getByFuncionario: async (funcionarioId: string): Promise<{ escalas: Escala[] }> => {
    const response = await api.get(`/escalas/funcionario/${funcionarioId}`);
    return response.data;
  },
  getByPeriodo: async (dataInicio: string, dataFim: string): Promise<{ escalas: Escala[] }> => {
    const response = await api.get('/escalas/periodo', {
      params: { dataInicio, dataFim },
    });
    return response.data;
  },
  create: async (data: CreateEscalaData): Promise<{ escala: Escala }> => {
    const response = await api.post('/escalas', data);
    return response.data;
  },
  update: async (id: string, data: Partial<CreateEscalaData>): Promise<{ escala: Escala }> => {
    const response = await api.put(`/escalas/${id}`, data);
    return response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/escalas/${id}`);
  },
};

