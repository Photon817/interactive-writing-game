import { useState } from 'react';
import { GameScreen } from './components/GameScreen';
import { AiAssistant } from './components/AiAssistant';
import { useGame } from './hooks/useGame';

function App() {
  const game = useGame();
  const [showAi, setShowAi] = useState(false);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1a1c2c, #2a2e4a)',
      color: 'white',
      fontFamily: "'Segoe UI', 'Inter', system-ui, sans-serif",
    }}>
      <div style={{
        maxWidth: 1400,
        margin: '0 auto',
        padding: '20px',
      }}>
        <header style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
          paddingBottom: '16px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}>
          <h1 style={{
            fontSize: '28px',
            margin: 0,
            background: 'linear-gradient(90deg, #667eea, #764ba2)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            📖 交互写作游戏
          </h1>
          <button
            onClick={() => setShowAi(!showAi)}
            style={{
              padding: '8px 16px',
              borderRadius: '20px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: showAi ? 'rgba(102, 126, 234, 0.3)' : 'transparent',
              color: 'white',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            🤖 AI助手 {showAi ? 'ON' : 'OFF'}
          </button>
        </header>

        <div style={{
          display: 'flex',
          gap: '24px',
          flexWrap: 'wrap',
        }}>
          <div style={{
            flex: showAi ? '1 1 60%' : '1 1 100%',
            minWidth: '300px',
          }}>
            <GameScreen game={game} />
          </div>
          
          {showAi && (
            <div style={{
              flex: '1 1 35%',
              minWidth: '280px',
            }}>
              <AiAssistant 
                gameState={game.gameState}
                story={game.gameState?.story || []}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
