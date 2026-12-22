import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type {
  ViewState,
  StudyMode,
  CountryPage,
  CountryData,
  PageApiItem,
  CountryApiItem,
} from './types';
import { API } from '../../utils/api';
import { buildQuizOptions } from '../../utils/quiz';

export const useCountriesStudy = () => {
  const navigate = useNavigate();
  const [view, setView] = useState<ViewState>('selection');
  const [pagesData, setPagesData] = useState<CountryPage[]>([]);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [studyMode, setStudyMode] = useState<StudyMode>('flashcards');
  const [revealed, setRevealed] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [allItems, setAllItems] = useState<CountryData[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingPages, setLoadingPages] = useState(true);
  const [currentCountryMode, setCurrentCountryMode] = useState<'english' | 'spanish'>('english');
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  useEffect(() => {
    const fetchPages = async () => {
      try {
        const response = await fetch(API.pages.byModule('countries'));
        if (response.ok) {
          const data: PageApiItem[] = await response.json();
          const mapped: CountryPage[] = data
            .map((page) => ({
              id: page.id,
              pageNumber: page.page_number,
              subtitle: page.subtitle,
            }))
            .sort((a, b) => a.pageNumber - b.pageNumber);
          setPagesData(mapped);
        }
      } catch (error) {
        console.error('Error fetching country pages:', error);
      } finally {
        setLoadingPages(false);
      }
    };
    void fetchPages();
  }, []);

  const currentCountry = allItems[currentIndex];
  const totalItems = allItems.length;

  const writingAnswer = currentCountryMode === 'english'
    ? currentCountry?.country ?? ''
    : currentCountry?.adjective ?? '';

  const askEnglish = currentCountryMode === 'english';
  const prompt = askEnglish ? currentCountry?.country ?? '' : currentCountry?.adjective ?? '';
  const promptLabel = askEnglish ? 'Country → Nationality' : 'Nationality → Country';

  const quiz = useMemo(() => {
    if (!currentCountry) return null;
    return buildQuizOptions(
      { id: 'correct', label: askEnglish ? currentCountry.adjective : currentCountry.country },
      allItems.map((it, i) => ({
        id: `opt-${i}`,
        label: askEnglish ? it.adjective : it.country,
      })),
    );
  }, [currentCountry, allItems, askEnglish]);

  const handleBack = () => {
    if (view === 'study') {
      setView('selection');
      setRevealed(false);
      setCurrentIndex(0);
      setAllItems([]);
    } else {
      navigate('/dashboard');
    }
    setSelectedOptionId(null);
  };

  const togglePageSelection = (pageId: number) => {
    setSelectedPages(prev =>
      prev.includes(pageId) ? prev.filter(id => id !== pageId) : [...prev, pageId]
    );
  };

  const handleStartStudy = async () => {
    if (selectedPages.length === 0 || loading) return;

    setLoading(true);
    try {
      const countries: CountryData[] = [];
      for (const pageId of selectedPages) {
        const response = await fetch(API.countries.byPage(pageId));
        if (response.ok) {
          const data: CountryApiItem[] = await response.json();
          countries.push(
            ...data.map((item) => ({
              id: item.id,
              country: item.country,
              adjective: item.adjective,
              person: item.person,
            }))
          );
        }
      }
      setAllItems(countries);
      setView('study');
      setCurrentIndex(0);
      setRevealed(false);
      setSelectedOptionId(null);
      setCurrentCountryMode(Math.random() < 0.5 ? 'english' : 'spanish');
    } catch (error) {
      console.error('Error fetching countries:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReveal = () => setRevealed(true);

  const handleNext = () => {
    if (currentIndex < totalItems - 1) {
      setCurrentIndex(prev => prev + 1);
      setRevealed(false);
      setSelectedOptionId(null);
      setCurrentCountryMode(Math.random() < 0.5 ? 'english' : 'spanish');
    } else {
      setSelectedOptionId(null);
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
    totalItems, currentCountry, currentCountryMode, writingAnswer,
    prompt, promptLabel, quiz, selectedOptionId, handleSelectOption,
    handleBack, togglePageSelection, handleStartStudy, handleReveal,
    handleNext, handleWritingAnswer, setStudyMode, pagesData,
    loading, loadingPages
  };
};
