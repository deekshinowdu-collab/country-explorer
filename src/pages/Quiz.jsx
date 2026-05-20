import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const Quiz = () => {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Game states: 'menu', 'playing', 'results'
  const [gameState, setGameState] = useState('menu');
  const [gameMode, setGameMode] = useState(''); // 'flag' or 'capital'
  
  // Question states
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await fetch('https://restcountries.com/v3.1/all?fields=name,flags,capital');
        if (response.ok) {
          const data = await response.json();
          // Filter out countries without capitals if needed
          const validData = data.filter(c => c.name?.common && c.flags?.svg);
          setCountries(validData);
        }
      } catch (err) {
        console.error("Failed to fetch for quiz", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCountries();
  }, []);

  const startQuiz = (mode) => {
    setGameMode(mode);
    setScore(0);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswerRevealed(false);

    // Generate 10 questions
    const shuffled = [...countries].sort(() => 0.5 - Math.random());
    const selectedQuestions = shuffled.slice(0, 10).map((country) => {
      // Pick 3 random wrong options
      let distractors = [];
      while (distractors.length < 3) {
        const randomCountry = countries[Math.floor(Math.random() * countries.length)];
        if (randomCountry.name.common !== country.name.common && !distractors.includes(randomCountry)) {
          distractors.push(randomCountry);
        }
      }

      const options = [country, ...distractors].sort(() => 0.5 - Math.random());

      return {
        correctCountry: country,
        options: options
      };
    });

    setQuestions(selectedQuestions);
    setGameState('playing');
  };

  const handleOptionClick = (option) => {
    if (isAnswerRevealed) return; // Prevent double clicking
    
    setSelectedOption(option);
    setIsAnswerRevealed(true);

    const currentQuestion = questions[currentIndex];
    const isCorrect = option.name.common === currentQuestion.correctCountry.name.common;

    if (isCorrect) {
      setScore(prev => prev + 1);
      toast.success('Correct!', { icon: '🎉' });
    } else {
      toast.error('Wrong answer!', { icon: '❌' });
    }

    setTimeout(() => {
      if (currentIndex < 9) {
        setCurrentIndex(prev => prev + 1);
        setSelectedOption(null);
        setIsAnswerRevealed(false);
      } else {
        setGameState('results');
      }
    }, 1500);
  };

  if (loading) return <div className="loading">Loading Game...</div>;

  return (
    <div className="container quiz-container">
      {gameState === 'menu' && (
        <div className="quiz-menu" style={{ animation: 'fadeIn 0.5s ease-out' }}>
          <h2>Test Your Knowledge</h2>
          <p>Choose a game mode to start playing!</p>
          <div className="quiz-mode-buttons">
            <button className="quiz-mode-btn" onClick={() => startQuiz('flag')}>
              <span style={{ fontSize: '3rem' }}>🌍</span>
              <h3>Guess the Flag</h3>
              <p>Identify the country by its flag.</p>
            </button>
            <button className="quiz-mode-btn" onClick={() => startQuiz('capital')}>
              <span style={{ fontSize: '3rem' }}>🏛️</span>
              <h3>Guess the Capital</h3>
              <p>Identify the capital of the given country.</p>
            </button>
          </div>
        </div>
      )}

      {gameState === 'playing' && questions.length > 0 && (
        <div className="quiz-playing" style={{ animation: 'fadeIn 0.3s ease-out' }}>
          <div className="quiz-header">
            <span>Question {currentIndex + 1} of 10</span>
            <span className="quiz-score">Score: {score}</span>
          </div>

          <div className="quiz-prompt">
            {gameMode === 'flag' ? (
              <img 
                src={questions[currentIndex].correctCountry.flags.svg} 
                alt="Guess this flag" 
                className="quiz-flag-img"
              />
            ) : (
              <h2 className="quiz-capital-text">
                What is the capital of <br/>
                <span style={{ color: '#00C49F' }}>{questions[currentIndex].correctCountry.name.common}</span>?
              </h2>
            )}
          </div>

          <div className="quiz-options-grid">
            {questions[currentIndex].options.map((option, index) => {
              const isCorrectOption = option.name.common === questions[currentIndex].correctCountry.name.common;
              const isSelected = selectedOption?.name.common === option.name.common;
              
              let buttonClass = 'quiz-option-btn';
              if (isAnswerRevealed) {
                if (isCorrectOption) buttonClass += ' correct';
                else if (isSelected && !isCorrectOption) buttonClass += ' incorrect';
                else buttonClass += ' disabled';
              }

              return (
                <button 
                  key={index} 
                  className={buttonClass}
                  onClick={() => handleOptionClick(option)}
                  disabled={isAnswerRevealed}
                >
                  {gameMode === 'flag' ? option.name.common : (option.capital?.[0] || 'No Capital')}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {gameState === 'results' && (
        <div className="quiz-results" style={{ animation: 'fadeIn 0.5s ease-out' }}>
          <h2>Quiz Completed!</h2>
          <div className="final-score-display">
            <span style={{ fontSize: '4rem', fontWeight: 900 }}>{score}</span> / 10
          </div>
          <p style={{ fontSize: '1.2rem', margin: '1rem 0 3rem 0', opacity: 0.9 }}>
            {score >= 8 ? 'Outstanding geographical knowledge! 🏆' : 
             score >= 5 ? 'Good job! You know your way around. 👏' : 
             'Keep exploring to learn more! 🌍'}
          </p>
          <button className="play-again-btn" onClick={() => setGameState('menu')}>
            Play Again
          </button>
        </div>
      )}
    </div>
  );
};

export default Quiz;
