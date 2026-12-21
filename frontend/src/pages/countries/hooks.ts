import { useState, useEffect } from 'react';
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

  const currentItem = allItems[currentIndex];
  const totalItems = allItems.length;

  const handleBack = () => {
    if (view === 'study') {
      setView('selection');
      setRevealed(false);
      setCurrentIndex(0);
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
    } else {
      navigate('/dashboard');
    }
  };

  return {
    view, selectedPages, studyMode, revealed, currentIndex,
    totalItems, currentItem, handleBack, togglePageSelection,
    handleStartStudy, handleReveal, handleNext, setStudyMode, pagesData,
    loading, loadingPages
  };
};
