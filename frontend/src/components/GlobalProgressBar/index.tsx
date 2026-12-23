import styled from 'styled-components';

const Wrapper = styled.div`
  width: 100%;
  max-width: 520px;
  margin: 0 auto 1.5rem;
`;

const Track = styled.div`
  position: relative;
  width: 100%;
  height: 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  overflow: hidden;
`;

const LearningFill = styled.div<{ $percentage: number }>`
  position: absolute;
  inset: 0 auto 0 0;
  width: ${({ $percentage }) => Math.min(100, Math.max(0, $percentage))}%;
  background: linear-gradient(90deg, #3b0f6b, #5b21b6);
  border-radius: 999px;
  transition: width 0.4s ease;
`;

const MasteredFill = styled.div<{ $percentage: number }>`
  position: absolute;
  inset: 0 auto 0 0;
  width: ${({ $percentage }) => Math.min(100, Math.max(0, $percentage))}%;
  background: linear-gradient(90deg, #a855f7, #d946ef, #c084fc);
  box-shadow: 0 0 12px rgba(168, 85, 247, 0.8);
  border-radius: 999px;
  transition: width 0.4s ease;
`;

const Label = styled.p`
  margin: 0.6rem 0 0;
  text-align: center;
  font-size: 0.95rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.85);
`;

const SubLabel = styled.p`
  margin: 0.15rem 0 0;
  text-align: center;
  font-size: 0.8rem;
  font-weight: 500;
  color: #c084fc;
`;

export interface GlobalProgressBarProps {
  totalWords: number;
  masteredCount: number;
  learningCount?: number;
  learningPercentage: number;
  masteredPercentage: number;
}

export const GlobalProgressBar = ({
  totalWords,
  masteredCount,
  learningCount = 0,
  learningPercentage,
  masteredPercentage,
}: GlobalProgressBarProps) => {
  const totalPercentage = Math.min(100, learningPercentage + masteredPercentage);
  // Practicadas = en progreso + dominadas: se mueve desde el primer acierto
  // (flashcards deja la palabra en nivel 1 / "in progress").
  const practicedCount = masteredCount + learningCount;

  return (
    <Wrapper>
      <Track
        role="progressbar"
        aria-label="Module progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(totalPercentage)}
      >
        <LearningFill $percentage={totalPercentage} />
        <MasteredFill $percentage={masteredPercentage} />
      </Track>
      <Label>
        {practicedCount} / {totalWords} words practiced
      </Label>
      <SubLabel>
        {masteredCount} mastered · {learningCount} in progress
      </SubLabel>
    </Wrapper>
  );
};
