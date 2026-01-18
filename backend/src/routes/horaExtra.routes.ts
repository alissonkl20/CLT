import { Router } from 'express';
import {
  createHoraExtra,
  getHorasExtras,
  getHoraExtraById,
  updateHoraExtra,
  approveHoraExtra,
  getHorasExtrasByFuncionario,
  getHorasExtrasByPeriodo,
} from '../controllers/horaExtra.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * /api/horas-extras:
 *   post:
 *     summary: Criar solicitação de hora extra
 *     tags: [Horas Extras]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', createHoraExtra);

/**
 * @swagger
 * /api/horas-extras:
 *   get:
 *     summary: Listar horas extras
 *     tags: [Horas Extras]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', getHorasExtras);

/**
 * @swagger
 * /api/horas-extras/funcionario/{funcionarioId}:
 *   get:
 *     summary: Obter horas extras de um funcionário
 *     tags: [Horas Extras]
 *     security:
 *       - bearerAuth: []
 */
router.get('/funcionario/:funcionarioId', getHorasExtrasByFuncionario);

/**
 * @swagger
 * /api/horas-extras/periodo:
 *   get:
 *     summary: Obter horas extras por período
 *     tags: [Horas Extras]
 *     security:
 *       - bearerAuth: []
 */
router.get('/periodo', getHorasExtrasByPeriodo);

/**
 * @swagger
 * /api/horas-extras/{id}:
 *   get:
 *     summary: Obter hora extra por ID
 *     tags: [Horas Extras]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id', getHoraExtraById);

/**
 * @swagger
 * /api/horas-extras/{id}:
 *   put:
 *     summary: Atualizar hora extra
 *     tags: [Horas Extras]
 *     security:
 *       - bearerAuth: []
 */
router.put('/:id', updateHoraExtra);

/**
 * @swagger
 * /api/horas-extras/{id}/approve:
 *   post:
 *     summary: Aprovar/rejeitar hora extra (apenas admin)
 *     tags: [Horas Extras]
 *     security:
 *       - bearerAuth: []
 */
router.post('/:id/approve', requireAdmin, approveHoraExtra);

export default router;

