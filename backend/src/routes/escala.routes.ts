import { Router } from 'express';
import {
  createEscala,
  getEscalas,
  getEscalaById,
  updateEscala,
  deleteEscala,
  getEscalasByFuncionario,
  getEscalasByPeriodo,
} from '../controllers/escala.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * /api/escalas:
 *   post:
 *     summary: Criar nova escala (apenas admin)
 *     tags: [Escalas]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', requireAdmin, createEscala);

/**
 * @swagger
 * /api/escalas:
 *   get:
 *     summary: Listar escalas
 *     tags: [Escalas]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', getEscalas);

/**
 * @swagger
 * /api/escalas/funcionario/{funcionarioId}:
 *   get:
 *     summary: Obter escalas de um funcionário
 *     tags: [Escalas]
 *     security:
 *       - bearerAuth: []
 */
router.get('/funcionario/:funcionarioId', getEscalasByFuncionario);

/**
 * @swagger
 * /api/escalas/periodo:
 *   get:
 *     summary: Obter escalas por período
 *     tags: [Escalas]
 *     security:
 *       - bearerAuth: []
 */
router.get('/periodo', getEscalasByPeriodo);

/**
 * @swagger
 * /api/escalas/{id}:
 *   get:
 *     summary: Obter escala por ID
 *     tags: [Escalas]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id', getEscalaById);

/**
 * @swagger
 * /api/escalas/{id}:
 *   put:
 *     summary: Atualizar escala (apenas admin)
 *     tags: [Escalas]
 *     security:
 *       - bearerAuth: []
 */
router.put('/:id', requireAdmin, updateEscala);

/**
 * @swagger
 * /api/escalas/{id}:
 *   delete:
 *     summary: Deletar escala (apenas admin)
 *     tags: [Escalas]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', requireAdmin, deleteEscala);

export default router;

