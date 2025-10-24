# AI 服务模块

本模块封装了对 qwen/qwen2.5-vl-72b-instruct 视觉大模型的调用，提供智能图片描述和搜索意图理解功能。

## API 配置

### Base URL
```
https://api.ppinfra.com/openai
```

### 端点
- `/v1/chat/completions` - 聊天完成接口
- `/v1/completions` - 文本完成接口
- `/v1/batch-api` - 批量API接口

### 模型
```
qwen/qwen2.5-vl-72b-instruct
```

## 环境变量

在 `.env` 文件中配置 API Key：

```env
TARO_APP_AI_API_KEY=your_api_key_here
```

## 功能说明

### 1. 生成图片描述 (generateImageDescriptions)

在用户发布笔记时调用，根据笔记的标题、内容和图片，生成详细的图片描述。

**参数：**
- `title: string` - 笔记标题
- `content: string` - 笔记内容
- `imageUrls: string[]` - 图片URL数组

**返回：**
- `Promise<string>` - 图片描述文本

**使用示例：**
```typescript
import { generateImageDescriptions } from '@/services/ai'

const description = await generateImageDescriptions(
  '美食分享',
  '今天做了一道美味的红烧肉',
  ['https://example.com/image1.jpg', 'https://example.com/image2.jpg']
)
```

**AI 生成内容：**
- 图片中的主要元素和场景
- 图片的风格和色调
- 图片与笔记内容的关联性
- 图片传达的情感或氛围

### 2. 生成搜索意图 (generateSearchIntent)

在用户进行搜索时调用，根据输入的文字和图片，总结用户的搜索意图。

**参数：**
- `searchText: string` - 搜索文字
- `imageUrl?: string` - 搜索图片URL（可选）

**返回：**
- `Promise<string>` - 搜索意图总结

**使用示例：**
```typescript
import { generateSearchIntent } from '@/services/ai'

// 纯文字搜索
const intent1 = await generateSearchIntent('红烧肉做法')

// 文字 + 图片搜索
const intent2 = await generateSearchIntent(
  '这是什么菜',
  'https://example.com/food.jpg'
)
```

**AI 生成内容：**
- 提取关键词
- 理解搜索意图
- 结合图片内容（如果有）
- 生成便于数据库搜索的查询文本

### 3. 测试 AI 连接 (testAIConnection)

测试 AI API 是否可用。

**返回：**
- `Promise<boolean>` - 连接是否成功

**使用示例：**
```typescript
import { testAIConnection } from '@/services/ai'

const isConnected = await testAIConnection()
if (isConnected) {
  console.log('AI API 连接成功')
} else {
  console.log('AI API 连接失败')
}
```

## 工作流程

### 发布笔记流程

1. 用户输入标题和内容
2. 用户选择图片
3. 上传图片到 Supabase Storage
4. **调用 AI 生成图片描述**
5. 将描述保存到数据库
6. 创建笔记记录

### 智能搜索流程

1. 用户输入搜索文字（可选）
2. 用户上传搜索图片（可选）
3. 上传图片到 Supabase Storage（如果有）
4. **调用 AI 生成搜索意图**
5. 使用生成的意图在数据库中搜索
6. 返回匹配的笔记列表

## 错误处理

所有 AI 服务函数都包含完善的错误处理：

- API Key 未配置：返回空字符串
- 网络请求失败：返回空字符串或原始输入
- API 返回错误：记录日志并返回默认值
- 超时处理：自动重试或返回默认值

## 性能优化

1. **图片数量限制**：每次最多处理 3 张图片，避免 token 过多
2. **Token 限制**：
   - 图片描述：max_tokens = 1000
   - 搜索意图：max_tokens = 200
3. **Temperature 设置**：
   - 图片描述：0.7（更有创意）
   - 搜索意图：0.5（更精确）

## 注意事项

1. **API Key 安全**：
   - 不要在代码中硬编码 API Key
   - 使用环境变量管理
   - 不要提交 API Key 到版本控制

2. **图片格式**：
   - 支持 JPEG、PNG、WEBP、GIF
   - 图片 URL 必须可公开访问
   - 建议图片大小不超过 5MB

3. **调用频率**：
   - 注意 API 调用限制
   - 实现适当的错误重试机制
   - 避免频繁调用

4. **用户体验**：
   - 显示加载状态
   - 提供友好的错误提示
   - AI 失败时使用降级方案

## 未来优化

1. 实现请求缓存机制
2. 添加批量处理支持
3. 优化 prompt 提高准确性
4. 添加更多 AI 功能（如标签生成、内容审核等）
