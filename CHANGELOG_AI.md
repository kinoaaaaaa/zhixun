# AI 功能更新日志

## 版本 2.0.0 - 2025-10-24

### 🎉 新增功能

#### 1. AI 视觉大模型集成

集成了 **qwen/qwen2.5-vl-72b-instruct** 视觉大模型，为智能笔记小程序提供强大的 AI 能力。

**API 配置：**
- Base URL: `https://api.ppinfra.com/openai`
- Model: `qwen/qwen2.5-vl-72b-instruct`
- Endpoint: `/v1/chat/completions`

#### 2. 智能图片描述生成

**功能说明：**
- 用户发布笔记时，自动调用 AI 分析图片内容
- 根据笔记的标题、内容和图片，生成详细的图片描述
- 描述包含：主要元素、风格色调、内容关联、情感氛围
- 自动保存到数据库的 `images` 和 `ai_summary` 字段

**实现位置：**
- 服务模块：`src/services/ai.ts` - `generateImageDescriptions()`
- 页面集成：`src/pages/publish/index.tsx`

**用户体验：**
- 显示"AI分析图片中..."加载提示
- 处理时间：3-10 秒（取决于图片数量）
- 失败时自动降级为简单摘要

#### 3. 智能搜索意图理解

**功能说明：**
- 用户搜索时，AI 理解输入的文字和图片
- 提取搜索意图和关键词
- 使用生成的关键词在数据库中精准搜索
- 支持纯文字、纯图片、文字+图片三种搜索方式

**实现位置：**
- 服务模块：`src/services/ai.ts` - `generateSearchIntent()`
- 页面集成：`src/pages/search/index.tsx`

**用户体验：**
- 显示"AI分析搜索意图..."加载提示
- 处理时间：2-5 秒
- 显示找到的笔记数量
- 失败时使用原始搜索文字

### 📁 新增文件

#### 核心代码文件

1. **`src/services/ai.ts`**
   - AI 服务核心模块
   - 封装了对视觉大模型的调用
   - 提供图片描述生成和搜索意图理解功能
   - 包含完善的错误处理和降级策略

2. **`src/services/ai.test.ts`**
   - AI 服务测试文件
   - 提供手动测试函数
   - 用于验证 AI 功能是否正常

3. **`src/services/README.md`**
   - AI 服务技术文档
   - 详细的 API 说明
   - 使用示例和最佳实践

#### 文档文件

4. **`AI_GUIDE.md`**
   - AI 功能完整使用指南
   - 包含配置步骤、功能详解、使用示例
   - 常见问题解答和技术细节

5. **`QUICKSTART_AI.md`**
   - AI 功能快速开始指南
   - 5 分钟快速配置教程
   - 常见配置问题和解决方法

6. **`CHANGELOG_AI.md`**
   - 本文件，AI 功能更新日志

### 🔧 修改文件

#### 1. `.env`
**修改内容：**
- 新增 `TARO_APP_AI_API_KEY` 环境变量

**修改原因：**
- 存储 AI API 密钥
- 保护敏感信息安全

#### 2. `src/pages/publish/index.tsx`
**修改内容：**
- 导入 `generateImageDescriptions` 函数
- 在发布流程中集成 AI 图片描述生成
- 添加"AI分析图片中..."加载提示
- 实现 AI 失败时的降级策略

**修改原因：**
- 实现笔记发布时的智能图片描述功能

**关键代码：**
```typescript
// 调用AI生成图片描述
if (uploadedImages.length > 0) {
  Taro.showLoading({title: 'AI分析图片中...'})
  const imageUrls = uploadedImages.map((img) => img.url)
  aiGeneratedDescription = await generateImageDescriptions(title, content, imageUrls)
  // 将描述保存到图片数组
}
```

#### 3. `src/pages/search/index.tsx`
**修改内容：**
- 导入 `generateSearchIntent` 函数
- 在搜索流程中集成 AI 搜索意图理解
- 添加"AI分析搜索意图..."加载提示
- 实现 AI 失败时的降级策略
- 显示搜索结果数量

**修改原因：**
- 实现智能搜索功能

**关键代码：**
```typescript
// 调用AI生成搜索意图
if (query || uploadedImageUrl) {
  Taro.showLoading({title: 'AI分析搜索意图...'})
  const searchIntent = await generateSearchIntent(query, uploadedImageUrl)
  if (searchIntent) {
    query = searchIntent
  }
}
```

#### 4. `README.md`
**修改内容：**
- 更新核心功能说明，突出 AI 能力
- 添加 AI 功能说明章节
- 更新技术栈，添加 AI 服务
- 更新项目结构，添加 services 目录
- 更新环境变量说明
- 添加 AI 相关注意事项

**修改原因：**
- 完善项目文档，说明新增的 AI 功能

### ⚙️ 技术实现细节

#### AI 服务架构

```
用户操作
    ↓
页面组件 (publish/search)
    ↓
AI 服务模块 (src/services/ai.ts)
    ↓
HTTP 请求 (fetch)
    ↓
AI API (qwen/qwen2.5-vl-72b-instruct)
    ↓
返回结果
    ↓
保存到数据库 (Supabase)
```

#### 错误处理策略

1. **API Key 验证**
   - 检查环境变量是否配置
   - 未配置时返回空字符串

2. **网络错误处理**
   - 捕获所有网络异常
   - 记录错误日志
   - 返回默认值

3. **降级策略**
   - 发布笔记：使用简单文字摘要
   - 搜索功能：使用原始搜索文字

4. **用户提示**
   - 显示友好的加载提示
   - 提供明确的错误信息
   - 不影响核心功能使用

#### 性能优化

1. **图片数量限制**
   - 每次最多处理 3 张图片
   - 避免 token 过多导致超时

2. **Token 限制**
   - 图片描述：max_tokens = 1000
   - 搜索意图：max_tokens = 200

3. **Temperature 设置**
   - 图片描述：0.7（更有创意）
   - 搜索意图：0.5（更精确）

4. **超时处理**
   - 设置合理的超时时间
   - 超时后自动降级

### 📊 功能对比

| 功能 | 更新前 | 更新后 |
|------|--------|--------|
| 图片描述 | 简单文字拼接 | AI 智能生成详细描述 |
| 搜索方式 | 关键词匹配 | AI 理解搜索意图 + 关键词匹配 |
| 搜索准确性 | 依赖精确关键词 | 支持模糊搜索和语义搜索 |
| 用户体验 | 基础功能 | 智能化、个性化 |

### 🎯 使用场景

#### 场景 1：美食探店笔记
- **输入**：标题、内容、餐厅和菜品照片
- **AI 输出**：详细的图片描述，包括环境、菜品、氛围等
- **价值**：帮助用户更好地展示和分享美食体验

#### 场景 2：旅行游记
- **输入**：标题、内容、风景照片
- **AI 输出**：生动的景色描述，突出特色和美感
- **价值**：增强游记的表现力和吸引力

#### 场景 3：智能搜索
- **输入**：模糊的搜索词或图片
- **AI 输出**：精准的搜索关键词
- **价值**：提高搜索效率，找到更相关的内容

### 📝 配置要求

#### 必需配置

1. **AI API Key**
   ```env
   TARO_APP_AI_API_KEY=your_api_key_here
   ```

2. **Supabase 配置**（已有）
   ```env
   TARO_APP_SUPABASE_URL=your_supabase_url
   TARO_APP_SUPABASE_ANON_KEY=your_supabase_key
   ```

#### 可选配置

- 可以调整 AI 参数（temperature、max_tokens）
- 可以自定义 prompt 提示词
- 可以修改图片数量限制

### ⚠️ 注意事项

1. **API Key 安全**
   - 不要在代码中硬编码 API Key
   - 不要将 `.env` 文件提交到版本控制
   - 定期更换 API Key

2. **费用控制**
   - 每次 AI 调用都会产生费用
   - 已实现图片数量限制（最多 3 张）
   - 建议监控 API 使用量

3. **功能降级**
   - AI 服务不可用时，应用仍可正常使用
   - 发布笔记会使用简单摘要
   - 搜索会使用原始关键词

4. **性能考虑**
   - AI 分析需要 2-10 秒
   - 建议在 Wi-Fi 环境下使用
   - 避免频繁调用

### 🔮 未来优化方向

1. **功能增强**
   - 添加笔记标签自动生成
   - 实现内容审核功能
   - 支持更多语言

2. **性能优化**
   - 实现请求缓存机制
   - 添加批量处理支持
   - 优化 prompt 提高准确性

3. **用户体验**
   - 添加 AI 描述编辑功能
   - 提供多个描述版本供选择
   - 支持自定义 AI 参数

### 📚 相关文档

- [AI 功能使用指南](AI_GUIDE.md)
- [AI 功能快速开始](QUICKSTART_AI.md)
- [AI 服务 API 文档](src/services/README.md)
- [项目主文档](README.md)

### 🙏 致谢

感谢 qwen/qwen2.5-vl-72b-instruct 视觉大模型提供强大的 AI 能力，让智能笔记小程序更加智能和易用。

---

**更新日期**：2025-10-24  
**版本**：2.0.0  
**作者**：秒哒 (Miaoda)
