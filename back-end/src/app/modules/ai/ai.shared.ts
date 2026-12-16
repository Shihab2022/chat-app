import httpStatus from 'http-status';
import { GoogleGenAI } from '@google/genai';
import config from '../../config';
import AppError from '../../error/appError';

let geminiClient: GoogleGenAI | null = null;

export const getGeminiClient = (): GoogleGenAI => {
  const apiKey = config.gemini?.api_key;
  if (!apiKey) {
    throw new AppError(
      httpStatus.SERVICE_UNAVAILABLE,
      'Gemini AI is not configured. Set GEMINI_API_KEY in the server environment.',
    );
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey });
  }
  return geminiClient;
};

export const parseNumericId = (value: unknown): number | null => {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

export const stripMarkdownJsonFences = (rawText: string): string =>
  rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '');
