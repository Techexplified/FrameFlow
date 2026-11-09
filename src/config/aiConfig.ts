declare const process: {
  env: {
    OPENROUTER_API_KEY?: string;
  };
};

export const AI_CONFIG = {
  openRouterApiKey: (typeof process !== 'undefined' && process.env?.OPENROUTER_API_KEY) || '',

  models: [
    'google/gemini-2.0-flash-001',    
    'openai/gpt-4o-mini',               
    'anthropic/claude-3.5-haiku',      
    'meta-llama/llama-3.3-70b-instruct' 
  ],

  endpoint: 'https://openrouter.ai/api/v1/chat/completions',
};
