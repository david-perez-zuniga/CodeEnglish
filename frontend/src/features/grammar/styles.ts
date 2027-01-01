import styled, { keyframes } from 'styled-components';
import { MainContent, TopBar } from '../../components/StudyShared';
import type { GrammarDifficulty, SentenceKind } from './types';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
`;

// En móvil la barra superior de la app ya muestra el botón de volver: este
// header de página queda solo con el título del tema centrado y en una línea.
export const GrammarTopBar = styled(TopBar)`
  @media (max-width: 768px) {
    padding: 0.35rem 0.85rem 0.15rem;
    gap: 0.35rem;
    justify-content: center;

    > button {
      display: none;
    }

    /* Oculta el Spacer de 100px */
    > div:last-child {
      display: none;
    }

    > div {
      flex: 1;
      min-width: 0;
      justify-content: center;
      gap: 0.35rem;
      font-size: 1.05rem;
      font-weight: 800;
      white-space: nowrap;
      overflow: hidden;

      svg {
        flex-shrink: 0;
        width: 18px;
        height: 18px;
      }

      span {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }
`;

export const GrammarHubTopBar = styled(GrammarTopBar)`
  @media (max-width: 768px) {
    display: none;
  }
`;

export const GrammarContent = styled.div`
  width: 100%;
  max-width: 900px;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  animation: ${fadeIn} 0.35s ease-out;
  padding-bottom: 3rem;
`;

/* ---------- Hub: temas por dificultad ---------- */
export const DifficultySection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
`;

export const DifficultyHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

export const DifficultyBadge = styled.span<{ $difficulty: GrammarDifficulty }>`
  padding: 0.3rem 0.85rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: white;
  background: ${({ $difficulty }) =>
    $difficulty === 'basic'
      ? 'linear-gradient(135deg, #22d3ee, #6366f1)'
      : $difficulty === 'intermediate'
        ? 'linear-gradient(135deg, #a855f7, #ec4899)'
        : 'linear-gradient(135deg, #f97316, #e11d48)'};
`;

export const DifficultyTitle = styled.h2`
  margin: 0;
  font-size: 1.35rem;
  font-weight: 800;
  color: white;
`;

export const DifficultySubtitle = styled.p`
  margin: 0;
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.6);
`;

export const TopicGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
`;

export const TopicCard = styled.button`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.45rem;
  padding: 1.1rem 1.2rem;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(168, 85, 247, 0.25);
  text-align: left;
  cursor: pointer;
  transition: all 0.2s ease;
  color: white;

  &:hover {
    border-color: rgba(168, 85, 247, 0.6);
    box-shadow: 0 0 24px -10px rgba(168, 85, 247, 0.8);
    transform: translateY(-2px);
  }
`;

export const TopicCardTop = styled.div`
  width: 100%;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
`;

export const TopicCardTitle = styled.h3`
  margin: 0;
  font-size: 1.02rem;
  font-weight: 800;
  color: white;
`;

export const TopicCardSubtitle = styled.p`
  margin: 0;
  font-size: 0.84rem;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.4;
`;

export const TopicMeta = styled.span`
  font-size: 0.8rem;
  font-weight: 700;
  color: #c084fc;
`;

export const TopicDoneBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #6ee7b7;
  background: rgba(52, 211, 153, 0.12);
  border: 1px solid rgba(52, 211, 153, 0.35);
`;

export const LevelDots = styled.div`
  display: flex;
  gap: 0.35rem;
  margin-top: 0.2rem;
`;

export const LevelDot = styled.span<{ $done: boolean }>`
  width: 22px;
  height: 6px;
  border-radius: 999px;
  background: ${({ $done }) =>
    $done ? 'linear-gradient(90deg, #6366f1, #a855f7)' : 'rgba(255, 255, 255, 0.12)'};
`;

/* ---------- Vista de un tema ---------- */
export const TopicHeaderCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 1.25rem 1.4rem;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(168, 85, 247, 0.25);

  @media (max-width: 768px) {
    align-items: center;
    text-align: center;
    gap: 0.3rem;
    padding: 0.7rem 0.9rem;
  }
`;

export const TopicHeaderTitle = styled.h2`
  margin: 0;
  font-size: 1.5rem;
  font-weight: 800;
  color: white;

  /* En móvil el título ya se muestra en GrammarTopBar */
  @media (max-width: 768px) {
    display: none;
  }
`;

export const TopicHeaderSubtitle = styled.p`
  margin: 0;
  font-size: 0.92rem;
  color: rgba(255, 255, 255, 0.65);

  @media (max-width: 768px) {
    font-size: 0.82rem;
    line-height: 1.35;
  }
`;

export const LevelStepper = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.6rem;

  @media (max-width: 820px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const LevelStepButton = styled.button<{
  $active: boolean;
  $done: boolean;
  $locked: boolean;
}>`
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.7rem 0.75rem;
  border-radius: 14px;
  text-align: left;
  cursor: ${({ $locked }) => ($locked ? 'not-allowed' : 'pointer')};
  border: 1px solid
    ${({ $active, $done }) =>
      $active
        ? 'rgba(168, 85, 247, 0.85)'
        : $done
          ? 'rgba(52, 211, 153, 0.4)'
          : 'rgba(255, 255, 255, 0.1)'};
  background: ${({ $active, $done }) =>
    $active
      ? 'rgba(168, 85, 247, 0.18)'
      : $done
        ? 'rgba(52, 211, 153, 0.08)'
        : 'rgba(255, 255, 255, 0.03)'};
  opacity: ${({ $locked }) => ($locked ? 0.45 : 1)};
  transition: all 0.2s ease;

  &:hover:not(:disabled) {
    border-color: rgba(168, 85, 247, 0.7);
  }
`;

export const LevelStepNumber = styled.span<{ $done: boolean }>`
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 800;
  color: ${({ $done }) => ($done ? '#0f172a' : 'white')};
  background: ${({ $done }) =>
    $done ? 'linear-gradient(135deg, #34d399, #6ee7b7)' : 'linear-gradient(135deg, #6366f1, #a855f7)'};
`;

export const LevelStepText = styled.span`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;

  strong {
    font-size: 0.82rem;
    font-weight: 700;
    color: white;
    overflow-wrap: anywhere;
  }

  span {
    font-size: 0.7rem;
    color: rgba(255, 255, 255, 0.55);
  }
`;

export const LevelPanel = styled.section`
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  padding: 1.4rem;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  animation: ${fadeIn} 0.3s ease-out;
`;

export const LevelHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
`;

export const LevelTitle = styled.h3`
  margin: 0;
  font-size: 1.15rem;
  font-weight: 800;
  color: #e9d5ff;
`;

export const LevelInstruction = styled.p`
  margin: 0;
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.65);
  line-height: 1.5;
`;

/* ---------- Nivel 1: tarjetas de sintaxis ---------- */
export const SyntaxCard = styled.article`
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  padding: 1.25rem;
  border-radius: 18px;
  background: rgba(99, 102, 241, 0.07);
  border: 1px solid rgba(168, 85, 247, 0.3);
`;

export const SyntaxCardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
`;

export const KindBadge = styled.span<{ $kind: SentenceKind }>`
  padding: 0.28rem 0.75rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: white;
  background: ${({ $kind }) =>
    $kind === 'positive'
      ? 'linear-gradient(135deg, #34d399, #22d3ee)'
      : $kind === 'negative'
        ? 'linear-gradient(135deg, #f97316, #e11d48)'
        : 'linear-gradient(135deg, #6366f1, #a855f7)'};
`;

export const SyntaxRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
`;

export const SyntaxLabel = styled.span`
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.5);
`;

export const SyntaxText = styled.p`
  margin: 0;
  font-size: 0.92rem;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.5;
`;

export const FormulaBox = styled.p`
  margin: 0;
  padding: 0.85rem 1rem;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.22), rgba(168, 85, 247, 0.22));
  border: 1px solid rgba(168, 85, 247, 0.45);
  color: #f5d0fe;
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.45;
  box-shadow: 0 0 22px -12px rgba(168, 85, 247, 0.9);
`;

export const ExampleList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const ExampleRow = styled.li`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.7rem 0.85rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.07);
`;

export const ExampleTextWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
`;

export const ExampleEn = styled.span`
  font-size: 0.95rem;
  font-weight: 700;
  color: white;
`;

export const ExampleEs = styled.span`
  font-size: 0.82rem;
  color: rgba(255, 255, 255, 0.55);
`;

export const AudioIconButton = styled.button`
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(99, 102, 241, 0.2);
  border: 1px solid rgba(99, 102, 241, 0.4);
  color: #a855f7;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover:not(:disabled) {
    background: rgba(99, 102, 241, 0.35);
    transform: scale(1.06);
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export const AudioHint = styled.p`
  margin: 0;
  font-size: 0.8rem;
  color: #fbbf24;
`;

export const LockedCard = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.2rem;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px dashed rgba(255, 255, 255, 0.14);
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.88rem;
`;

export const PracticeBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  margin-top: 0.35rem;
  padding: 1rem;
  border-radius: 14px;
  background: rgba(15, 15, 26, 0.55);
  border: 1px solid rgba(168, 85, 247, 0.25);
`;

export const PracticeTitle = styled.p`
  margin: 0;
  font-size: 0.85rem;
  font-weight: 700;
  color: #d8b4fe;
`;

export const PracticePrompt = styled.p`
  margin: 0;
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.6);
`;

export const AnswerArea = styled.div`
  min-height: 52px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
  padding: 0.6rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(168, 85, 247, 0.3);
`;

export const AnswerPlaceholder = styled.span`
  font-size: 0.82rem;
  color: rgba(255, 255, 255, 0.35);
`;

export const WordBank = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
`;

export const WordChip = styled.button<{ $placed?: boolean }>`
  padding: 0.42rem 0.7rem;
  border-radius: 10px;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
  color: ${({ $placed }) => ($placed ? '#f5d0fe' : 'white')};
  background: ${({ $placed }) =>
    $placed ? 'rgba(168, 85, 247, 0.25)' : 'rgba(255, 255, 255, 0.07)'};
  border: 1px solid
    ${({ $placed }) => ($placed ? 'rgba(168, 85, 247, 0.55)' : 'rgba(255, 255, 255, 0.14)')};

  &:hover:not(:disabled) {
    border-color: rgba(168, 85, 247, 0.8);
  }

  &:disabled {
    cursor: default;
  }
`;

export const ActionsRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  width: 100%;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    gap: 0.6rem;

    > button {
      width: 100%;
      justify-content: center;
    }
  }
`;

/* ---------- Niveles 2 y 3: traducción ---------- */
export const QuestionCounter = styled.span`
  font-size: 0.8rem;
  font-weight: 700;
  color: #c084fc;
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;

export const PromptBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  padding: 1rem 1.1rem;
  border-radius: 14px;
  background: rgba(99, 102, 241, 0.12);
  border: 1px solid rgba(99, 102, 241, 0.35);
`;

export const PromptLabel = styled.span`
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.55);
`;

export const PromptSentence = styled.p`
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: white;
  line-height: 1.4;
`;

export const TranslationInput = styled.textarea`
  width: 100%;
  min-height: 82px;
  resize: vertical;
  padding: 0.85rem 1rem;
  border-radius: 12px;
  background: rgba(15, 15, 26, 0.7);
  border: 1px solid rgba(168, 85, 247, 0.35);
  color: white;
  font-size: 0.98rem;
  font-family: inherit;
  line-height: 1.45;

  &:focus {
    outline: none;
    border-color: #a855f7;
    box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.2);
  }

  &:disabled {
    opacity: 0.75;
  }
`;

export const InputHint = styled.p`
  margin: 0;
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.45);
`;

export const FeedbackSuccess = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.8rem 1rem;
  border-radius: 12px;
  background: rgba(52, 211, 153, 0.1);
  border: 1px solid rgba(52, 211, 153, 0.35);
  color: #6ee7b7;
  font-size: 0.9rem;
  font-weight: 600;
`;

export const FeedbackError = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.8rem 1rem;
  border-radius: 12px;
  background: rgba(248, 113, 113, 0.1);
  border: 1px solid rgba(248, 113, 113, 0.35);
  color: #fca5a5;
  font-size: 0.9rem;
  font-weight: 600;
`;

export const ReferenceBox = styled.p`
  margin: 0;
  padding: 0.8rem 1rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.45;

  strong {
    color: #f5d0fe;
  }
`;

/* ---------- Nivel 4: producción libre ---------- */
export const SentenceField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

export const SentenceFieldHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

export const SentenceLabel = styled.span`
  font-size: 0.9rem;
  font-weight: 700;
  color: #e9d5ff;
`;

export const WordCounter = styled.span<{ $ok: boolean }>`
  font-size: 0.78rem;
  font-weight: 700;
  color: ${({ $ok }) => ($ok ? '#6ee7b7' : '#fbbf24')};
`;

export const SentenceFeedbackList = styled.ul`
  list-style: none;
  margin: 0.15rem 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;

  li {
    font-size: 0.82rem;
    color: #fca5a5;
    line-height: 1.4;
  }
`;

export const RulesHintBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 0.9rem 1rem;
  border-radius: 12px;
  background: rgba(168, 85, 247, 0.08);
  border: 1px solid rgba(168, 85, 247, 0.25);
  font-size: 0.84rem;
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.5;

  strong {
    color: #f5d0fe;
  }
`;

export const ErrorList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0.8rem 1rem;
  border-radius: 12px;
  background: rgba(248, 113, 113, 0.08);
  border: 1px solid rgba(248, 113, 113, 0.3);
  display: flex;
  flex-direction: column;
  gap: 0.3rem;

  li {
    font-size: 0.86rem;
    color: #fca5a5;
    line-height: 1.4;
  }
`;

/* ---------- Tema completado ---------- */
export const CompletionMain = styled(MainContent)`
  @media (max-width: 768px) {
    justify-content: center;
    min-height: calc(
      100dvh - 56px - 62px - env(safe-area-inset-top) - env(safe-area-inset-bottom)
    );
    padding: 0.75rem 1rem 1.25rem;
    box-sizing: border-box;
  }
`;

export const CompletionCard = styled.div`
  width: 100%;
  max-width: 640px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.75rem;
  padding: 2.25rem 1.75rem;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(52, 211, 153, 0.35);
  box-shadow: 0 0 42px -20px rgba(52, 211, 153, 0.8);

  @media (max-width: 768px) {
    padding: 1.5rem 1.1rem;
  }
`;

export const CompletionIcon = styled.div`
  width: 68px;
  height: 68px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #6ee7b7;
  background: rgba(52, 211, 153, 0.14);
  border: 1px solid rgba(52, 211, 153, 0.4);
`;

export const CompletionTitle = styled.h2`
  margin: 0;
  font-size: 1.6rem;
  font-weight: 800;
  color: white;

  @media (max-width: 768px) {
    font-size: 1.3rem;
  }
`;

export const CompletionText = styled.p`
  margin: 0;
  max-width: 460px;
  font-size: 0.92rem;
  color: rgba(255, 255, 255, 0.65);
  line-height: 1.5;
`;
