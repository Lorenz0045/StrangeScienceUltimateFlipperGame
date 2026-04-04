import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import MatchPage from './pages/MatchPage';
import StatsPage from './pages/StatsPage';
import CharactersPage from './pages/CharactersPage';
import './App.module.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<MatchPage />} />
          <Route path="plaza" element={<CharactersPage />} />
          <Route path="stats" element={<StatsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;