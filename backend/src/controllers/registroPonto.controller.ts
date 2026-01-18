import { Response } from 'express';
import { pool } from '../database/connection';
import { AuthRequest } from '../types';
import { z } from 'zod';

const createRegistroPontoSchema = z.object({
  funcionario_id: z.string().uuid().optional(),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  entrada: z.string(),
  saida: z.string().optional(),
  observacoes: z.string().optional(),
});

const updateRegistroPontoSchema = createRegistroPontoSchema.partial();

// Função auxiliar para calcular horas trabalhadas
const calcularHoras = (entrada: Date, saida: Date): { horasTrabalhadas: number; horasExtras: number } => {
  const diffMs = saida.getTime() - entrada.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  
  const horasTrabalhadas = Math.min(diffHours, 8); // Máximo 8h normais
  const horasExtras = Math.max(0, diffHours - 8); // Acima de 8h são extras
  
  return {
    horasTrabalhadas: Math.round(horasTrabalhadas * 100) / 100,
    horasExtras: Math.round(horasExtras * 100) / 100,
  };
};

export const createRegistroPonto = async (req: AuthRequest, res: Response) => {
  try {
    const data = createRegistroPontoSchema.parse(req.body);
    
    // Funcionários só podem criar para si mesmos
    const funcionarioId = req.userType === 'admin' ? data.funcionario_id : req.userId;
    
    if (!funcionarioId) {
      return res.status(400).json({ message: 'funcionario_id é obrigatório' });
    }

    const entrada = new Date(data.entrada);
    let horasTrabalhadas = 0;
    let horasExtras = 0;
    let saida: Date | null = null;

    if (data.saida) {
      saida = new Date(data.saida);
      const calculo = calcularHoras(entrada, saida);
      horasTrabalhadas = calculo.horasTrabalhadas;
      horasExtras = calculo.horasExtras;
    }

    const result = await pool.query(
      `INSERT INTO registros_ponto (funcionario_id, data, entrada, saida, horas_trabalhadas, horas_extras, observacoes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (funcionario_id, data) 
       DO UPDATE SET entrada = $3, saida = $4, horas_trabalhadas = $5, horas_extras = $6, observacoes = $7, atualizado_em = CURRENT_TIMESTAMP
       RETURNING *`,
      [
        funcionarioId,
        data.data,
        entrada,
        saida,
        horasTrabalhadas,
        horasExtras,
        data.observacoes || null,
      ]
    );

    res.status(201).json({ registroPonto: result.rows[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    console.error('Create registro ponto error:', error);
    res.status(500).json({ message: 'Erro ao criar registro de ponto' });
  }
};

export const getRegistrosPonto = async (req: AuthRequest, res: Response) => {
  try {
    let query = `
      SELECT r.*, u.nome as funcionario_nome, u.email as funcionario_email
      FROM registros_ponto r
      JOIN usuarios u ON r.funcionario_id = u.id
    `;
    const params: any[] = [];

    // Funcionários só veem seus próprios registros
    if (req.userType === 'funcionario') {
      query += ' WHERE r.funcionario_id = $1';
      params.push(req.userId);
    }

    query += ' ORDER BY r.data DESC';

    const result = await pool.query(query, params);
    res.json({ registrosPonto: result.rows });
  } catch (error) {
    console.error('Get registros ponto error:', error);
    res.status(500).json({ message: 'Erro ao listar registros de ponto' });
  }
};

export const getRegistroPontoById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT r.*, u.nome as funcionario_nome, u.email as funcionario_email
       FROM registros_ponto r
       JOIN usuarios u ON r.funcionario_id = u.id
       WHERE r.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Registro de ponto não encontrado' });
    }

    const registro = result.rows[0];

    // Funcionários só podem ver seus próprios registros
    if (req.userType === 'funcionario' && registro.funcionario_id !== req.userId) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    res.json({ registroPonto: registro });
  } catch (error) {
    console.error('Get registro ponto error:', error);
    res.status(500).json({ message: 'Erro ao obter registro de ponto' });
  }
};

export const getRegistrosPontoByFuncionario = async (req: AuthRequest, res: Response) => {
  try {
    const { funcionarioId } = req.params;

    // Funcionários só podem ver seus próprios registros
    if (req.userType === 'funcionario' && req.userId !== funcionarioId) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    const result = await pool.query(
      `SELECT r.*, u.nome as funcionario_nome
       FROM registros_ponto r
       JOIN usuarios u ON r.funcionario_id = u.id
       WHERE r.funcionario_id = $1
       ORDER BY r.data DESC`,
      [funcionarioId]
    );

    res.json({ registrosPonto: result.rows });
  } catch (error) {
    console.error('Get registros ponto by funcionario error:', error);
    res.status(500).json({ message: 'Erro ao listar registros de ponto' });
  }
};

export const getRegistrosPontoByPeriodo = async (req: AuthRequest, res: Response) => {
  try {
    const { dataInicio, dataFim } = req.query;

    if (!dataInicio || !dataFim) {
      return res.status(400).json({ message: 'dataInicio e dataFim são obrigatórios' });
    }

    let query = `
      SELECT r.*, u.nome as funcionario_nome
      FROM registros_ponto r
      JOIN usuarios u ON r.funcionario_id = u.id
      WHERE r.data BETWEEN $1 AND $2
    `;
    const params: any[] = [dataInicio, dataFim];

    // Funcionários só veem seus próprios registros
    if (req.userType === 'funcionario') {
      query += ' AND r.funcionario_id = $3';
      params.push(req.userId);
    }

    query += ' ORDER BY r.data DESC';

    const result = await pool.query(query, params);
    res.json({ registrosPonto: result.rows });
  } catch (error) {
    console.error('Get registros ponto by periodo error:', error);
    res.status(500).json({ message: 'Erro ao listar registros de ponto' });
  }
};

export const updateRegistroPonto = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = updateRegistroPontoSchema.parse(req.body);

    // Verificar se o registro existe e se o usuário tem permissão
    const checkResult = await pool.query(
      'SELECT funcionario_id FROM registros_ponto WHERE id = $1',
      [id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'Registro de ponto não encontrado' });
    }

    const registro = checkResult.rows[0];

    // Funcionários só podem atualizar seus próprios registros
    if (req.userType === 'funcionario' && registro.funcionario_id !== req.userId) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    // Se entrada ou saída foram atualizadas, recalcular horas
    if (data.entrada || data.saida) {
      const currentResult = await pool.query('SELECT entrada, saida FROM registros_ponto WHERE id = $1', [id]);
      const current = currentResult.rows[0];
      
      const entrada = data.entrada ? new Date(data.entrada) : new Date(current.entrada);
      const saida = data.saida ? new Date(data.saida) : (current.saida ? new Date(current.saida) : null);

      if (saida) {
        const calculo = calcularHoras(entrada, saida);
        updates.push(`horas_trabalhadas = $${paramCount}`);
        values.push(calculo.horasTrabalhadas);
        paramCount++;
        updates.push(`horas_extras = $${paramCount}`);
        values.push(calculo.horasExtras);
        paramCount++;
      }
    }

    Object.keys(data).forEach((key) => {
      if (key !== 'funcionario_id' || req.userType === 'admin') {
        if (key !== 'entrada' && key !== 'saida') {
          updates.push(`${key} = $${paramCount}`);
          values.push(data[key as keyof typeof data]);
          paramCount++;
        } else if (key === 'entrada') {
          updates.push(`entrada = $${paramCount}`);
          values.push(new Date(data.entrada!));
          paramCount++;
        } else if (key === 'saida') {
          updates.push(`saida = $${paramCount}`);
          values.push(data.saida ? new Date(data.saida) : null);
          paramCount++;
        }
      }
    });

    if (updates.length === 0) {
      return res.status(400).json({ message: 'Nenhum campo para atualizar' });
    }

    updates.push('atualizado_em = CURRENT_TIMESTAMP');
    values.push(id);

    const result = await pool.query(
      `UPDATE registros_ponto SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    res.json({ registroPonto: result.rows[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    console.error('Update registro ponto error:', error);
    res.status(500).json({ message: 'Erro ao atualizar registro de ponto' });
  }
};

