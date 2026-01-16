import { databaseClient } from './DatabaseClient';
import type { UserInsight } from '@/shared/types/database';

export class PatternDetector {
  async analyzeAndSave(userId: number): Promise<UserInsight[]> {
    return databaseClient.analyzeInsights(userId);
  }
}

export const patternDetector = new PatternDetector();
