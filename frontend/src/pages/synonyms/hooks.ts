import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type {
  ViewState,
  StudyMode,
  SynonymPage,
  SynonymData,
  PageApiItem,
  SynonymApiItem,
} from './types';
import { API } from '../../utils/api';
import { buildQuizOptions } from '../../utils/quiz';

export const useSynonymsStudy = () => {
  const navigate = useNavigate();
  const [view, setView] = useState<ViewState>('selection');
  const [pagesData, setPagesData] = useState<SynonymPage[]>([]);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [studyMode, setStudyMode] = useState<StudyMode>('flashcards');
  const [isFlipped, setIsFlipped] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [allItems, setAllItems] = useState<SynonymData[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentSynonymMode, setCurrentSynonymMode] = useState<'english' | 'spanish'>('english');
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  useEffect(() => {
    const fetchPages = async () => {
      try {
        const response = await fetch(API.pages.byModule('synonyms'));
        if (response.ok) {
          const data: PageApiItem[] = await response.json();
          const mapped: SynonymPage[] = data
            .map((page) => ({
              id: page.id,
              pageNumber: page.page_number,
              subtitle: page.subtitle,
            }))
            .sort((a, b) => a.pageNumber - b.pageNumber);
          setPagesData(mapped);
        }
      } catch (error) {
        console.error('Error fetching synonym pages:', error);
      }
    };
    fetchPages();
  }, []);

  const currentItem = allItems[currentIndex];
  const totalItems = allItems.length;

  const writingAnswer = currentSynonymMode === 'english'
    ? currentItem?.word ?? ''
    : currentItem?.synonym ?? '';

  const askEnglish = currentSynonymMode === 'english';
  const prompt = askEnglish ? currentItem?.word ?? '' : currentItem?.synonym ?? '';
  const promptLabel = askEnglish ? 'English → Spanish' : 'Spanish → English';
  const quiz = useMemo(
    () => currentItem
      ? buildQuizOptions(
          { id: 'correct', label: askEnglish ? currentItem.synonym : currentItem.word },
          allItems.map((it, i) => ({
            id: `opt-${i}`,
            label: askEnglish ? it.synonym : it.word,
          }))
        )
      : null,
    [currentItem, allItems, askEnglish]
  );

  const handleBack = () => {
    if (view === 'study') {
      setView('selection');
      setIsFlipped(false);
      setCurrentIndex(0);
      setSelectedOptionId(null);
      setAllItems([]);
    } else {
      navigate('/dashboard');
    }
  };

  const togglePageSelection = (pageId: number) => {
    setSelectedPages(prev =>
      prev.includes(pageId) ? prev.filter(id => id !== pageId) : [...prev, pageId]
    );
  };

  const handleStartStudy = async () => {
    if (selectedPages.length === 0) return;

    setLoading(true);
    try {
      const synonyms: SynonymData[] = [];
      for (const pageId of selectedPages) {
        const response = await fetch(API.synonyms.byPage(pageId));
        if (response.ok) {
          const data: SynonymApiItem[] = await response.json();
          synonyms.push(
            ...data.map((item) => ({
              word: item.word,
              synonym: item.synonym,
            }))
          );
        }
      }
      setAllItems(synonyms);
      setView('study');
      setCurrentIndex(0);
      setIsFlipped(false);
      setSelectedOptionId(null);
      setCurrentSynonymMode(Math.random() < 0.5 ? 'english' : 'spanish');
    } catch (error) {
      console.error('Error fetching synonyms:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFlip = () => setIsFlipped(!isFlipped);

  const handleNext = () => {
    setSelectedOptionId(null);
    if (currentIndex < totalItems - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
      setCurrentSynonymMode(Math.random() < 0.5 ? 'english' : 'spanish');
    } else {
      navigate('/dashboard');
    }
  };

  const handleSelectOption = (optionId: string) => {
    setSelectedOptionId(optionId);
    setTimeout(() => {
      handleNext();
    }, 2000);
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleWritingAnswer = (_isCorrect: boolean, _isEnglish: boolean) => {
    setTimeout(() => {
      handleNext();
    }, 1500);
  };

  return {
    view, selectedPages, studyMode, isFlipped, currentIndex,
    totalItems, currentItem, currentSynonymMode, writingAnswer,
    prompt, promptLabel, quiz, selectedOptionId, handleSelectOption,
    handleBack, togglePageSelection, handleStartStudy, handleFlip,
    handleNext, handleWritingAnswer, setStudyMode, pagesData, loading
  };
};
