const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  generateOpenAICompatible: (request) => ipcRenderer.invoke('llm:generate-openai-compatible', request),
  testOpenAICompatible: (request) => ipcRenderer.invoke('llm:test-openai-compatible', request),
});
