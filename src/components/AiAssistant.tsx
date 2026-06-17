import { useState, useCallback } from 'react';
import { aiService } from '../services/aiService';
import { GameState } from '../hooks/useGame';
import { StorySegment } from '../types';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface AiAssistantProps {
  gameState: GameState | null;
  story: StorySegment[];
}

export function AiAssistant({ gameState, story }: AiAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const getContextPrompt = useCallback(() => {
    if (!gameState) return '';
    
    const storyText = story
      .filter(seg => seg.playerId !== 'system')
      .map(seg => `${seg.playerName}: ${seg.text}`)
      .join('\n');
    
    return `当前游戏状态：
- 回合：${gameState.round}/${gameState.maxRounds}
- 叙事状态：浸润性${gameState.narrativeState.emotional.浸润性}，疏离感${gameState.narrativeState.emotional.疏离感}，紧张度${gameState.narrativeState.emotional.紧张度}
- 节奏：${gameState.narrativeState.rhythm.current}

已创作的故事：
${storyText || '（故事刚开始）'}

请作为写作助手，基于当前叙事状态给出创作建议。可以建议：
1. 接下来适合写什么内容
2. 使用什么写作技巧
3. 如何推进情节

请用中文回答，简洁有力。`;
  }, [gameState, story]);

  const sendMessage = useCallback(async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: inputValue.trim(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const contextPrompt = getContextPrompt();
      const aiMessages = [
        {
          role: 'system' as const,
          content: `你是一位专业的叙事写作教练，擅长协作叙事游戏的引导。\n\n${contextPrompt}`,
        },
        ...messages.map(m => ({
          role: m.role === 'user' ? 'user' as const : 'assistant' as const,
          content: m.content,
        })),
        {
          role: 'user' as const,
          content: userMessage.content,
        },
      ];

      const response = await aiService.chatCompletion(aiMessages);

      const assistantMessage: Message = {
        id: `msg-${Date.now()}-assistant`,
        role: 'assistant',
        content: response,
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error:', error);
      const errorMessage: Message = {
        id: `msg-${Date.now()}-error`,
        role: 'assistant',
        content: '抱歉，AI 服务暂时不可用，请稍后重试。',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [inputValue, isLoading, messages, getContextPrompt]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }, [sendMessage]);

  const getQuickSuggestion = useCallback(async () => {
    setIsLoading(true);
    try {
      const contextPrompt = getContextPrompt();
      const response = await aiService.chatCompletion([
        {
          role: 'system',
          content: `你是一位专业的叙事写作教练。请基于当前游戏状态给出3个简短的创作建议。\n\n${contextPrompt}\n\n请用 bullet points 列出3个建议，每个建议不超过20字。`,
        },
      ]);

      const assistantMessage: Message = {
        id: `msg-${Date.now()}-suggestion`,
        role: 'assistant',
        content: response,
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [getContextPrompt]);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      minHeight: '500px',
      background: '#1e1f2e',
      borderRadius: '16px',
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '16px 20px',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        color: 'white',
        fontWeight: 'bold',
        fontSize: '15px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span>🤖 AI 写作助手</span>
        <button
          onClick={getQuickSuggestion}
          disabled={isLoading}
          style={{
            padding: '6px 12px',
            borderRadius: '12px',
            border: '1px solid rgba(255,255,255,0.3)',
            background: 'rgba(255,255,255,0.15)',
            color: 'white',
            cursor: 'pointer',
            fontSize: '12px',
          }}
        >
          💡 获取建议
        </button>
      </div>

      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '16px',
        background: '#0f0f1a',
      }}>
        {messages.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: 'rgba(255,255,255,0.4)',
            fontSize: '14px',
          }}>
            <p style={{ marginBottom: '8px' }}>👋 我是你的 AI 写作助手</p>
            <p>可以帮你：</p>
            <ul style={{ textAlign: 'left', display: 'inline-block', marginTop: '12px' }}>
              <li>分析当前叙事状态</li>
              <li>提供创作方向建议</li>
              <li>推荐写作技巧</li>
              <li>续写故事片段</li>
            </ul>
          </div>
        ) : (
          messages.map(message => (
            <div
              key={message.id}
              style={{
                marginBottom: '16px',
                display: 'flex',
                justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
              }}
            >
              <div style={{
                maxWidth: '85%',
                padding: '12px 16px',
                borderRadius: message.role === 'user'
                  ? '16px 16px 4px 16px'
                  : '16px 16px 16px 4px',
                background: message.role === 'user' 
                  ? 'rgba(102, 126, 234, 0.3)' 
                  : 'rgba(255,255,255,0.05)',
                color: 'white',
                fontSize: '13px',
                lineHeight: '1.5',
                whiteSpace: 'pre-wrap',
              }}>
                {message.content}
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div style={{
            display: 'flex',
            justifyContent: 'flex-start',
            marginBottom: '16px',
          }}>
            <div style={{
              padding: '12px 16px',
              borderRadius: '16px 16px 16px 4px',
              background: 'rgba(255,255,255,0.05)',
              color: 'rgba(255,255,255,0.5)',
              fontSize: '13px',
            }}>
              思考中...
            </div>
          </div>
        )}
      </div>

      <div style={{
        padding: '12px',
        background: '#1e1f2e',
        borderTop: '1px solid rgba(255,255,255,0.05)',
      }}>
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="询问创作建议..."
          disabled={isLoading}
          rows={2}
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.1)',
            background: '#0f0f1a',
            color: 'white',
            resize: 'none',
            fontSize: '13px',
            fontFamily: 'inherit',
            boxSizing: 'border-box',
          }}
        />
        <button
          onClick={sendMessage}
          disabled={isLoading || !inputValue.trim()}
          style={{
            marginTop: '8px',
            width: '100%',
            padding: '10px',
            borderRadius: '10px',
            border: 'none',
            background: isLoading || !inputValue.trim()
              ? 'rgba(255,255,255,0.1)'
              : 'linear-gradient(135deg, #667eea, #764ba2)',
            color: 'white',
            cursor: isLoading || !inputValue.trim() ? 'not-allowed' : 'pointer',
            fontSize: '13px',
            fontWeight: 'bold',
            opacity: isLoading || !inputValue.trim() ? 0.5 : 1,
          }}
        >
          {isLoading ? '发送中...' : '发送'}
        </button>
      </div>
    </div>
  );
}
