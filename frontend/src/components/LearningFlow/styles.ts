import styled from 'styled-components';

export const EntryActions = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  width: 100%;
  margin-top: 2rem;
`;

export const StateMessage = styled.p`
  font-size: 1.05rem;
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
  margin: 2rem 0;
`;

export const SummaryResult = styled.p`
  font-size: 1.5rem;
  font-weight: 700;
  color: white;
  margin: 1rem 0 2rem;
  text-align: center;
`;

export const SessionReview = styled.div`
  width: 100%;
  max-width: 520px;
  display: flex;
  flex-direction: column;
  margin-bottom: 1.75rem;
`;

export const SummaryActions = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
`;

export const SecondaryButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: 12px;
  background: rgba(168, 85, 247, 0.15);
  border: 1px solid rgba(168, 85, 247, 0.3);
  color: #c084fc;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(168, 85, 247, 0.25);
    color: white;
    transform: translateY(-2px);
  }
`;
