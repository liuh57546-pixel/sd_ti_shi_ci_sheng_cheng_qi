import { invoke } from '@tauri-apps/api/core';
import { buildMessages } from './promptBuilder';
import { extractJson, normalizeResult } from './validators';
import type { GenerationRequest, GenerationResult } from '../types';

interface ChatCompletionResponse {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
}

export async function generateWithOpenAICompatible(request: GenerationRequest): Promise<GenerationResult> {
  if (!request.apiKey.trim()) throw new Error('请先填写 API Key。');
  if (!request.baseURL.trim()) throw new Error('请先填写 Base URL。');

  if (window.electronAPI) {
    const content = await window.electronAPI.generateOpenAICompatible({
      baseURL: request.baseURL,
      apiKey: request.apiKey,
      modelId: request.modelId,
      messages: buildMessages(request),
    });
    return normalizeResult(extractJson(content), {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      providerId: request.providerId,
      modelId: request.modelId,
      genre: request.genre,
    });
  }

  const isTauri = Boolean((window as unknown as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__);
  if (isTauri) {
    const response = await invoke<{ content: string }>('generate_openai_compatible', {
      request: {
        base_url: request.baseURL,
        api_key: request.apiKey,
        model: request.modelId,
        messages: buildMessages(request),
      },
    });
    return normalizeResult(extractJson(response.content), {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      providerId: request.providerId,
      modelId: request.modelId,
      genre: request.genre,
    });
  }

  const url = `${request.baseURL.replace(/\/$/, '')}/chat/completions`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${request.apiKey}`,
    },
    body: JSON.stringify({
      model: request.modelId,
      messages: buildMessages(request),
      temperature: 0.35,
      response_format: { type: 'json_object' },
    }),
  });

  const data = (await response.json()) as ChatCompletionResponse;
  if (!response.ok) {
    throw new Error(data.error?.message ?? `请求失败：${response.status}`);
  }

  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('模型返回为空。');
  return normalizeResult(extractJson(content), {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    providerId: request.providerId,
    modelId: request.modelId,
    genre: request.genre,
  });
}

export async function testOpenAICompatible(baseURL: string, apiKey: string, modelId: string): Promise<string> {
  if (window.electronAPI) {
    return window.electronAPI.testOpenAICompatible({ baseURL, apiKey, modelId });
  }

  const isTauri = Boolean((window as unknown as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__);
  if (isTauri) {
    return invoke<string>('test_openai_compatible', {
      request: {
        base_url: baseURL,
        api_key: apiKey,
        model: modelId,
        messages: [{ role: 'user', content: 'Reply with OK.' }],
      },
    });
  }

  const url = `${baseURL.replace(/\/$/, '')}/chat/completions`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: modelId,
      messages: [{ role: 'user', content: 'Reply with OK.' }],
      temperature: 0,
      max_tokens: 8,
    }),
  });
  if (!response.ok) return `连接失败：${response.status}`;
  return '连接成功';
}
