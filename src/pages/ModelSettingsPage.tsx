import { Plus, Save, Wifi } from 'lucide-react';
import type { AppSettings, ProviderConfig } from '../types';
import { Button, Field, inputClass, selectClass } from '../components/FormControls';
import { testOpenAICompatible } from '../utils/llmClient';
import { useState } from 'react';

export function ModelSettingsPage({
  settings,
  providers,
  onSettingsChange,
  onProvidersChange,
}: {
  settings: AppSettings;
  providers: ProviderConfig[];
  onSettingsChange: (settings: AppSettings) => void;
  onProvidersChange: (providers: ProviderConfig[]) => void;
}) {
  const [message, setMessage] = useState('');
  const provider = providers.find((item) => item.id === settings.lastProviderId) ?? providers[0];
  const models = provider?.models ?? [];

  const updateSettings = (patch: Partial<AppSettings>) => onSettingsChange({ ...settings, ...patch });
  const updateProvider = (patch: Partial<ProviderConfig>) => {
    onProvidersChange(providers.map((item) => (item.id === provider.id ? { ...item, ...patch } : item)));
  };

  function updateModel(index: number, id: string) {
    const nextModels = provider.models.map((model, modelIndex) => (modelIndex === index ? { ...model, id, displayName: id } : model));
    updateProvider({ models: nextModels });
    updateSettings({ lastModelId: id });
  }

  async function testConnection() {
    setMessage('正在测试连接...');
    try {
      const result = await testOpenAICompatible(settings.baseURL || provider.baseURL, settings.apiKey, settings.lastModelId);
      setMessage(result);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '连接失败');
    }
  }

  return (
    <div className="grid gap-5">
      <header>
        <h1 className="text-2xl font-bold text-ink">模型设置</h1>
        <p className="mt-1 text-sm text-muted">MVP 优先支持 OpenAI Compatible；其他厂商已预留配置槽位。</p>
      </header>

      <section className="grid gap-4 rounded-md border border-line bg-white p-5 shadow-soft md:grid-cols-2">
        <Field label="API 厂商">
          <select
            className={selectClass}
            value={settings.lastProviderId}
            onChange={(event) => {
              const next = providers.find((item) => item.id === event.target.value)!;
              updateSettings({ lastProviderId: next.id, lastModelId: next.models[0]?.id ?? '', baseURL: next.baseURL });
            }}
          >
            {providers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="模型">
          <select className={selectClass} value={settings.lastModelId} onChange={(event) => updateSettings({ lastModelId: event.target.value })}>
            {models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.displayName}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Base URL">
          <input className={inputClass} value={settings.baseURL || provider.baseURL} onChange={(event) => updateSettings({ baseURL: event.target.value })} />
        </Field>

        <Field label="API Key" hint="MVP 使用本地存储保存；Tauri 版本已预留 security/key_store.rs。">
          <input className={inputClass} type="password" value={settings.apiKey} onChange={(event) => updateSettings({ apiKey: event.target.value })} />
        </Field>

        <div className="md:col-span-2">
          <div className="mb-2 text-sm font-semibold text-ink">模型槽位</div>
          <div className="grid gap-2 md:grid-cols-2">
            {models.map((model, index) => (
              <input key={`${model.providerId}-${index}`} className={inputClass} value={model.id} onChange={(event) => updateModel(index, event.target.value)} />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 md:col-span-2">
          <Button onClick={testConnection}>
            <Wifi size={16} />
            测试连接
          </Button>
          <Button variant="ghost" onClick={() => updateProvider({ models: [...provider.models, { id: 'new-model', displayName: 'new-model', providerId: provider.id, contextLength: 32000, enabled: true, notes: '' }] })}>
            <Plus size={16} />
            新增模型
          </Button>
          <Button variant="secondary">
            <Save size={16} />
            自动保存
          </Button>
          {message ? <span className="text-sm text-muted">{message}</span> : null}
        </div>
      </section>
    </div>
  );
}
