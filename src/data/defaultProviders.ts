import type { ProviderConfig } from '../types';

export const defaultProviders: ProviderConfig[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    baseURL: 'https://api.openai.com/v1',
    requestType: 'openai-compatible',
    enabled: true,
    models: [
      { id: 'gpt-5.5', displayName: 'GPT-5.5', providerId: 'openai', contextLength: 1000000, enabled: true, notes: 'OpenAI flagship model' },
      { id: 'gpt-5.4', displayName: 'GPT-5.4', providerId: 'openai', contextLength: 1000000, enabled: true, notes: 'OpenAI professional work model' },
      { id: 'gpt-5.4-mini', displayName: 'GPT-5.4 mini', providerId: 'openai', contextLength: 400000, enabled: true, notes: 'OpenAI low-latency mini model' },
      { id: 'gpt-5.4-nano', displayName: 'GPT-5.4 nano', providerId: 'openai', contextLength: 400000, enabled: true, notes: 'OpenAI low-cost nano model' },
    ],
  },
  {
    id: 'google',
    name: 'Google Gemini',
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai',
    requestType: 'openai-compatible',
    enabled: true,
    models: [
      { id: 'gemini-3.5-flash', displayName: 'Gemini 3.5 Flash', providerId: 'google', contextLength: 1000000, enabled: true, notes: 'Current Gemini 3 stable flash model' },
      { id: 'gemini-3.1-pro-preview', displayName: 'Gemini 3.1 Pro Preview', providerId: 'google', contextLength: 1000000, enabled: true, notes: 'Advanced reasoning preview' },
      { id: 'gemini-3-flash-preview', displayName: 'Gemini 3 Flash Preview', providerId: 'google', contextLength: 1000000, enabled: true, notes: 'Frontier flash preview' },
      { id: 'gemini-3.1-flash-lite', displayName: 'Gemini 3.1 Flash-Lite', providerId: 'google', contextLength: 1000000, enabled: true, notes: 'Low-cost fast Gemini 3 model' },
    ],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    baseURL: 'https://api.deepseek.com',
    requestType: 'openai-compatible',
    enabled: true,
    models: [
      { id: 'deepseek-v4-flash', displayName: 'DeepSeek V4 Flash', providerId: 'deepseek', contextLength: 1000000, enabled: true, notes: 'Current V4 flash, supports thinking and non-thinking modes' },
      { id: 'deepseek-v4-pro', displayName: 'DeepSeek V4 Pro', providerId: 'deepseek', contextLength: 1000000, enabled: true, notes: 'Current V4 pro' },
      { id: 'deepseek-v3.2', displayName: 'DeepSeek V3.2', providerId: 'deepseek', contextLength: 128000, enabled: true, notes: 'Latest V3 generation available through compatible platforms' },
      { id: 'deepseek-v3.2-think', displayName: 'DeepSeek V3.2 Think', providerId: 'deepseek', contextLength: 144000, enabled: true, notes: 'Thinking variant where supported' },
    ],
  },
  {
    id: 'baidu-qianfan',
    name: '百度千帆',
    baseURL: 'https://qianfan.baidubce.com/v2',
    requestType: 'openai-compatible',
    enabled: true,
    models: [
      { id: 'ernie-5.0', displayName: 'ERNIE 5.0', providerId: 'baidu-qianfan', contextLength: 128000, enabled: true, notes: 'Qianfan recommended flagship' },
      { id: 'ernie-x1.1', displayName: 'ERNIE X1.1', providerId: 'baidu-qianfan', contextLength: 64000, enabled: true, notes: 'Qianfan recommended reasoning model' },
      { id: 'ernie-4.5-turbo-128k', displayName: 'ERNIE 4.5 Turbo 128K', providerId: 'baidu-qianfan', contextLength: 128000, enabled: true, notes: 'Qianfan recommended turbo model' },
      { id: 'deepseek-v4-pro', displayName: 'DeepSeek V4 Pro', providerId: 'baidu-qianfan', contextLength: 1000000, enabled: true, notes: 'Qianfan recommended DeepSeek flagship' },
    ],
  },
  {
    id: 'volcengine',
    name: '火山引擎方舟',
    baseURL: 'https://ark.cn-beijing.volces.com/api/v3',
    requestType: 'openai-compatible',
    enabled: true,
    models: [
      { id: 'doubao-seed-2-0-pro-260215', displayName: 'Doubao Seed 2.0 Pro', providerId: 'volcengine', contextLength: 256000, enabled: true, notes: 'Seed 2.0 pro model' },
      { id: 'doubao-seed-2-0-lite-260428', displayName: 'Doubao Seed 2.0 Lite', providerId: 'volcengine', contextLength: 256000, enabled: true, notes: 'Seed 2.0 lite model' },
      { id: 'doubao-seed-1-6-251015', displayName: 'Doubao Seed 1.6', providerId: 'volcengine', contextLength: 256000, enabled: true, notes: 'Seed 1.6 all-in-one model' },
      { id: 'doubao-seed-1-6-flash-251015', displayName: 'Doubao Seed 1.6 Flash', providerId: 'volcengine', contextLength: 256000, enabled: true, notes: 'Seed 1.6 low-latency model' },
    ],
  },
];
