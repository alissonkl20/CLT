import { Response } from 'express';
import { pool } from '../database/connection';
import { AuthRequest } from '../types';
import { z } from 'zod';

const createHoraExtraSchema = z.object({
  funcionario_id: z.string().uuid().optional(),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  horas: z.number().positive(),
  tipo: z.enum(['diurna', 'noturna', 'feriado']),
  motivo: z.string().min(10),
});

const updateHoraExtraSchema = createHoraExtraSchema.partial();

const approveHoraExtraSchema = z.object({
  status: z.enum(['aprovada', 'recusada']),
});

export const createHoraExtra = async (req: AuthRequest, res: Response) => {
  try {
    const data = createHoraExtraSchema.parse(req.body);
    
    // Funcionários só podem criar para si mesmos
    const funcionarioId = req.userType === 'admin' ? data.funcionario_id : req.userId;
    
    if (!funcionarioId) {
      return res.status(400).json({ message: 'funcionario_id é obrigatório' });
    }

    // Buscar taxa de hora extra do funcionário
    const usuarioResult = await pool.query(
      'SELECT taxa_hora_extra FROM usuarios WHERE id = $1',
      [funcionarioId]
    );

    if (usuarioResult.rows.length === 0) {
      return res.status(404).json({ message: 'Funcionário não encontrado' });
    }

    const taxaHoraExtra = usuarioResult.rows[0].taxa_hora_extra || 0;
    const valor = (taxaHoraExtra * data.horas) || 0;

    const result = await pool.query(
      `INSERT INTO horas_extras (funcionario_id, data, horas, tipo, motivo, status, valor)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        funcionarioId,
        data.data,
        data.horas,
        data.tipo,
        data.motivo,
        'pendente',
        valor,
      ]
    );

    res.status(201).json({ horaExtra: result.rows[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    console.error('Create hora extra error:', error);
    res.status(500).json({ message: 'Erro ao criar solicitação de hora extra' });
  }
};

export const getHorasExtras = async (req: AuthRequest, res: Response) => {
  try {
    let query = `
      SELECT h.*, u.nome as funcionario_nome, u.email as funcionario_email
      FROM horas_extras h
      JOIN usuarios u ON h.funcionario_id = u.id
    `;
    const params: any[] = [];

    // Funcionários só veem suas próprias horas extras
    if (req.userType === 'funcionario') {
      query += ' WHERE h.funcionario_id = $1';
      params.push(req.userId);
    }

    query += ' ORDER BY h.data DESC, h.criado_em DESC';

    const result = await pool.query(query, params);
    res.json({ horasExtras: result.rows });
  } catch (error) {
    console.error('Get horas extras error:', error);
    res.status(500).json({ message: 'Erro ao listar horas extras' });
  }
};

export const getHoraExtraById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT h.*, u.nome as funcionario_nome, u.email as funcionario_email
       FROM horas_extras h
       JOIN usuarios u ON h.funcionario_id = u.id
       WHERE h.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Hora extra não encontrada' });
    }

    const horaExtra = result.rows[0];

    // Funcionários só podem ver suas próprias horas extras
    if (req.userType === 'funcionario' && horaExtra.funcionario_id !== req.userId) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    res.json({ horaExtra });
  } catch (error) {
    console.error('Get hora extra error:', error);
    res.status(500).json({ message: 'Erro ao obter hora extra' });
  }
};

export const getHorasExtrasByFuncionario = async (req: AuthRequest, res: Response) => {
  try {
    const { funcionarioId } = req.params;

    // Funcionários só podem ver suas próprias horas extras
    if (req.userType === 'funcionario' && req.userId !== funcionarioId) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    const result = await pool.query(
      `SELECT h.*, u.nome as funcionario_nome
       FROM horas_extras h
       JOIN usuarios u ON h.funcionario_id = u.id
       WHERE h.funcionario_id = $1
       ORDER BY h.data DESC`,
      [funcionarioId]
    );

    res.json({ horasExtras: result.rows });
  } catch (error) {
    console.error('Get horas extras by funcionario error:', error);
    res.status(500).json({ message: 'Erro ao listar horas extras' });
  }
};

export const getHorasExtrasByPeriodo = async (req: AuthRequest, res: Response) => {
  try {
    const { dataInicio, dataFim } = req.query;

    if (!dataInicio || !dataFim) {
      return res.status(400).json({ message: 'dataInicio e dataFim são obrigatórios' });
    }

    let query = `
      SELECT h.*, u.nome as funcionario_nome
      FROM horas_extras h
      JOIN usuarios u ON h.funcionario_id = u.id
      WHERE h.data BETWEEN $1 AND $2
    `;
    const params: any[] = [dataInicio, dataFim];

    // Funcionários só veem suas próprias horas extras
    if (req.userType === 'funcionario') {
      query += ' AND h.funcionario_id = $3';
      params.push(req.userId);
    }

    query += ' ORDER BY h.data DESC';

    const result = await pool.query(query, params);
    res.json({ horasExtras: result.rows });
  } catch (error) {
    console.error('Get horas extras by periodo error:', error);
    res.status(500).json({ message: 'Erro ao listar horas extras' });
  }
};

export const updateHoraExtra = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = updateHoraExtraSchema.parse(req.body);

    // Verificar se a hora extra existe e se o usuário tem permissão
    const checkResult = await pool.query(
      'SELECT funcionario_id, status FROM horas_extras WHERE id = $1',
      [id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'Hora extra não encontrada' });
    }

    const horaExtra = checkResult.rows[0];

    // Funcionários só podem atualizar suas próprias horas extras pendentes
    if (req.userType === 'funcionario') {
      if (horaExtra.funcionario_id !== req.userId) {
        return res.status(403).json({ message: 'Acesso negado' });
      }
      if (horaExtra.status !== 'pendente') {
        return res.status(400).json({ message: 'Apenas horas extras pendentes podem ser editadas' });
      }
    }

    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.keys(data).forEach((key) => {
      if (key !== 'funcionario_id' || req.userType === 'admin') {
        updates.push(`${key} = $${paramCount}`);
        values.push(data[key as keyof typeof data]);
        paramCount++;
      }
    });

    if (updates.length === 0) {
      return res.status(400).json({ message: 'Nenhum campo para atualizar' });
    }

    updates.push('atualizado_em = CURRENT_TIMESTAMP');
    values.push(id);

    const result = await pool.query(
      `UPDATE horas_extras SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    res.json({ horaExtra: result.rows[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    console.error('Update hora extra error:', error);
    res.status(500).json({ message: 'Erro ao atualizar hora extra' });
  }
};

export const approveHoraExtra = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = approveHoraExtraSchema.parse(req.body);

    const result = await pool.query(
      `UPDATE horas_extras 
       SET status = $1, aprovado_por = $2, aprovado_em = CURRENT_TIMESTAMP, atualizado_em = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING *`,
      [status, req.userId, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Hora extra não encontrada' });
    }

    res.json({ horaExtra: result.rows[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    console.error('Approve hora extra error:', error);
    res.status(500).json({ message: 'Erro ao aprovar/rejeitar hora extra' });
  }
};

