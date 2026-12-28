import type { GrammarDifficulty, GrammarTopic } from '../types';
import { ADVANCED_TOPICS } from './advanced';
import { BASIC_TOPICS } from './basic';
import { INTERMEDIATE_TOPICS } from './intermediate';

// Los temas se muestran en orden de dificultad: básico, intermedio y avanzado.
export const GRAMMAR_TOPICS: GrammarTopic[] = [
  ...BASIC_TOPICS,
  ...INTERMEDIATE_TOPICS,
  ...ADVANCED_TOPICS,
];

export const GRAMMAR_TOPIC_IDS = GRAMMAR_TOPICS.map((topic) => topic.id);

export const getGrammarTopic = (topicId: string): GrammarTopic | undefined =>
  GRAMMAR_TOPICS.find((topic) => topic.id === topicId);

export const getTopicsByDifficulty = (difficulty: GrammarDifficulty): GrammarTopic[] =>
  GRAMMAR_TOPICS.filter((topic) => topic.difficulty === difficulty);
