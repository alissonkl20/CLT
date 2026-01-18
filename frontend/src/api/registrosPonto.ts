import api from './client';

export interface RegistroPonto {
  id: string;
  funcionario_id: string;
  funcionario_nome?: string;
  data: string;
  entrada: string;
  saida?: string;
  horas_trabalhadas: number;
  horas_extras: number;
  observacoes?: string;
}

export interface CreateRegistroPontoData {
  funcionario_id?: string;
  data: string;
  entrada: string;
  saida?: string;
  observacoes?: string;
}

export const registrosPontoApi = {
  getAll: async (): Promise<{ registrosPonto: RegistroPonto[] }> => {
    const response = await api.get('/registros-ponto');
    return response.data;
  },
  getById: async (id: string): Promise<{ registroPonto: RegistroPonto }> => {
    const response = await api.get(`/registros-ponto/${id}`);
    return response.data;
  },
  getByFuncionario: async (funcionarioId: string): Promise<{ registrosPonto: RegistroPonto[] }> => {
    const response = await api.get(`/registros-ponto/funcionario/${funcionarioId}`);
    return response.data;
  },
  getByPeriodo: async (dataInicio: string, dataFim: string): Promise<{ registrosPonto: RegistroPonto[] }> => {
    const response = await api.get('/registros-ponto/periodo', {
      params: { dataInicio, dataFim },
    });
    return response.data;
  },
  create: async (data: CreateRegistroPontoData): Promise<{ registroPonto: RegistroPonto }> => {
    const response = await api.post('/registros-ponto', data);
    return response.data;
  },
  update: async (id: string, data: Partial<CreateRegistroPontoData>): Promise<{ registroPonto: RegistroPonto }> => {
    const response = await api.put(`/registros-ponto/${id}`, data);
    return response.data;
  },
};

