import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type {
  ViewState,
  StudyMode,
  SayingPage,
  SayingData,
  PageApiItem,
  SayingApiItem,
} from './types';
import { API } from '../../utils/api';
import { buildQuizOptions } from '../../utils/quiz';

export const useSayingsStudy = () => {
  const navigate = useNavigate();
  const [view, setView] = useState<ViewState>('selection');
  const [pagesData, setPagesData] = useState<SayingPage[]>([]);
  const [allSayings, setAllSayings] = useState<SayingData[]>([]);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [studyMode, setStudyMode] = useState<StudyMode>('flashcards');
  const [revealed, setRevealed] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loadingPages, setLoadingPages] = useState(true);
  const [loadingItems, setLoadingItems] = useState(false);
  const [currentSayingMode, setCurrentSayingMode] = useState<'english' | 'spanish'>('english');
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  useEffect(() => {
    const fetchPages = async () => {
      try {
        const response = await fetch(API.pages.byModule('sayings'));
        if (response.ok) {
          const data: PageApiItem[] = await response.json();
          const mapped: SayingPage[] = data
            .map((page) => ({
              id: page.id,
              pageNumber: page.page_number,
              subtitle: page.subtitle,
            }))
            .sort((a, b) => a.pageNumber - b.pageNumber);
          setPagesData(mapped);
        }
      } catch (error) {
        console.error('Error fetching saying pages:', error);
      } finally {
        setLoadingPages(false);
      }
    };
    fetchPages();
  }, []);

  const currentItem = allSayings[currentIndex];
  const totalItems = allSayings.length;

  const writingAnswer = currentSayingMode === 'english'
    ? currentItem?.saying ?? ''
    : currentItem?.meaning ?? '';

  const askEnglish = currentSayingMode === 'english';
  const prompt = currentItem
    ? (askEnglish ? currentItem.saying : currentItem.meaning)
    : '';
  const promptLabel = askEnglish ? 'English → Spanish' : 'Spanish → English';

  const quiz = useMemo(() => {
    if (!currentItem) return undefined;
    return buildQuizOptions(
      { id: 'correct', label: askEnglish ? currentItem.meaning : currentItem.saying },
      allSayings.map((it, i) => ({
        id: `opt-${i}`,
        label: askEnglish ? it.meaning : it.saying,
      })),
    );
  }, [allSayings, askEnglish, currentItem]);

  const handleBack = () => {
    setSelectedOptionId(null);
    if (view === 'study') {
      setView('selection');
      setRevealed(false);
      setCurrentIndex(0);
      setAllSayings([]);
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

    setLoadingItems(true);
    try {
      const sayings: SayingData[] = [];
      for (const pageId of selectedPages) {
        const response = await fetch(API.sayings.byPage(pageId));
        if (response.ok) {
          const data: SayingApiItem[] = await response.json();
          sayings.push(
            ...data.map((item) => ({
              saying: item.saying,
              meaning: item.meaning,
              example: item.example,
            }))
          );
        }
      }
      setAllSayings(sayings);
      setView('study');
      setCurrentIndex(0);
      setRevealed(false);
      setSelectedOptionId(null);
      setCurrentSayingMode(Math.random() < 0.5 ? 'english' : 'spanish');
    } catch (error) {
      console.error('Error fetching sayings:', error);
    } finally {
      setLoadingItems(false);
    }
  };

  const handleReveal = () => setRevealed(true);

  const handleNext = () => {
    setSelectedOptionId(null);
    if (currentIndex < totalItems - 1) {
      setCurrentIndex(prev => prev + 1);
      setRevealed(false);
      setCurrentSayingMode(Math.random() < 0.5 ? 'english' : 'spanish');
    } else {
      navigate('/dashboard');
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleWritingAnswer = (_isCorrect: boolean, _isEnglish: boolean) => {
    setTimeout(() => {
      handleNext();
    }, 1500);
  };

  const handleSelectOption = (optionId: string) => {
    setSelectedOptionId(optionId);
    setTimeout(() => {
      handleNext();
    }, 2000);
  };

  return {
    view, selectedPages, studyMode, revealed, currentIndex,
    totalItems, currentItem, currentSayingMode, writingAnswer,
    prompt, promptLabel, quiz, selectedOptionId, handleSelectOption,
    handleBack, togglePageSelection, handleStartStudy, handleReveal,
    handleNext, handleWritingAnswer, setStudyMode,
    pagesData, loadingPages, loadingItems
  };
};
