// src/App.jsx

import React, { useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import './App.css';

// ایمپورت کامپوننت‌ها
import HomePage from './components/HomePage';
import SurahList from './components/SurahList';
import SurahDetail from './components/SurahDetail';
import SortModal from './components/SortModal';
import RegisterPage from './components/RegisterPage';
import LoginPage from './components/LoginPage';
import FavoritesPage from './components/FavoritesPage';
import ProfilePage from './components/ProfilePage';
import LibraryPage from './components/LibraryPage';
import BookCollectionDetail from './components/BookCollectionDetail';
import CourseListPage from './components/CourseListPage';
import CourseDetailPage from './components/CourseDetailPage';
import CompetitionListPage from './components/CompetitionListPage';
import CompetitionDetailPage from './components/CompetitionDetailPage';
import MessengerPage from './components/MessengerPage';
import TeacherRoute from './components/TeacherRoute';
import TeacherDashboardPage from './components/TeacherDashboardPage';

// ایمپورت هوک‌های سفارشی
import { useAuth } from './AuthContext';
import { useTheme } from './ThemeContext';

function App() {
  const [isSortModalOpen, setIsSortModalOpen] = useState(false);
  const [ordering, setOrdering] = useState('number');
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const auth = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleApplySort = (newOrdering) => {
    setOrdering(newOrdering);
  };

  return (
    <div className="App">
      <header className="main-header">
        <Link to="/"><h1>دارالقرآن آنلاین</h1></Link>
        <div className="header-actions">
          <button className="header-actions-button" title="تغییر تم" onClick={toggleTheme}>
            {theme === 'light' ? <i className="bi bi-moon-fill"></i> : <i className="bi bi-sun-fill"></i>}
          </button>
          <Link to="/quran" className="header-actions-button" title="قرآن کریم">
            <i className="bi bi-book-fill"></i>
          </Link>
          <Link to="/competitions" className="header-actions-button" title="مسابقات">
            <i className="bi bi-trophy-fill"></i>
          </Link>
          <Link to="/courses" className="header-actions-button" title="دوره‌های آموزشی">
            <i className="bi bi-collection-fill"></i>
          </Link>
          <Link to="/library" className="header-actions-button" title="کتابخانه">
            <i className="bi bi-archive-fill"></i>
          </Link>
          
          {auth.userToken ? (
            <>
              {auth.user && auth.user.role === 'teacher' && (
                <Link to="/teacher-dashboard" className="header-actions-button" title="پنل استاد">
                  <i className="bi bi-clipboard-data-fill"></i>
                </Link>
              )}
              <Link to="/messages" className="header-actions-button" title="پیام‌ها">
                <i className="bi bi-chat-dots-fill"></i>
              </Link>
              <Link to="/profile" className="header-actions-button" title="پروفایل کاربری">
                <i className="bi bi-person-fill"></i>
              </Link>
              <Link to="/favorites" className="header-actions-button" title="علاقه‌مندی‌ها">
                <i className="bi bi-heart-fill"></i>
              </Link>
              <button className="header-actions-button" title="خروج" onClick={auth.logout}>
                <i className="bi bi-box-arrow-right"></i>
              </button>
            </>
          ) : (
            <Link to="/login" className="header-actions-button" title="ورود / ثبت نام">
              <i className="bi bi-person-circle"></i>
            </Link>
          )}
        </div>
      </header>
      
      <main className="content-container">
        <Routes>
          {/* مسیر اصلی سایت */}
          <Route path="/" element={<HomePage />} />

          {/* مسیر لیست سوره‌ها */}
          <Route path="/quran" element={
            <>
              <div className="page-controls">
                <button className="control-button" title="جستجو" onClick={() => setIsSearchVisible(!isSearchVisible)}>
                  <i className="bi bi-search"></i>
                </button>
                <button className="control-button" title="مرتب‌سازی" onClick={() => setIsSortModalOpen(true)}>
                  <i className="bi bi-sort-down"></i>
                </button>
              </div>

              {isSearchVisible && (
                <div className="search-container">
                  <input 
                    type="text" 
                    className="search-input" 
                    placeholder="نام سوره را جستجو کنید..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              )}
              <SurahList ordering={ordering} searchTerm={searchTerm} />
            </>
          } />

          {/* بقیه مسیرها */}
          <Route path="/surah/:surahNumber" element={<SurahDetail />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/library/:collectionId" element={<BookCollectionDetail />} />
          <Route path="/courses" element={<CourseListPage />} />
          <Route path="/course/:courseId" element={<CourseDetailPage />} />
          <Route path="/competitions" element={<CompetitionListPage />} />
          <Route path="/competition/:competitionId" element={<CompetitionDetailPage />} />
          <Route path="/messages" element={<MessengerPage />} />
          <Route path="/messages/:conversationId" element={<MessengerPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* مسیرهای محافظت شده پنل استاد */}
          <Route element={<TeacherRoute />}>
            <Route path="/teacher-dashboard" element={<TeacherDashboardPage />} />
          </Route>
        </Routes>
      </main>

      <SortModal 
        isOpen={isSortModalOpen}
        onClose={() => setIsSortModalOpen(false)}
        onApplySort={handleApplySort}
        currentOrdering={ordering}
      />
    </div>
  );
}

export default App;
