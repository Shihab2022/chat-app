import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import sendResponse from '../../../utils/sentResponce';
import { AiTranslationServices } from './ai.translation.service';
import { AiSummaryServices } from './ai.summary.service';
import { AiRewriteServices } from './ai.rewrite.service';

const translateMessage = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await AiTranslationServices.translateMessage(req.body, req.user);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Message translated successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getTranslationPreference = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await AiTranslationServices.getTranslationPreference(
      req.query as any,
      req.user,
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Translation preference retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateTranslationPreference = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await AiTranslationServices.updateTranslationPreference(
      req.body,
      req.user,
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Translation preference updated successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const summarizeConversation = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await AiSummaryServices.summarizeConversation(req.body, req.user);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Conversation summarized successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const rewriteDraft = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await AiRewriteServices.rewriteDraft(req.body, req.user);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Message draft rewritten successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const AiController = {
  translateMessage,
  getTranslationPreference,
  updateTranslationPreference,
  summarizeConversation,
  rewriteDraft,
};
