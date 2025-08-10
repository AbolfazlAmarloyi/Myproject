import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReciterSelector from './ReciterSelector';

function SurahDetail() {
  const { surahNumber } = useParams();
  const [surah, setSurah] = useState(null);
  const [playlist, setPlaylist] = useState([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState({ currentTime: 0, duration: 0 });
  const [reciterId, setReciterId] = useState(() => localStorage.getItem('selectedReciterId'));

  const audioRef = useRef(null);

  const formatTime = (s) => {
    if (isNaN(s) || s <= 0) return '0:00';
    return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
  };

  const handleTimeUpdate = () => {
    const audioElement = audioRef.current;
    if (audioElement) {
      setProgress({
        currentTime: audioElement.currentTime,
        duration: audioElement.duration || 0,
      });
    }
  };

  useEffect(() => {
    setIsLoading(true);
    fetch(`http://127.0.0.1:8000/api/surahs/${surahNumber}/`)
      .then(res => res.json())
      .then(data => setSurah(data))
      .catch(error => console.error("Error fetching surah details:", error))
      .finally(() => setIsLoading(false));
  }, [surahNumber]);

  useEffect(() => {
    if (reciterId) {
      if(audioRef.current) audioRef.current.pause();
      setCurrentTrackIndex(-1);
      setPlaylist([]);
      fetch(`http://127.0.0.1:8000/api/playlist/surah/${surahNumber}/reciter/${reciterId}/`)
        .then(res => res.json())
        .then(data => {
          const playlistData = data.results || data;
          const playlistWithAbsoluteUrls = playlistData.map(track => ({
            ...track,
            audio_file: track.audio_file.startsWith('http') ? track.audio_file : `http://127.0.0.1:8000${track.audio_file}`
          }));
          setPlaylist(playlistWithAbsoluteUrls);
        })
        .catch(error => console.error("Error fetching playlist:", error));
    }
  }, [surahNumber, reciterId]);

  useEffect(() => {
    const playAudio = async () => {
      if (currentTrackIndex > -1 && playlist[currentTrackIndex]) {
        try {
          audioRef.current.src = playlist[currentTrackIndex].audio_file;
          await audioRef.current.play();
        } catch (error) {
          if (error.name !== 'AbortError') console.error('Audio play failed:', error);
        }
      }
    };
    playAudio();
  }, [currentTrackIndex, playlist]);

  useEffect(() => {
    document.querySelectorAll('.ayah-item-detail.playing').forEach(el => el.classList.remove('playing'));
    if (isPlaying && currentTrackIndex > -1 && playlist[currentTrackIndex]) {
      const currentAyahNumber = playlist[currentTrackIndex].ayah_number;
      const ayahElement = document.getElementById(`ayah-${currentAyahNumber}`);
      if (ayahElement) {
        ayahElement.classList.add('playing');
        ayahElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [isPlaying, currentTrackIndex, playlist]);

  const handlePlayAyah = (ayahNumber) => {
    if (playlist.length === 0) {
      alert('لطفا ابتدا یک قاری را از بالا انتخاب کنید.');
      return;
    }
    const trackIndex = playlist.findIndex(track => track.ayah_number === ayahNumber);
    if (trackIndex !== -1) {
      if (trackIndex === currentTrackIndex && isPlaying) {
        audioRef.current.pause();
      } else {
        setCurrentTrackIndex(trackIndex);
      }
    } else {
      alert('فایل صوتی برای این آیه با قاری منتخب یافت نشد.');
    }
  };
  
  const handlePlayPause = () => {
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      if (!reciterId || playlist.length === 0) {
        alert('لطفا ابتدا یک قاری را انتخاب کنید.');
        return;
      }
      if (currentTrackIndex === -1) {
        setCurrentTrackIndex(0);
      } else {
        audioRef.current.play();
      }
    }
  };
  
  const handleNext = () => {
    if (currentTrackIndex < playlist.length - 1) {
      setCurrentTrackIndex(prevIndex => prevIndex + 1);
    } else {
      setIsPlaying(false);
      setCurrentTrackIndex(-1);
    }
  };
  
  const handlePrev = () => {
    if (currentTrackIndex > 0) {
      setCurrentTrackIndex(prevIndex => prevIndex - 1);
    }
  };

  const handleSeek = (e) => {
    if (audioRef.current && progress.duration > 0) {
      const progressContainer = e.currentTarget;
      const rect = progressContainer.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const newTime = (clickX / progressContainer.offsetWidth) * progress.duration;
      audioRef.current.currentTime = newTime;
    }
  };
  
  const progressPercentage = (progress.duration > 0) ? (progress.currentTime / progress.duration) * 100 : 0;

  if (isLoading || !surah) return <div className="content-container" style={{textAlign: 'center'}}>در حال بارگذاری...</div>;

  return (
    <div>
      <div className="surah-header-detail">
        <h2>{surah.name}</h2>
        <p>جزء {surah.juz_info} | {surah.revelation_place} - {surah.ayahs.length} آیه</p>
        <Link to="/" className="back-link"> &larr; بازگشت به لیست</Link>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <ReciterSelector onReciterChange={setReciterId} />
      </div>

      <div className="ayah-list">
        {surah.ayahs.map((ayah) => (
          <div key={ayah.number_in_surah} id={`ayah-${ayah.number_in_surah}`} className="ayah-item-detail">
            <div className="ayah-text-section">
                <p className="arabic-text">{ayah.text_arabic}</p>
                <p className="farsi-text">{ayah.text_farsi}</p>
            </div>
            <button className="play-ayah-btn" onClick={() => handlePlayAyah(ayah.number_in_surah)}>
              {(isPlaying && currentTrackIndex !== -1 && playlist[currentTrackIndex]?.ayah_number === ayah.number_in_surah) 
                ? <i className="bi bi-pause-circle-fill"></i>
                : <i className="bi bi-play-circle-fill"></i>
              }
            </button>
          </div>
        ))}
      </div>
      
      <div className="main-audio-player">
        <audio 
          ref={audioRef} 
          crossOrigin="anonymous"
          onEnded={handleNext} 
          onPlay={() => setIsPlaying(true)} 
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleTimeUpdate}
        />
        <div className="player-controls">
          <button onClick={handlePrev} disabled={!playlist.length || currentTrackIndex <= 0}><i className="bi bi-skip-backward-fill"></i></button>
          <button onClick={handlePlayPause} disabled={!playlist.length}>
              {isPlaying ? <i className="bi bi-pause-fill"></i> : <i className="bi bi-play-fill"></i>}
          </button>
          <button onClick={handleNext} disabled={!playlist.length || currentTrackIndex >= playlist.length - 1}><i className="bi bi-skip-forward-fill"></i></button>
        </div>
        <div className="progress-wrapper">
          <div className="time-display">{formatTime(progress.currentTime)}</div>
          <div className="progress-container" onClick={handleSeek}>
              <div className="progress-bar" style={{ width: `${progressPercentage}%` }}></div>
          </div>
          <div className="time-display">{formatTime(progress.duration)}</div>
        </div>
        <div className="now-playing-title">
          {currentTrackIndex > -1 && playlist[currentTrackIndex] ? `آیه ${playlist[currentTrackIndex].ayah_number}` : 'قاری را انتخاب کنید'}
        </div>
      </div>
    </div>
  );
}

export default SurahDetail;