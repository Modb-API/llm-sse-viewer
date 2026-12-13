# SSE 流式响应解析器 · LLM Stream Viewer

[English](README.en.md)

从已保存的 SSE 文本还原增量回答，按候选序号拆分输出，标注结束事件和异常数据。

[在线使用](https://modb-api.github.io/llm-sse-viewer/) · [AI 模型选型与接入指南](https://modb-api.github.io/ai-model-guide/) · [ModbAPI 模型与价格](https://modbapi.com/zh/?utm_source=github&utm_medium=referral&utm_campaign=llm-sse-viewer&utm_content=readme)

## 使用方法

### 1. 保留事件边界

粘贴已有响应正文，保留 data: 前缀和空行。支持常见 choices 文本增量、response.output_text.delta 和 content_block_delta 的文本片段。

### 2. 区分候选

同一序号按到达顺序拼接，不同候选分开显示。工具参数和其他非文本字段保留在事件明细里。

### 3. 检查结束信号

识别 [DONE]、response.completed 和 message_stop。没有这些标记时请对照原始日志；标记缺失本身不能证明连接异常。

## 可复现示例

默认样例由两个文本片段和一个结束标记组成，拼接为“清晨，湖面起了薄雾。”切换到明细可导出三个事件。解析离线记录，不推测首字延迟。

## 本地运行与隐私

下载仓库后直接打开 `index.html`，无需依赖、构建步骤或 API Key。输入和计算结果只存在于当前页面，不会发送给模型服务。导出文件会保留在本机；刷新前请先下载需要的结果。

页面入口为 `index.html`，逻辑在 `app.js`，样式在 `style.css`。发布时将 GitHub Pages 指向 `main` 分支根目录。报告问题请使用脱敏样例并附上预期结果。

## 怎样排查流式文字缺失？

按候选序号分别查看增量片段，再回到原始事件核对结束标记和解析失败的行。

[GPT 兼容接口：Chat Completions 与 Responses 怎么迁移？](https://modb-api.github.io/ai-model-guide/guide-gpt-protocols.html) · [gpt-6.2-sol](https://modb-api.github.io/ai-model-guide/gpt-6.2-sol.html) · [gpt-6.3-astra](https://modb-api.github.io/ai-model-guide/gpt-6.3-astra.html) · [模型 JSON 输出检查器 · JSON Output Checker](https://modb-api.github.io/llm-json-checker/) · [AI 编程助手 · 配置指南](https://modb-api.github.io/ai-coding-api-guide/)
