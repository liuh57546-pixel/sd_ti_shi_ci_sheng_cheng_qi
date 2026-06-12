export {};

declare global {
  interface Window {
    electronAPI?: {
      generateOpenAICompatible: (request: {
        baseURL: string;
        apiKey: string;
        modelId: string;
        messages: Array<{ role: string; content: string }>;
      }) => Promise<string>;
      testOpenAICompatible: (request: {
        baseURL: string;
        apiKey: string;
        modelId: string;
      }) => Promise<string>;
    };
  }
}
