import React, { useState, useEffect, useRef } from 'react';
import { Beaker, Droplet, Zap, Trophy, Users, Clock, Star } from 'lucide-react';

const NeonChemistryGame = () => {
  const [gameState, setGameState] = useState('lobby'); // lobby, playing, results
  const [playerName, setPlayerName] = useState('');
  const [players, setPlayers] = useState([]);
  const [currentExperiment, setCurrentExperiment] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [roundNumber, setRoundNumber] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);

  const experiments = [
    {
      id: 1,
      question: "pH 2 olan bir asidin 10 kat seyreltilmesi sonucu pH değeri ne olur?",
      options: ["pH 1", "pH 3", "pH 4", "pH 12"],
      correct: 1,
      category: "Asit-Baz",
      difficulty: 2
    },
    {
      id: 2,
      question: "NaCl'nin suda çözünmesiyle oluşan iyon sayısı kaçtır? (1 mol NaCl için)",
      options: ["1 mol", "2 mol", "3 mol", "0.5 mol"],
      correct: 1,
      category: "Çözünürlük",
      difficulty: 1
    },
    {
      id: 3,
      question: "Hangi gaz sera etkisine en çok katkı sağlar?",
      options: ["O₂", "N₂", "CO₂", "H₂"],
      correct: 2,
      category: "Çevre Kimyası",
      difficulty: 1
    },
    {
      id: 4,
      question: "0.1 M HCl çözeltisinin pH değeri nedir?",
      options: ["1", "7", "13", "0.1"],
      correct: 0,
      category: "Asit-Baz",
      difficulty: 2
    },
    {
      id: 5,
      question: "Elektron dizilişi 2-8-8-2 olan elementin atom numarası kaçtır?",
      options: ["18", "20", "22", "24"],
      correct: 1,
      category: "Atom Yapısı",
      difficulty: 2
    },
    {
      id: 6,
      question: "Hangi bağ türü en polardır?",
      options: ["C-C", "C-H", "C-O", "C-N"],
      correct: 2,
      category: "Kimyasal Bağlar",
      difficulty: 3
    }
  ];

  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && gameState === 'playing') {
      handleNextRound();
    }
  }, [timeLeft, gameState]);

  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        const result = await window.storage.list('player:', true);
        if (result && result.keys) {
          const scores = await Promise.all(
            result.keys.map(async (key) => {
              try {
                const data = await window.storage.get(key, true);
                return data ? JSON.parse(data.value) : null;
              } catch {
                return null;
              }
            })
          );
          const validScores = scores.filter(s => s !== null);
          validScores.sort((a, b) => b.score - a.score);
          setLeaderboard(validScores.slice(0, 10));
        }
      } catch (error) {
        console.log('Liderlik tablosu yükleme hatası:', error);
      }
    };
    loadLeaderboard();
  }, [gameState]);

  const startGame = () => {
    if (playerName.trim()) {
      const newPlayer = {
        id: Date.now(),
        name: playerName,
        score: 0,
        ready: true
      };
      setPlayers([newPlayer]);
      setGameState('playing');
      setRoundNumber(1);
      setScore(0);
      loadNewExperiment();
    }
  };

  const loadNewExperiment = () => {
    const randomExp = experiments[Math.floor(Math.random() * experiments.length)];
    setCurrentExperiment(randomExp);
    setTimeLeft(30);
    setSelectedAnswers([]);
    setFeedback('');
  };

  const handleAnswer = (optionIndex) => {
    if (selectedAnswers.length > 0) return;
    
    setSelectedAnswers([optionIndex]);
    const isCorrect = optionIndex === currentExperiment.correct;
    const timeBonus = Math.floor(timeLeft / 3);
    const difficultyBonus = currentExperiment.difficulty * 10;
    const points = isCorrect ? (100 + timeBonus + difficultyBonus) : 0;
    
    if (isCorrect) {
      setScore(score + points);
      setFeedback(`✨ Doğru! +${points} puan`);
    } else {
      setFeedback(`❌ Yanlış! Doğru cevap: ${currentExperiment.options[currentExperiment.correct]}`);
    }

    setTimeout(() => {
      handleNextRound();
    }, 2000);
  };

  const handleNextRound = () => {
    if (roundNumber >= 5) {
      endGame();
    } else {
      setRoundNumber(roundNumber + 1);
      loadNewExperiment();
    }
  };

  const endGame = async () => {
    setGameState('results');
    
    try {
      const playerData = {
        name: playerName,
        score: score,
        timestamp: Date.now()
      };
      await window.storage.set(`player:${Date.now()}`, JSON.stringify(playerData), true);
      
      const result = await window.storage.list('player:', true);
      if (result && result.keys) {
        const scores = await Promise.all(
          result.keys.map(async (key) => {
            try {
              const data = await window.storage.get(key, true);
              return data ? JSON.parse(data.value) : null;
            } catch {
              return null;
            }
          })
        );
        const validScores = scores.filter(s => s !== null);
        validScores.sort((a, b) => b.score - a.score);
        setLeaderboard(validScores.slice(0, 10));
      }
    } catch (error) {
      console.log('Skor kaydetme hatası:', error);
    }
  };

  const resetGame = () => {
    setGameState('lobby');
    setPlayerName('');
    setScore(0);
    setRoundNumber(1);
    setCurrentExperiment(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-black text-white p-4 overflow-auto">
      <style>{`
        @keyframes neonPulse {
          0%, 100% { text-shadow: 0 0 10px #0ff, 0 0 20px #0ff, 0 0 30px #0ff; }
          50% { text-shadow: 0 0 20px #0ff, 0 0 30px #0ff, 0 0 40px #0ff; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .neon-text { animation: neonPulse 2s infinite; }
        .float-anim { animation: float 3s ease-in-out infinite; }
        .neon-border {
          box-shadow: 0 0 10px rgba(0, 255, 255, 0.5), inset 0 0 10px rgba(0, 255, 255, 0.2);
        }
        .neon-glow {
          box-shadow: 0 0 20px rgba(255, 0, 255, 0.5);
        }
      `}</style>

      {/* Lobby */}
      {gameState === 'lobby' && (
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12 float-anim">
            <div className="flex items-center justify-center gap-4 mb-4">
              <Beaker size={60} className="text-cyan-400" />
              <h1 className="text-5xl md:text-6xl font-bold neon-text">
                NEON CHEMISTRY
              </h1>
              <Zap size={60} className="text-pink-400" />
            </div>
            <p className="text-xl text-cyan-300">Kimya Bilgini Test Et! ⚗️</p>
          </div>

          <div className="bg-black bg-opacity-50 rounded-2xl p-8 neon-border mb-8">
            <h2 className="text-2xl font-bold mb-6 text-cyan-400 flex items-center gap-2">
              <Users size={28} />
              Oyuna Katıl
            </h2>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Adını gir..."
              className="w-full p-4 bg-purple-900 bg-opacity-50 rounded-lg text-white text-xl border-2 border-cyan-400 focus:outline-none focus:border-pink-400 mb-6"
              onKeyPress={(e) => e.key === 'Enter' && startGame()}
            />
            <button
              onClick={startGame}
              disabled={!playerName.trim()}
              className="w-full bg-gradient-to-r from-cyan-500 to-pink-500 text-white py-4 rounded-lg text-xl font-bold hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed neon-glow"
            >
              🚀 Yarışmaya Başla
            </button>
          </div>

          {/* Kurallar */}
          <div className="bg-black bg-opacity-50 rounded-2xl p-6 neon-border mb-8">
            <h3 className="text-xl font-bold mb-4 text-pink-400">📋 Oyun Kuralları</h3>
            <ul className="space-y-2 text-cyan-100">
              <li>✓ 5 farklı kimya sorusu</li>
              <li>✓ Her soru için 30 saniye</li>
              <li>✓ Hızlı cevap = Bonus puan</li>
              <li>✓ Zorluk seviyesine göre ekstra puan</li>
            </ul>
          </div>

          {/* Liderlik Tablosu */}
          {leaderboard.length > 0 && (
            <div className="bg-black bg-opacity-50 rounded-2xl p-6 neon-border">
              <h3 className="text-xl font-bold mb-4 text-yellow-400 flex items-center gap-2">
                <Trophy size={24} />
                🏆 Liderlik Tablosu
              </h3>
              <div className="space-y-2">
                {leaderboard.map((player, index) => (
                  <div
                    key={index}
                    className={`flex justify-between items-center p-3 rounded-lg ${
                      index === 0 ? 'bg-yellow-900 bg-opacity-50' :
                      index === 1 ? 'bg-gray-700 bg-opacity-50' :
                      index === 2 ? 'bg-orange-900 bg-opacity-50' :
                      'bg-purple-900 bg-opacity-30'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-2xl">
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`}
                      </span>
                      <span className="font-bold">{player.name}</span>
                    </span>
                    <span className="text-cyan-400 font-bold">{player.score} puan</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Oyun Ekranı */}
      {gameState === 'playing' && currentExperiment && (
        <div className="max-w-4xl mx-auto">
          {/* Üst Bar */}
          <div className="flex justify-between items-center mb-6 bg-black bg-opacity-50 p-4 rounded-xl neon-border">
            <div className="flex items-center gap-4">
              <div className="text-yellow-400 flex items-center gap-2">
                <Star size={24} />
                <span className="text-2xl font-bold">{score}</span>
              </div>
              <div className="text-cyan-400">
                <span className="text-sm">Round</span>
                <span className="text-xl font-bold ml-2">{roundNumber}/5</span>
              </div>
            </div>
            <div className={`flex items-center gap-2 ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-green-400'}`}>
              <Clock size={24} />
              <span className="text-3xl font-bold">{timeLeft}s</span>
            </div>
          </div>

          {/* Soru Kartı */}
          <div className="bg-gradient-to-br from-purple-900 to-blue-900 rounded-2xl p-8 neon-border mb-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="px-4 py-1 bg-cyan-500 text-black rounded-full text-sm font-bold">
                {currentExperiment.category}
              </span>
              <span className="text-yellow-400">
                {'⭐'.repeat(currentExperiment.difficulty)}
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold mb-8 text-white leading-relaxed">
              {currentExperiment.question}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentExperiment.options.map((option, index) => {
                const isSelected = selectedAnswers.includes(index);
                const isCorrect = index === currentExperiment.correct;
                const showResult = selectedAnswers.length > 0;
                
                return (
                  <button
                    key={index}
                    onClick={() => handleAnswer(index)}
                    disabled={selectedAnswers.length > 0}
                    className={`p-6 rounded-xl text-lg font-semibold transition-all ${
                      showResult
                        ? isCorrect
                          ? 'bg-green-600 border-4 border-green-400'
                          : isSelected
                          ? 'bg-red-600 border-4 border-red-400'
                          : 'bg-gray-700 opacity-50'
                        : 'bg-purple-800 bg-opacity-50 hover:bg-opacity-80 border-2 border-cyan-400 hover:scale-105'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{String.fromCharCode(65 + index)}</span>
                      <span>{option}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Feedback */}
          {feedback && (
            <div className={`text-center p-6 rounded-xl text-2xl font-bold ${
              feedback.includes('Doğru') ? 'bg-green-600' : 'bg-red-600'
            }`}>
              {feedback}
            </div>
          )}
        </div>
      )}

      {/* Sonuç Ekranı */}
      {gameState === 'results' && (
        <div className="max-w-4xl mx-auto text-center">
          <div className="float-anim mb-8">
            <Trophy size={100} className="mx-auto text-yellow-400 mb-4" />
            <h1 className="text-5xl font-bold neon-text mb-4">Tebrikler!</h1>
            <p className="text-3xl text-cyan-400 font-bold mb-2">{playerName}</p>
            <p className="text-6xl font-bold text-yellow-400">{score} Puan</p>
          </div>

          <div className="bg-black bg-opacity-50 rounded-2xl p-8 neon-border mb-8">
            <h2 className="text-2xl font-bold mb-6 text-pink-400">🏆 En İyi 10</h2>
            <div className="space-y-3">
              {leaderboard.map((player, index) => (
                <div
                  key={index}
                  className={`flex justify-between items-center p-4 rounded-lg ${
                    player.name === playerName && player.score === score
                      ? 'bg-gradient-to-r from-cyan-600 to-pink-600 neon-glow'
                      : index < 3
                      ? 'bg-purple-800 bg-opacity-50'
                      : 'bg-gray-800 bg-opacity-50'
                  }`}
                >
                  <span className="flex items-center gap-4">
                    <span className="text-3xl">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`}
                    </span>
                    <span className="text-xl font-bold">{player.name}</span>
                  </span>
                  <span className="text-2xl text-yellow-400 font-bold">{player.score}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={resetGame}
            className="bg-gradient-to-r from-cyan-500 to-pink-500 text-white py-4 px-12 rounded-lg text-xl font-bold hover:scale-105 transition-transform neon-glow"
          >
            🔄 Tekrar Oyna
          </button>
        </div>
      )}
    </div>
  );
};

export default NeonChemistryGame;