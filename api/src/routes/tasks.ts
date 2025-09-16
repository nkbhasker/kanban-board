import { Router, Response } from 'express';
import { body, validationResult, param, query } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { auth } from '../middleware/auth';
import { AuthRequest, CreateTaskRequestPayload, UpdateTaskRequestPayload, ApiResponse } from '../types';
import logger from '../utils/logger';

const router = Router();
const prisma = new PrismaClient();

// Get all tasks for a specific board
router.get('/board/:boardId', [
  auth,
  param('boardId').isString().withMessage('Board ID must be a string'),
  query('status').optional().isIn(['TODO', 'IN_PROGRESS', 'COMPLETED']).withMessage('Invalid status'),
  query('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH']).withMessage('Invalid priority')
], async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error: errors.array()
      });
    }

    const { boardId } = req.params;
    const { status, priority } = req.query;

    // Verify board belongs to user
    const board = await prisma.board.findFirst({
      where: {
        id: boardId,
      }
    });

    if (!board) {
      return res.status(404).json({
        success: false,
        message: 'Board not found'
      });
    }

    const where: any = {
      boardId
    };

    if (status) {
      where.status = status;
    }

    if (priority) {
      where.priority = priority;
    }

    const tasks = await prisma.task.findMany({
      where,
      orderBy: [
        { position: 'asc' },
        { createdAt: 'desc' }
      ]
    });

    const response: ApiResponse = {
      success: true,
      message: 'Tasks retrieved successfully',
      data: tasks
    };

    return res.json(response);
  } catch (error) {
    console.error('Get tasks error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching tasks'
    });
  }
});

// Get single task
router.get('/:id', [
  auth,
  param('id').isString().withMessage('Task ID must be a string')
], async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error: errors.array()
      });
    }

    const { id } = req.params;

    const task = await prisma.task.findFirst({
      where: {
        id,
      },
      include: {
        board: true
      }
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    const response: ApiResponse = {
      success: true,
      message: 'Task retrieved successfully',
      data: task
    };

    return res.json(response);
  } catch (error) {
    console.error('Get task error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching task'
    });
  }
});

// Create new task
router.post('/', [
  auth,
  body('boardId').isString().withMessage('Board ID is required'),
  body('title').trim().isLength({ min: 1, max: 100 }).withMessage('Title must be between 1 and 100 characters'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  body('status').optional().isIn(['TODO', 'IN_PROGRESS', 'COMPLETED']).withMessage('Invalid status'),
  body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH']).withMessage('Invalid priority'),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('Invalid due date format'),
  body('position').optional().isInt({ min: 0 }).withMessage('Position must be a non-negative integer')
], async (req: AuthRequest, res: Response) => {
  try {
    logger.info('Creating new task', {
      userId: req.user!.id,
      boardId: req.body.boardId,
      taskTitle: req.body.title
    });

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      logger.warn('Task creation validation failed', {
        userId: req.user!.id,
        errors: errors.array()
      });
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error: errors.array()
      });
    }

    const { boardId, title, description, status, priority, dueDate, position }: CreateTaskRequestPayload & { boardId: string } = req.body;

    // Verify board belongs to user
    const board = await prisma.board.findFirst({
      where: {
        id: boardId,
      }
    });

    if (!board) {
      return res.status(404).json({
        success: false,
        message: 'Board not found'
      });
    }

    // Get the next position if not provided
    let taskPosition = position;
    if (taskPosition === undefined) {
      const lastTask = await prisma.task.findFirst({
        where: { boardId },
        orderBy: { position: 'desc' }
      });
      taskPosition = lastTask ? lastTask.position + 1 : 0;
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        status: status || 'TODO',
        priority: priority || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null,
        position: taskPosition,
        boardId
      }
    });

    const response: ApiResponse = {
      success: true,
      message: 'Task created successfully',
      data: task
    };

    return res.status(201).json(response);
  } catch (error) {
    console.error('Create task error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while creating task'
    });
  }
});

// Update task
router.put('/:id', [
  auth,
  param('id').isString().withMessage('Task ID must be a string'),
  body('title').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Title must be between 1 and 100 characters'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  body('status').optional().isIn(['TODO', 'IN_PROGRESS', 'COMPLETED']).withMessage('Invalid status'),
  body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH']).withMessage('Invalid priority'),
  body('dueDate').optional().isISO8601().withMessage('Invalid due date format'),
  body('position').optional().isInt({ min: 0 }).withMessage('Position must be a non-negative integer')
], async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error: errors.array()
      });
    }

    const { id } = req.params;
    const { title, description, status, priority, dueDate, position }: UpdateTaskRequestPayload = req.body;

    // Check if task exists and belongs to user's board
    const existingTask = await prisma.task.findFirst({
      where: {
        id,
      }
    });

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (priority !== undefined) updateData.priority = priority;
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
    if (position !== undefined) updateData.position = position;

    const task = await prisma.task.update({
      where: { id },
      data: updateData
    });

    const response: ApiResponse = {
      success: true,
      message: 'Task updated successfully',
      data: task
    };

    return res.json(response);
  } catch (error) {
    console.error('Update task error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while updating task'
    });
  }
});

// Update task positions (for drag and drop)
router.put('/reorder', [
  auth,
  body('tasks').isArray().withMessage('Tasks must be an array'),
  body('tasks.*.id').isString().withMessage('Task ID must be a string'),
  body('tasks.*.position').isInt({ min: 0 }).withMessage('Position must be a non-negative integer')
], async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error: errors.array()
      });
    }

    const { tasks } = req.body;

    // Update all task positions in a transaction
    await prisma.$transaction(
      tasks.map((task: { id: string; position: number }) =>
        prisma.task.updateMany({
          where: {
            id: task.id,
          },
          data: {
            position: task.position
          }
        })
      )
    );

    const response: ApiResponse = {
      success: true,
      message: 'Task positions updated successfully'
    };

    return res.json(response);
  } catch (error) {
    console.error('Reorder tasks error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while reordering tasks'
    });
  }
});

// Delete task
router.delete('/:id', [
  auth,
  param('id').isString().withMessage('Task ID must be a string')
], async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error: errors.array()
      });
    }

    const { id } = req.params;

    // Check if task exists and belongs to user's board
    const existingTask = await prisma.task.findFirst({
      where: {
        id,
      }
    });

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    await prisma.task.delete({
      where: { id }
    });

    const response: ApiResponse = {
      success: true,
      message: 'Task deleted successfully'
    };

    return res.json(response);
  } catch (error) {
    console.error('Delete task error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting task'
    });
  }
});

export default router;