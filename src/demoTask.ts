import { aiService } from './services/aiService';

async function runDemoTask() {
  console.log('=== OpenAI Codex Task: 斐波那契数列 ===\n');
  
  console.log('Task: 写出斐波那契数列的第二项');
  const prompt = `写一个 Python 函数来计算斐波那契数列，然后告诉我斐波那契数列的第二项是多少。
  
斐波那契数列定义：
F(0) = 0
F(1) = 1
F(n) = F(n-1) + F(n-2)`;
  
  const result = await aiService.generateCode(prompt);
  console.log('Codex Response:\n', result);
  
  console.log('\n=== Task Completed ===');
}

runDemoTask();
