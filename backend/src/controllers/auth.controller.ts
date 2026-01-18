import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../database/connection';
import { AuthRequest, JWTPayload } from '../middleware/auth.middleware';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email(),
  senha: z.string().min(6),
});

const registerSchema = z.object({
  nome: z.string().min(3),
  email: z.string().email(),
  senha: z.string().min(6),
  tipo: z.enum(['admin', 'funcionario']),
  cargo: z.string().min(2),
  departamento: z.string().optional(),
  taxa_hora_extra: z.number().optional(),
});

export const login = async (req: Request, res: Response) => {
  try {
    const { email, senha } = loginSchema.parse(req.body);

    const result = await pool.query(
      'SELECT id, nome, email, senha, tipo, cargo, departamento, taxa_hora_extra, ativo FROM usuarios WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Credenciais inválidas' });
    }

    const user = result.rows[0];

    if (!user.ativo) {
      return res.status(401).json({ message: 'Usuário inativo' });
    }

    const isValidPassword = await bcrypt.compare(senha, user.senha);

    if (!isValidPassword) {
      return res.status(401).json({ message: 'Credenciais inválidas' });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        userType: user.tipo,
        email: user.email,
      } as JWTPayload,
      process.env.JWT_SECRET || 'secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    const { senha: _, ...userWithoutPassword } = user;

    res.json({
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    console.error('Login error:', error);
    res.status(500).json({ message: 'Erro ao fazer login' });
  }
};

export const register = async (req: AuthRequest, res: Response) => {
  try {
    // Apenas admin pode registrar novos usuários
    if (req.userType !== 'admin') {
      return res.status(403).json({ message: 'Apenas administradores podem registrar usuários' });
    }

    const data = registerSchema.parse(req.body);
    const hashedPassword = await bcrypt.hash(data.senha, 10);

    const result = await pool.query(
      `INSERT INTO usuarios (nome, email, senha, tipo, cargo, departamento, taxa_hora_extra)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, nome, email, tipo, cargo, departamento, taxa_hora_extra`,
      [
        data.nome,
        data.email,
        hashedPassword,
        data.tipo,
        data.cargo,
        data.departamento || null,
        data.taxa_hora_extra || null,
      ]
    );

    res.status(201).json({ user: result.rows[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Dados inválidos', errors: error.errors });
    }
    if ((error as any).code === '23505') {
      return res.status(409).json({ message: 'Email já cadastrado' });
    }
    console.error('Register error:', error);
    res.status(500).json({ message: 'Erro ao registrar usuário' });
  }
};

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT id, nome, email, tipo, cargo, departamento, taxa_hora_extra, criado_em FROM usuarios WHERE id = $1',
      [req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Erro ao obter perfil' });
  }
};

