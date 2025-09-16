import { Router, Response } from 'express';
import { body, validationResult, param } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { auth } from '../middleware/auth';
import { AuthRequest, CreateBoardRequestPayload, UpdateBoardRequestPayload, ApiResponse, BoardWithTasks } from '@/types';
import logger from '../utils/logger';

const router = Router();
const prisma = new PrismaClient();

// Get all boards for authenticated user
router.get('/', auth, async (req: AuthRequest, res: Response) => {
  try {
    logger.info('Fetching all boards for user', { userId: req.user!.id });

    const boards = await prisma.board.findMany({
      include: {
        tasks: {
          orderBy: {
            position: 'asc'
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    logger.info('Boards retrieved successfully', {
      userId: req.user!.id,
      boardCount: boards.length
    });

    const response: ApiResponse<BoardWithTasks[]> = {
      success: true,
      message: 'Boards retrieved successfully',
      data: boards
    };

    return res.json(response);
  } catch (error) {
    logger.error('Get boards error:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      userId: req.user!.id
    });
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching boards'
    });
  }
});

// Get single board with tasks
router.get('/:id', [
  auth,
  param('id').isString().withMessage('Board ID must be a string')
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

    const board = await prisma.board.findFirst({
      where: {
        id,
      },
      include: {
        tasks: {
          orderBy: {
            position: 'asc'
          }
        }
      }
    });

    if (!board) {
      return res.status(404).json({
        success: false,
        message: 'Board not found'
      });
    }

    const response: ApiResponse<BoardWithTasks> = {
      success: true,
      message: 'Board retrieved successfully',
      data: board
    };

    return res.json(response);
  } catch (error) {
    console.error('Get board error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching board'
    });
  }
});

// Create new board
router.post('/', [
  auth,
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Board name must be between 1 and 100 characters'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
], async (req: AuthRequest, res: Response) => {
  try {
    logger.info('Creating new board', {
      userId: req.user!.id,
      boardName: req.body.name
    });

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      logger.warn('Board creation validation failed', {
        userId: req.user!.id,
        errors: errors.array()
      });
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error: errors.array()
      });
    }

    const { name, description }: CreateBoardRequestPayload = req.body;

    logger.info('Creating new board', { name, description, userId: req.user!.id });
    const board = await prisma.board.create({
      data: {
        name,
        description,
      },
      include: {
        tasks: true
      }
    });

    logger.info('Board created successfully', {
      userId: req.user!.id,
      boardId: board.id,
      boardName: board.name
    });

    const response: ApiResponse<BoardWithTasks> = {
      success: true,
      message: 'Board created successfully',
      data: board
    };

    return res.status(201).json(response);
  } catch (error) {
    logger.error('Create board error:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      userId: req.user!.id,
      boardName: req.body.name
    });
    return res.status(500).json({
      success: false,
      message: 'Server error while creating board'
    });
  }
});

// Update board
router.put('/:id', [
  auth,
  param('id').isString().withMessage('Board ID must be a string'),
  body('name').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Board name must be between 1 and 100 characters'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  body('color').optional().matches(/^#[0-9A-F]{6}$/i).withMessage('Color must be a valid hex color')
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
    const { name, description }: UpdateBoardRequestPayload = req.body;

    // Check if board exists and belongs to user
    const existingBoard = await prisma.board.findFirst({
      where: {
        id,
      }
    });

    if (!existingBoard) {
      return res.status(404).json({
        success: false,
        message: 'Board not found'
      });
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;

    const board = await prisma.board.update({
      where: { id },
      data: updateData,
      include: {
        tasks: {
          orderBy: {
            position: 'asc'
          }
        }
      }
    });

    const response: ApiResponse<BoardWithTasks> = {
      success: true,
      message: 'Board updated successfully',
      data: board
    };

    return res.json(response);
  } catch (error) {
    console.error('Update board error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while updating board'
    });
  }
});

// Delete board
router.delete('/:id', [
  auth,
  param('id').isString().withMessage('Board ID must be a string')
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

    // Check if board exists and belongs to user
    const existingBoard = await prisma.board.findFirst({
      where: {
        id,
      }
    });

    if (!existingBoard) {
      return res.status(404).json({
        success: false,
        message: 'Board not found'
      });
    }

    // Delete board (tasks will be deleted automatically due to cascade)
    await prisma.board.delete({
      where: { id }
    });

    const response: ApiResponse = {
      success: true,
      message: 'Board deleted successfully'
    };

    return res.json(response);
  } catch (error) {
    console.error('Delete board error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting board'
    });
  }
});

export default router;
