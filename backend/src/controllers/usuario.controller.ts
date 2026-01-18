import { Response } from 'express';
import { pool } from '../database/connection';
import { AuthRequest } from '../types';
import { z } from 'zod';

const updateUsuarioSchema = z.object({
  nome: z.string().min(3).optional(),
  email: z.string().email().optional(),
  cargo: z.string().min(2).optional(),
  departamento: z.string().optional(),
  taxa_hora_extra: z.number().optional(),
  ativo: z.boolean().optional(),
});

export const getUsuarios = async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT id, nome, email, tipo, cargo, departamento, taxa_hora_extra, ativo, criado_em FROM usuarios ORDER BY nome'
    );
    res.json({ usuarios: result.rows });
  } catch (error) {
    console.error('Get usuarios error:', error);
    res.status(500).json({ message: 'Erro ao listar usuários' });
  }
};

export const getUsuarioById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Funcionários só podem ver seu próprio perfil
    if (req.userType === 'funcionario' && req.userId !== id) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    const result = await pool.query(
      'SELECT id, nome, email, tipo, cargo, departamento, taxa_hora_extra, ativo, criado_em FROM usuarios WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    res.json({ usuario: result.rows[0] });
  } catch (error) {
    console.error('Get usuario error:', error);
    res.status(500).json({ message: 'Erro ao obter usuário' });
  }
};

export const updateUsuario = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = updateUsuarioSchema.parse(req.body);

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

    updates.push(`atualizado_em = CURRENT_TIMESTAMP`);
    values.push(id);

    const result = await pool.query(
      `UPDATE usuarios SET ${updates.join(', ')} WHERE id = $${paramCount}
       RETURNING id, nome, email, tipo, cargo, departamento, taxa_hora_extra, ativo`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    res.json({ usuario: result.rows[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    console.error('Update usuario error:', error);
    res.status(500).json({ message: 'Erro ao atualizar usuário' });
  }
};

export const deleteUsuario = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    if (req.userId === id) {
      return res.status(400).json({ message: 'Não é possível deletar seu próprio usuário' });
    }

    const result = await pool.query('DELETE FROM usuarios WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    res.json({ message: 'Usuário deletado com sucesso' });
  } catch (error) {
    console.error('Delete usuario error:', error);
    res.status(500).json({ message: 'Erro ao deletar usuário' });
  }
};

