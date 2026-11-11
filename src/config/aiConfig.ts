declare const process: {
  env: {
    OPENROUTER_API_KEY?: string;
  };
};

export const AI_CONFIG = {
  openRouterApiKey: (typeof process !== 'undefined' && process.env?.OPENROUTER_API_KEY) || '',

  models: [
    'meta-llama/llama-3.3-70b-instruct:free',
    'google/gemma-3-27b-it:free',
    'openrouter/free',
  ],

  endpoint: 'https://openrouter.ai/api/v1/chat/completions',
};
