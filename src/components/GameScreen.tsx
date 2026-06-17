import { useState } from 'react';
import { useGame } from '../hooks/useGame';
import { TECHNIQUE_CARDS, STARTING_SCENES } from '../data/techniques';

interface GameScreenProps {
  game: ReturnType<typeof useGame>;
}

export function GameScreen({ game }: GameScreenProps) {
  const { gameState, initGame, playTurn, resetGame } = game;
  const [playerNames, setPlayerNames] = useState('织语者A,织语者B');
  const [selectedScene, setSelectedScene] = useState(STARTING_SCENES[0].id);
  const [maxRounds, setMaxRounds] = useState(5);
  const [textInput, setTextInput] = useState('');
  const [selectedTechs, setSelectedTechs] = useState<string[]>([]);
  const [copySuccess, setCopySuccess] = useState(false);

  const handleStart = () => {
    const names = playerNames.split(',').map(s => s.trim()).filter(Boolean);
    if (names.length >= 1) {
      initGame(names, selectedScene, maxRounds);
    }
  };

  const handleSubmit = () => {
    if (!textInput.trim() || selectedTechs.length === 0) return;
    playTurn(textInput, selectedTechs);
    setTextInput('');
    setSelectedTechs([]);
  };

  const copyStory = () => {
    if (!gameState?.story) return;
    const storyText = gameState.story
      .filter(seg => seg.playerId !== 'system')
      .map(seg => `${seg.playerName}：${seg.text}`)
      .join('\n\n');
    navigator.clipboard.writeText(storyText);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  if (!gameState) {
    return (
      <div style={{
        background: '#1e1f2e',
        borderRadius: '24px',
        padding: '40px',
        maxWidth: '600px',
        margin: '0 auto',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
      }}>
        <h2 style={{ fontSize: '24px', marginBottom: '24px', textAlign: 'center' }}>
          🎮 开始新游戏
        </h2>
        
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', opacity: 0.8 }}>
            玩家名称（用逗号分隔）
          </label>
          <input
            value={playerNames}
            onChange={e => setPlayerNames(e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '12px',
              border: '1px solid rgba(255,255,255,0.1)',
              background: '#0f0f1a',
              color: 'white',
              fontSize: '14px',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', opacity: 0.8 }}>
            起始场景
          </label>
          <select
            value={selectedScene}
            onChange={e => setSelectedScene(e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '12px',
              border: '1px solid rgba(255,255,255,0.1)',
              background: '#0f0f1a',
              color: 'white',
              fontSize: '14px',
              boxSizing: 'border-box',
            }}
          >
            {STARTING_SCENES.map(s => (
              <option key={s.id} value={s.id}>
                {s.name} - {s.description}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '28px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', opacity: 0.8 }}>
            回合数：{maxRounds}
          </label>
          <input
            type="range"
            min={3}
            max={10}
            value={maxRounds}
            onChange={e => setMaxRounds(Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>

        <button
          onClick={handleStart}
          style={{
            width: '100%',
            padding: '14px',
            borderRadius: '12px',
            border: 'none',
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            color: 'white',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          🚀 开始游戏
        </button>

        <div style={{
          marginTop: '24px',
          padding: '16px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '12px',
          fontSize: '13px',
          lineHeight: '1.6',
          opacity: 0.8,
        }}>
          <h3 style={{ marginTop: 0, fontSize: '14px' }}>📖 游戏说明</h3>
          <p>1. 输入玩家名称，选择起始场景</p>
          <p>2. 每回合选择写作技巧卡，创作故事片段</p>
          <p>3. 不同技巧卡组合可触发连击效果</p>
          <p>4. 共同完成一段独特的协作叙事</p>
          <p>5. 开启 AI 助手获取创作建议</p>
        </div>
      </div>
    );
  }

  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const isFinished = gameState.phase === 'finished';

  return (
    <div>
      {/* 游戏状态栏 */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
        padding: '16px 24px',
        background: '#1e1f2e',
        borderRadius: '16px',
        flexWrap: 'wrap',
        gap: '12px',
      }}>
        <div>
          <span style={{ fontSize: '14px', opacity: 0.7 }}>回合 </span>
          <span style={{ fontSize: '20px', fontWeight: 'bold' }}>
            {gameState.round}/{gameState.maxRounds}
          </span>
        </div>
        <div style={{
          padding: '8px 16px',
          borderRadius: '20px',
          background: 'rgba(255,255,255,0.1)',
        }}>
          当前玩家：<span style={{ color: currentPlayer.color, fontWeight: 'bold' }}>
            {currentPlayer.name}
          </span>
        </div>
        <button
          onClick={copyStory}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'transparent',
            color: 'white',
            cursor: 'pointer',
            fontSize: '13px',
          }}
        >
          {copySuccess ? '✅ 已复制' : '📋 复制故事'}
        </button>
        <button
          onClick={resetGame}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'transparent',
            color: 'white',
            cursor: 'pointer',
            fontSize: '13px',
          }}
        >
          🔄 重新开始
        </button>
      </div>

      <div style={{
        display: 'flex',
        gap: '20px',
        flexWrap: 'wrap',
      }}>
        {/* 左侧：叙事状态 */}
        <div style={{
          flex: '1 1 200px',
          minWidth: '180px',
          background: '#1e1f2e',
          borderRadius: '16px',
          padding: '20px',
        }}>
          <h3 style={{ marginTop: 0, marginBottom: '16px', fontSize: '16px' }}>
            📊 叙事状态
          </h3>
          {Object.entries(gameState.narrativeState.emotional).map(([key, value]) => (
            <div key={key} style={{ marginBottom: '12px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '13px',
                marginBottom: '4px',
              }}>
                <span>{key}</span>
                <span>{value}</span>
              </div>
              <div style={{
                height: '6px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '3px',
                overflow: 'hidden',
              }}>
                <div style={{
                  height: '100%',
                  width: `${Math.min(Math.abs(value) * 10, 100)}%`,
                  background: value > 0 ? '#22c55e' : '#ef4444',
                  borderRadius: '3px',
                  transition: 'width 0.3s ease',
                }} />
              </div>
            </div>
          ))}
          
          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '13px', opacity: 0.7, marginBottom: '8px' }}>叙事指标</div>
            {Object.entries(gameState.narrativeState.narrative).map(([key, value]) => (
              <div key={key} style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '13px',
                marginBottom: '6px',
              }}>
                <span>{key}</span>
                <span style={{ color: '#667eea' }}>{value}</span>
              </div>
            ))}
          </div>
          
          <div style={{
            marginTop: '12px',
            padding: '10px',
            background: 'rgba(102, 126, 234, 0.15)',
            borderRadius: '8px',
            fontSize: '13px',
          }}>
            <span style={{ opacity: 0.7 }}>节奏：</span>
            <span style={{ fontWeight: 'bold' }}>
              {gameState.narrativeState.rhythm.current}
            </span>
            <span style={{ opacity: 0.7, marginLeft: '8px' }}>
              (强度 {gameState.narrativeState.rhythm.intensity})
            </span>
          </div>
        </div>

        {/* 中间：写作区 */}
        <div style={{
          flex: '2 1 300px',
          minWidth: '280px',
          background: '#1e1f2e',
          borderRadius: '16px',
          padding: '20px',
        }}>
          <h3 style={{ marginTop: 0, marginBottom: '16px', fontSize: '16px' }}>
            ✍️ 创作片段
          </h3>
          
          {!isFinished ? (
            <>
              <textarea
                value={textInput}
                onChange={e => setTextInput(e.target.value)}
                placeholder="写下你的故事片段..."
                rows={4}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: '#0f0f1a',
                  color: 'white',
                  fontSize: '14px',
                  resize: 'vertical',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit',
                }}
              />
              
              <div style={{ marginTop: '16px', marginBottom: '16px' }}>
                <div style={{ fontSize: '13px', opacity: 0.7, marginBottom: '10px' }}>
                  选择技巧卡（可多选）
                </div>
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}>
                  {currentPlayer.hand.map(card => (
                    <button
                      key={card.id}
                      onClick={() => setSelectedTechs(prev => 
                        prev.includes(card.id) 
                          ? prev.filter(id => id !== card.id) 
                          : [...prev, card.id]
                      )}
                      title={card.description}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '20px',
                        border: 'none',
                        background: selectedTechs.includes(card.id) 
                          ? 'linear-gradient(135deg, #667eea, #764ba2)' 
                          : 'rgba(255,255,255,0.1)',
                        color: 'white',
                        cursor: 'pointer',
                        fontSize: '13px',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {card.name}
                    </button>
                  ))}
                </div>
              </div>
              
              <button
                onClick={handleSubmit}
                disabled={!textInput.trim() || selectedTechs.length === 0}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '12px',
                  border: 'none',
                  background: !textInput.trim() || selectedTechs.length === 0
                    ? 'rgba(255,255,255,0.1)'
                    : 'linear-gradient(135deg, #667eea, #764ba2)',
                  color: 'white',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: !textInput.trim() || selectedTechs.length === 0 ? 'not-allowed' : 'pointer',
                  opacity: !textInput.trim() || selectedTechs.length === 0 ? 0.5 : 1,
                }}
              >
                🚀 提交片段
              </button>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <h3 style={{ fontSize: '24px', marginBottom: '16px' }}>
                🎉 游戏结束
              </h3>
              <p style={{ opacity: 0.7, marginBottom: '24px' }}>
                你们共同创作了一段精彩的故事！
              </p>
              <button
                onClick={resetGame}
                style={{
                  padding: '12px 24px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #667eea, #764ba2)',
                  color: 'white',
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                🔄 再来一局
              </button>
            </div>
          )}
        </div>

        {/* 右侧：故事历史 */}
        <div style={{
          flex: '1.5 1 250px',
          minWidth: '220px',
          background: '#1e1f2e',
          borderRadius: '16px',
          padding: '20px',
          maxHeight: '600px',
          overflowY: 'auto',
        }}>
          <h3 style={{ marginTop: 0, marginBottom: '16px', fontSize: '16px' }}>
            📜 故事卷轴
          </h3>
          
          {gameState.story.map((seg, index) => (
            <div
              key={seg.id}
              style={{
                marginBottom: '16px',
                paddingLeft: '16px',
                borderLeft: `3px solid ${
                  seg.playerId === 'system' ? '#667eea' :
                  gameState.players.find(p => p.id === seg.playerId)?.color || '#888'
                }`,
              }}
            >
              <div style={{
                fontSize: '12px',
                opacity: 0.6,
                marginBottom: '4px',
              }}>
                {seg.playerName} · {new Date(seg.timestamp).toLocaleTimeString()}
                {index === gameState.story.length - 1 && (
                  <span style={{ color: '#22c55e', marginLeft: '8px' }}>✨ 最新</span>
                )}
              </div>
              <div style={{ fontSize: '14px', lineHeight: '1.5' }}>
                {seg.text}
              </div>
              {seg.techniques.length > 0 && (
                <div style={{
                  fontSize: '11px',
                  opacity: 0.5,
                  marginTop: '6px',
                }}>
                  技巧：{seg.techniques.map(t => 
                    TECHNIQUE_CARDS.find(c => c.id === t)?.name
                  ).filter(Boolean).join(', ')}
                </div>
              )}
              {seg.chains && seg.chains.length > 0 && (
                <div style={{
                  fontSize: '11px',
                  color: '#facc15',
                  marginTop: '4px',
                }}>
                  ⚡ 连击：{seg.chains.map(c => c.bonus).join(', ')}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
