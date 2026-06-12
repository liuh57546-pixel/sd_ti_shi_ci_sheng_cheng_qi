# AI短剧分镜提示词工厂

一个 Windows 桌面应用 MVP：把完整短剧剧本拆成多组固定 15 秒 AI 视频提示词，适配 Seedance 2.0、可灵、Veo、Runway 等模型。

## 项目创建命令

```bash
npm create vite@latest ai-short-drama-prompt-factory -- --template react-ts
cd ai-short-drama-prompt-factory
npm install
npm install @tauri-apps/api lucide-react clsx
npm install -D @tauri-apps/cli tailwindcss@3 postcss autoprefixer
```

## 当前文件结构

```text
src/
  App.tsx
  main.tsx
  pages/
    ScriptInputPage.tsx
    GenerateSettingsPage.tsx
    ModelSettingsPage.tsx
    ResultPage.tsx
    HistoryPage.tsx
  components/
    DialogueRiskPanel.tsx
    ExportButtons.tsx
    FormControls.tsx
    HistoryList.tsx
    PromptCard.tsx
    QualityScore.tsx
    TimelineTable.tsx
  data/
    defaultProviders.ts
    genres.ts
    promptRules.ts
    videoModels.ts
  utils/
    dialogueUtils.ts
    exporters.ts
    llmClient.ts
    promptBuilder.ts
    storage.ts
    validators.ts
  types/
    index.ts

src-tauri/
  tauri.conf.json
  Cargo.toml
  build.rs
  src/
    main.rs
    commands/
      export.rs
      file.rs
      llm.rs
      storage.rs
    db/
      migrations.rs
      sqlite.rs
    security/
      key_store.rs
    providers/
      openai_compatible.rs
      google.rs
      baidu.rs
      volcengine.rs
```

## 安装依赖

```bash
npm install
```

Tauri 打包还需要安装 Rust 和 Windows WebView2。安装 Rust 后确认：

```bash
rustc --version
cargo --version
```

## 运行开发环境

前端网页预览：

```bash
npm run dev
```

桌面开发模式：

```bash
npm run desktop:dev
```

## 打包 Windows 安装包

```bash
npm run desktop:build
```

安装包会输出到：

```text
src-tauri/target/release/bundle/
```

## 添加新的 API 厂商

1. 在 `src/data/defaultProviders.ts` 增加 provider 配置。
2. 如果是 OpenAI Compatible，只需要配置 `baseURL`、`requestType: "openai-compatible"` 和模型列表。
3. 如果是原生接口，在 `src-tauri/src/providers/` 增加 provider 模块。
4. 在 `src-tauri/src/commands/llm.rs` 增加对应请求函数。
5. 在 `src/utils/llmClient.ts` 中按 `providerId` 分发调用。

## 添加新的模型

可以在应用的「模型设置」页面直接新增或修改模型槽位。默认配置文件是：

```text
src/data/defaultProviders.ts
```

每个模型结构：

```ts
{
  id: "model-id",
  displayName: "Model Name",
  providerId: "provider-id",
  contextLength: 128000,
  enabled: true,
  notes: ""
}
```

## 添加新的剧本类型模板

编辑：

```text
src/data/genres.ts
```

新增 `GenreRule`，需要包含人物关系、冲突方式、爽点、结尾钩子、镜头风格、台词风格、反应镜头、动作锚点和情绪曲线。

## MVP 当前支持功能

- 剧名、集数、完整剧本输入
- 导入 txt / md
- 剧本类型选择
- 生成组数选择，单组固定 `15 seconds`
- 目标视频模型和输出风格选择
- American English 短台词规则内置
- OpenAI Compatible 接口调用
- 自定义 Base URL、API Key、模型 ID
- 连接测试
- 内置短剧导演系统提示词
- 每组固定五段时间轴：0-3s、3-6s、6-10s、10-13s、13-15s
- 结果页分组列表、分镜表、完整提示词、精简提示词、负面提示词、英文台词风险、质量评分
- 一键复制全部/单组
- 导出 TXT / JSON
- localStorage 历史记录和设置保存
- Tauri/Rust 侧预留 SQLite、文件导出、OpenAI Compatible 调用、key store 模块

## 后续扩展建议

- 把前端 localStorage 存储切换到 Tauri SQLite 命令
- 用 Windows Credential Manager 替换 MVP 的本地 API Key 保存
- 增加 Google、百度千帆、火山方舟原生接口
- 增加单组重新生成和批量重新生成
- 增加 Markdown / CSV 导出
- 增加 Prompt 模板编辑器
- 自动压缩过长英文台词
- 增加分镜可视化时间轴和镜头密度分析
