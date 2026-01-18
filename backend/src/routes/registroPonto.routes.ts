import { Router } from 'express';
import {
  createRegistroPonto,
  getRegistrosPonto,
  getRegistroPontoById,
  updateRegistroPonto,
  getRegistrosPontoByFuncionario,
  getRegistrosPontoByPeriodo,
} from '../controllers/registroPonto.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * /api/registros-ponto:
 *   post:
 *     summary: Criar registro de ponto
 *     tags: [Registros de Ponto]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', createRegistroPonto);

/**
 * @swagger
 * /api/registros-ponto:
 *   get:
 *     summary: Listar registros de ponto
 *     tags: [Registros de Ponto]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', getRegistrosPonto);

/**
 * @swagger
 * /api/registros-ponto/funcionario/{funcionarioId}:
 *   get:
 *     summary: Obter registros de ponto de um funcionário
 *     tags: [Registros de Ponto]
 *     security:
 *       - bearerAuth: []
 */
router.get('/funcionario/:funcionarioId', getRegistrosPontoByFuncionario);

/**
 * @swagger
 * /api/registros-ponto/periodo:
 *   get:
 *     summary: Obter registros de ponto por período
 *     tags: [Registros de Ponto]
 *     security:
 *       - bearerAuth: []
 */
router.get('/periodo', getRegistrosPontoByPeriodo);

/**
 * @swagger
 * /api/registros-ponto/{id}:
 *   get:
 *     summary: Obter registro de ponto por ID
 *     tags: [Registros de Ponto]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id', getRegistroPontoById);

/**
 * @swagger
 * /api/registros-ponto/{id}:
 *   put:
 *     summary: Atualizar registro de ponto
 *     tags: [Registros de Ponto]
 *     security:
 *       - bearerAuth: []
 */
router.put('/:id', updateRegistroPonto);

export default router;

