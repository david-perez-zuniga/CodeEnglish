import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Welcome } from './pages/Welcome';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { DashboardLayout } from './components/DashboardLayout';
import { RequireAuth } from './components/RequireAuth';
import { Dashboard } from './pages/Dashboard';
import { VocabularyStudy } from './pages/vocabulary';
import { VerbsStudy } from './pages/verbs';
import { IdiomsStudy } from './pages/idioms';
import { SynonymsStudy } from './pages/synonyms';
import { SayingsStudy } from './pages/sayings';
import { CountriesStudy } from './pages/countries';
import { GamesHub } from './pages/games/GamesHub';
import { LearningPage } from './pages/learning';
import { PracticeHub } from './pages/practice';
import { ExamPage } from './pages/exam';
import { Profile } from './pages/profile';
import { GrammarPage } from './pages/grammar';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<RequireAuth />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="learning" element={<LearningPage />} />
            <Route path="practice" element={<PracticeHub />} />
            <Route path="exam" element={<ExamPage />} />
            <Route path="grammar" element={<GrammarPage />} />
            <Route path="vocabulary" element={<VocabularyStudy />} />
            <Route path="verbs" element={<VerbsStudy />} />
            <Route path="idioms" element={<IdiomsStudy />} />
            <Route path="synonyms" element={<SynonymsStudy />} />
            <Route path="sayings" element={<SayingsStudy />} />
            <Route path="countries" element={<CountriesStudy />} />
            <Route path="games" element={<GamesHub />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
