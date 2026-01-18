import { Router } from 'express';
import { getUsuarios, getUsuarioById, updateUsuario, deleteUsuario } from '../controllers/usuario.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * /api/usuarios:
 *   get:
 *     summary: Listar todos os usuários
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', requireAdmin, getUsuarios);

/**
 * @swagger
 * /api/usuarios/{id}:
 *   get:
 *     summary: Obter usuário por ID
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id', getUsuarioById);

/**
 * @swagger
 * /api/usuarios/{id}:
 *   put:
 *     summary: Atualizar usuário
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 */
router.put('/:id', requireAdmin, updateUsuario);

/**
 * @swagger
 * /api/usuarios/{id}:
 *   delete:
 *     summary: Deletar usuário
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', requireAdmin, deleteUsuario);

export default router;

