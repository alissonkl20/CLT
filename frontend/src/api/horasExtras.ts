import api from './client';

export interface HoraExtra {
  id: string;
  funcionario_id: string;
  funcionario_nome?: string;
  data: string;
  horas: number;
  tipo: 'diurna' | 'noturna' | 'feriado';
  motivo: string;
  status: 'pendente' | 'aprovada' | 'recusada' | 'paga';
  valor?: number;
  aprovado_por?: string;
  aprovado_em?: string;
}

export interface CreateHoraExtraData {
  funcionario_id?: string;
  data: string;
  horas: number;
  tipo: 'diurna' | 'noturna' | 'feriado';
  motivo: string;
}

export const horasExtrasApi = {
  getAll: async (): Promise<{ horasExtras: HoraExtra[] }> => {
    const response = await api.get('/horas-extras');
    return response.data;
  },
  getById: async (id: string): Promise<{ horaExtra: HoraExtra }> => {
    const response = await api.get(`/horas-extras/${id}`);
    return response.data;
  },
  getByFuncionario: async (funcionarioId: string): Promise<{ horasExtras: HoraExtra[] }> => {
    const response = await api.get(`/horas-extras/funcionario/${funcionarioId}`);
    return response.data;
  },
  getByPeriodo: async (dataInicio: string, dataFim: string): Promise<{ horasExtras: HoraExtra[] }> => {
    const response = await api.get('/horas-extras/periodo', {
      params: { dataInicio, dataFim },
    });
    return response.data;
  },
  create: async (data: CreateHoraExtraData): Promise<{ horaExtra: HoraExtra }> => {
    const response = await api.post('/horas-extras', data);
    return response.data;
  },
  update: async (id: string, data: Partial<CreateHoraExtraData>): Promise<{ horaExtra: HoraExtra }> => {
    const response = await api.put(`/horas-extras/${id}`, data);
    return response.data;
  },
  approve: async (id: string, status: 'aprovada' | 'recusada'): Promise<{ horaExtra: HoraExtra }> => {
    const response = await api.post(`/horas-extras/${id}/approve`, { status });
    return response.data;
  },
};

