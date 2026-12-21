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

  const handleBack = () => {
    if (view === 'study') {
      setView('selection');
      setRevealed(false);
      setCurrentVerbIndex(0);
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
    } catch (error) {
      console.error('Error fetching verbs:', error);
      setAllVerbs([]);
      setView('study');
      setCurrentVerbIndex(0);
      setRevealed(false);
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
    } else {
      navigate('/dashboard');
    }
  };

  return {
    view,
    selectedPages,
    studyMode,
    revealed,
    currentVerbIndex,
    totalVerbs,
    currentVerb,
    handleBack,
    togglePageSelection,
    handleStartStudy,
    handleReveal,
    handleNextVerb,
    setStudyMode,
    pagesData,
    pagesLoaded,
    loading,
  };
};
