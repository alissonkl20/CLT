import { Request } from 'express';

export interface AuthRequest extends Request {
  userId?: string; // ID do usuário autenticado
  userType?: 'admin' | 'funcionario'; // Tipo de usuário
}

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  senha: string;
  tipo: 'admin' | 'funcionario';
  departamento?: string;
  cargo: string;
  taxa_hora_extra?: number;
  ativo: boolean;
  criado_em: Date;
  atualizado_em: Date;
}

export interface Escala {
  id: string;
  funcionario_id: string;
  data: Date;
  horario_inicio: string;
  horario_fim: string;
  tipo: 'normal' | 'extra';
  local?: string;
  atividade?: string;
  status: 'pendente' | 'confirmada' | 'cancelada';
  criado_por: string;
  criado_em: Date;
  atualizado_em: Date;
}

export interface HoraExtra {
  id: string;
  funcionario_id: string;
  data: Date;
  horas: number;
  tipo: 'diurna' | 'noturna' | 'feriado';
  motivo: string;
  status: 'pendente' | 'aprovada' | 'recusada' | 'paga';
  valor?: number;
  aprovado_por?: string;
  aprovado_em?: Date;
  criado_em: Date;
  atualizado_em: Date;
}

export interface RegistroPonto {
  id: string;
  funcionario_id: string;
  data: Date;
  entrada: Date;
  saida?: Date;
  horas_trabalhadas: number;
  horas_extras: number;
  observacoes?: string;
  criado_em: Date;
  atualizado_em: Date;
}

