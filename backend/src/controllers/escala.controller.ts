import { Response } from 'express';
import { pool } from '../database/connection';
import { AuthRequest } from '../types';
import { z } from 'zod';

const createEscalaSchema = z.object({
  funcionario_id: z.string().uuid(),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  horario_inicio: z.string().regex(/^\d{2}:\d{2}$/),
  horario_fim: z.string().regex(/^\d{2}:\d{2}$/),
  tipo: z.enum(['normal', 'extra']),
  local: z.string().optional(),
  atividade: z.string().optional(),
  status: z.enum(['pendente', 'confirmada', 'cancelada']).optional(),
});

const updateEscalaSchema = createEscalaSchema.partial();

export const createEscala = async (req: AuthRequest, res: Response) => {
  try {
    const data = createEscalaSchema.parse(req.body);

    const result = await pool.query(
      `INSERT INTO escalas (funcionario_id, data, horario_inicio, horario_fim, tipo, local, atividade, status, criado_por)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        data.funcionario_id,
        data.data,
        data.horario_inicio,
        data.horario_fim,
        data.tipo,
        data.local || null,
        data.atividade || null,
        data.status || 'pendente',
        req.userId,
      ]
    );

    res.status(201).json({ escala: result.rows[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    if ((error as any).code === '23505') {
      return res.status(409).json({ message: 'Já existe uma escala para este funcionário neste horário' });
    }
    console.error('Create escala error:', error);
    res.status(500).json({ message: 'Erro ao criar escala' });
  }
};

export const getEscalas = async (req: AuthRequest, res: Response) => {
  try {
    let query = `
      SELECT e.*, u.nome as funcionario_nome, u.email as funcionario_email
      FROM escalas e
      JOIN usuarios u ON e.funcionario_id = u.id
    `;
    const params: any[] = [];

    // Funcionários só veem suas próprias escalas
    if (req.userType === 'funcionario') {
      query += ' WHERE e.funcionario_id = $1';
      params.push(req.userId);
    }

    query += ' ORDER BY e.data DESC, e.horario_inicio';

    const result = await pool.query(query, params);
    res.json({ escalas: result.rows });
  } catch (error) {
    console.error('Get escalas error:', error);
    res.status(500).json({ message: 'Erro ao listar escalas' });
  }
};

export const getEscalaById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT e.*, u.nome as funcionario_nome, u.email as funcionario_email
       FROM escalas e
       JOIN usuarios u ON e.funcionario_id = u.id
       WHERE e.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Escala não encontrada' });
    }

    const escala = result.rows[0];

    // Funcionários só podem ver suas próprias escalas
    if (req.userType === 'funcionario' && escala.funcionario_id !== req.userId) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    res.json({ escala });
  } catch (error) {
    console.error('Get escala error:', error);
    res.status(500).json({ message: 'Erro ao obter escala' });
  }
};

export const getEscalasByFuncionario = async (req: AuthRequest, res: Response) => {
  try {
    const { funcionarioId } = req.params;

    // Funcionários só podem ver suas próprias escalas
    if (req.userType === 'funcionario' && req.userId !== funcionarioId) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    const result = await pool.query(
      `SELECT e.*, u.nome as funcionario_nome
       FROM escalas e
       JOIN usuarios u ON e.funcionario_id = u.id
       WHERE e.funcionario_id = $1
       ORDER BY e.data DESC, e.horario_inicio`,
      [funcionarioId]
    );

    res.json({ escalas: result.rows });
  } catch (error) {
    console.error('Get escalas by funcionario error:', error);
    res.status(500).json({ message: 'Erro ao listar escalas' });
  }
};

export const getEscalasByPeriodo = async (req: AuthRequest, res: Response) => {
  try {
    const { dataInicio, dataFim } = req.query;

    if (!dataInicio || !dataFim) {
      return res.status(400).json({ message: 'dataInicio e dataFim são obrigatórios' });
    }

    let query = `
      SELECT e.*, u.nome as funcionario_nome
      FROM escalas e
      JOIN usuarios u ON e.funcionario_id = u.id
      WHERE e.data BETWEEN $1 AND $2
    `;
    const params: any[] = [dataInicio, dataFim];

    // Funcionários só veem suas próprias escalas
    if (req.userType === 'funcionario') {
      query += ' AND e.funcionario_id = $3';
      params.push(req.userId);
    }

    query += ' ORDER BY e.data, e.horario_inicio';

    const result = await pool.query(query, params);
    res.json({ escalas: result.rows });
  } catch (error) {
    console.error('Get escalas by periodo error:', error);
    res.status(500).json({ message: 'Erro ao listar escalas' });
  }
};

export const updateEscala = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = updateEscalaSchema.parse(req.body);

    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.keys(data).forEach((key) => {
      updates.push(`${key} = $${paramCount}`);
      values.push(data[key as keyof typeof data]);
      paramCount++;
    });

    if (updates.length === 0) {
      return res.status(400).json({ message: 'Nenhum campo para atualizar' });
    }

    updates.push('atualizado_em = CURRENT_TIMESTAMP');
    values.push(id);

    const result = await pool.query(
      `UPDATE escalas SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Escala não encontrada' });
    }

    res.json({ escala: result.rows[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    console.error('Update escala error:', error);
    res.status(500).json({ message: 'Erro ao atualizar escala' });
  }
};

export const deleteEscala = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM escalas WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Escala não encontrada' });
    }

    res.json({ message: 'Escala deletada com sucesso' });
  } catch (error) {
    console.error('Delete escala error:', error);
    res.status(500).json({ message: 'Erro ao deletar escala' });
  }
};

