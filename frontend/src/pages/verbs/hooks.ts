import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type {
  ViewState,
  StudyMode,
  VerbPage,
  VerbData,
  VerbPageApiItem,
  VerbApiItem,
} from './types';
import { API } from '../../utils/api';
import { buildQuizOptions } from '../../utils/quiz';

export const useVerbsStudy = () => {
  const navigate = useNavigate();
  const [view, setView] = useState<ViewState>('selection');
  const [pagesData, setPagesData] = useState<VerbPage[]>([]);
  const [pagesLoaded, setPagesLoaded] = useState(false);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [studyMode, setStudyMode] = useState<StudyMode>('flashcards');
  const [revealed, setRevealed] = useState(false);
  const [currentVerbIndex, setCurrentVerbIndex] = useState(0);
  const [allVerbs, setAllVerbs] = useState<VerbData[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentVerbMode, setCurrentVerbMode] = useState<'english' | 'spanish'>('english');
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  useEffect(() => {
    const fetchPages = async () => {
      try {
        const response = await fetch(API.pages.byModule('verbs'));
        if (response.ok) {
          const data: VerbPageApiItem[] = await response.json();
          const mapped: VerbPage[] = data
            .map((page) => ({
              id: page.id,
              pageNumber: page.page_number,
              subtitle: page.subtitle,
              isIrregular: page.subtitle.toLowerCase().includes('irregular'),
              verbs: [],
            }))
            .sort((a, b) => a.pageNumber - b.pageNumber);
          setPagesData(mapped);
        }
      } catch (error) {
        console.error('Error fetching verb pages:', error);
      } finally {
        setPagesLoaded(true);
      }
    };
    void fetchPages();
  }, []);

  const currentVerb = allVerbs[currentVerbIndex];
  const totalVerbs = allVerbs.length;

  const writingAnswer = currentVerbMode === 'english'
    ? currentVerb?.base ?? ''
    : currentVerb?.spanish ?? '';

  const askEnglish = currentVerbMode === 'english';
  const prompt = askEnglish
    ? currentVerb?.base ?? ''
    : currentVerb?.spanish ?? '';
  const promptLabel = askEnglish ? 'English → Spanish' : 'Spanish → English';
  const quiz = currentVerb
    ? buildQuizOptions(
        {
          id: 'correct',
          label: askEnglish ? currentVerb.spanish : currentVerb.base,
        },
        allVerbs.map((it, i) => ({
          id: `opt-${i}`,
          label: askEnglish ? it.spanish : it.base,
        })),
      )
    : null;

  const handleBack = () => {
    if (view === 'study') {
      setView('selection');
      setRevealed(false);
      setCurrentVerbIndex(0);
      setSelectedOptionId(null);
    } else {
      navigate('/dashboard');
    }
  };

  const togglePageSelection = (pageId: number) => {
    setSelectedPages(prev =>
      prev.includes(pageId)
        ? prev.filter(id => id !== pageId)
        : [...prev, pageId]
    );
  };

  const handleStartStudy = async () => {
    if (selectedPages.length === 0) return;

    setLoading(true);
    try {
      const verbs: VerbData[] = [];
      for (const pageId of selectedPages) {
        const response = await fetch(API.verbs.byPage(pageId));
        if (response.ok) {
          const data: VerbApiItem[] = await response.json();
          verbs.push(
            ...data.map((item) => ({
              base: item.base_form,
              pastSimple: item.simple_past,
              pastParticiple: item.past_part,
              spanish: item.meaning,
            }))
          );
        }
      }
      setAllVerbs(verbs);
      setView('study');
      setCurrentVerbIndex(0);
      setRevealed(false);
      setSelectedOptionId(null);
      setCurrentVerbMode(Math.random() < 0.5 ? 'english' : 'spanish');
    } catch (error) {
      console.error('Error fetching verbs:', error);
      setAllVerbs([]);
      setView('study');
      setCurrentVerbIndex(0);
      setRevealed(false);
      setSelectedOptionId(null);
      setCurrentVerbMode(Math.random() < 0.5 ? 'english' : 'spanish');
    } finally {
      setLoading(false);
    }
  };

  const handleReveal = () => {
    setRevealed(true);
  };

  const handleNextVerb = () => {
    if (currentVerbIndex < totalVerbs - 1) {
      setCurrentVerbIndex(prev => prev + 1);
      setRevealed(false);
      setSelectedOptionId(null);
      setCurrentVerbMode(Math.random() < 0.5 ? 'english' : 'spanish');
    } else {
      navigate('/dashboard');
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleWritingAnswer = (_isCorrect: boolean, _isEnglish: boolean) => {
    setTimeout(() => {
      handleNextVerb();
    }, 1500);
  };

  const handleSelectOption = (optionId: string) => {
    setSelectedOptionId(optionId);
    setTimeout(() => {
      handleNextVerb();
    }, 2000);
  };

  return {
    view,
    selectedPages,
    studyMode,
    revealed,
    currentVerbIndex,
    totalVerbs,
    currentVerb,
    currentVerbMode,
    writingAnswer,
    prompt,
    promptLabel,
    quiz,
    selectedOptionId,
    handleBack,
    togglePageSelection,
    handleStartStudy,
    handleReveal,
    handleNextVerb,
    handleWritingAnswer,
    handleSelectOption,
    setStudyMode,
    pagesData,
    pagesLoaded,
    loading,
  };
};
