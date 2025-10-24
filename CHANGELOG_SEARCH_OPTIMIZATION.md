# 搜索功能优化更新日志

## 版本：v6 - 多关键词智能搜索

### 更新时间
2025-10-24

### 更新概述
优化智能搜索功能，支持**任意关键词匹配**，提升搜索结果的准确性和覆盖面。

---

## 🎯 核心优化

### 1. AI 关键词提取与联想

**新增功能：`generateSearchKeywords()`**

- **功能描述**：从用户输入中提取关键词，并基于这些关键词进行 AI 联想
- **输入**：用户搜索文字 + 可选图片
- **输出**：关键词数组（包含提取的关键词和联想的关键词）

**示例：**
```typescript
// 用户输入："想吃汉堡"
const keywords = await generateSearchKeywords('想吃汉堡')

// AI 返回：
// ['汉堡', '薯条', '可乐', '快餐', '麦当劳', '肯德基', '汉堡王']
```

**工作流程：**
1. **提取关键词**：从用户输入"想吃汉堡"中提取"想"、"吃"、"汉堡"
2. **AI 联想**：基于"汉堡"联想到"薯条"、"可乐"、"快餐"等相关词汇
3. **返回数组**：返回所有关键词的数组

---

### 2. 多关键词数据库搜索

**新增功能：`searchNotesByKeywords()`**

- **功能描述**：使用多个关键词在数据库中搜索笔记
- **搜索规则**：笔记的 `title`、`content`、`ai_summary` 字段中只要包含**任一关键词**，即可作为搜索结果返回
- **匹配方式**：模糊匹配，不区分大小写

**示例：**
```typescript
// 关键词数组
const keywords = ['汉堡', '薯条', '可乐', '快餐']

// 搜索笔记
const results = await searchNotesByKeywords(keywords)

// 返回结果：
// - 笔记 A：AI 摘要包含"汉堡" ✅
// - 笔记 B：AI 摘要包含"薯条" ✅
// - 笔记 C：AI 摘要包含"可乐" ✅
// - 笔记 D：AI 摘要不包含任何关键词 ❌
```

**实现原理：**
```typescript
// 构建 OR 查询条件
const orConditions = []
for (const keyword of keywords) {
  orConditions.push(`title.ilike.%${keyword}%`)
  orConditions.push(`content.ilike.%${keyword}%`)
  orConditions.push(`ai_summary.ilike.%${keyword}%`)
}

// 执行查询
const { data } = await supabase
  .from('notes')
  .select('*')
  .or(orConditions.join(','))
```

---

## 📝 代码变更

### 1. AI 服务模块 (`src/services/ai.ts`)

**新增函数：**
```typescript
export async function generateSearchKeywords(
  searchText: string, 
  imageUrl?: string
): Promise<string[]>
```

**废弃函数：**
```typescript
// ⚠️ 已废弃，建议使用 generateSearchKeywords
export async function generateSearchIntent(
  searchText: string, 
  imageUrl?: string
): Promise<string>
```

### 2. 数据库 API (`src/db/api.ts`)

**新增函数：**
```typescript
export async function searchNotesByKeywords(
  keywords: string[]
): Promise<NoteWithProfile[]>
```

**保留函数：**
```typescript
// 保留以兼容旧代码
export async function searchNotes(
  query: string
): Promise<NoteWithProfile[]>
```

### 3. 搜索页面 (`src/pages/search/index.tsx`)

**主要变更：**
- 使用 `generateSearchKeywords()` 替代 `generateSearchIntent()`
- 使用 `searchNotesByKeywords()` 替代 `searchNotes()`
- 新增关键词显示功能，用户可以看到 AI 提取和联想的关键词

**UI 优化：**
```tsx
{/* 显示提取的关键词 */}
{extractedKeywords.length > 0 && (
  <View className="mt-3 flex flex-wrap gap-2">
    <Text className="text-xs text-gray-500">搜索关键词：</Text>
    {extractedKeywords.map((keyword, index) => (
      <View key={index} className="bg-blue-50 text-blue-600 px-2 py-1 rounded-full text-xs">
        {keyword}
      </View>
    ))}
  </View>
)}
```

---

## 🎨 用户体验提升

### 1. 搜索结果更全面
- **之前**：只匹配完整的搜索意图总结
- **现在**：匹配任意关键词，覆盖面更广

### 2. 关键词可视化
- 用户可以看到 AI 提取和联想的关键词
- 帮助用户理解搜索逻辑，提升透明度

### 3. 搜索更智能
- AI 自动联想相关词汇
- 例如：搜索"汉堡"，自动联想"薯条"、"可乐"
- 提高搜索结果的相关性

---

## 🔧 技术细节

### AI Prompt 优化

**新的 Prompt 设计：**
```
请根据用户的搜索输入，完成以下任务：

1. 提取用户输入中的关键词
2. 基于这些关键词进行联想，生成相关的关键词

示例：
用户输入："想吃汉堡"
提取关键词：想、吃、汉堡
联想关键词：薯条、可乐、快餐、麦当劳、肯德基、汉堡王

请按照以下格式输出（只输出关键词，用空格分隔，不要有其他解释）：
汉堡 薯条 可乐 快餐 麦当劳 肯德基 汉堡王
```

### 参数调整

| 参数 | 旧值 | 新值 | 说明 |
|------|------|------|------|
| `max_tokens` | 200 | 300 | 支持更多关键词 |
| `temperature` | 0.5 | 0.7 | 更灵活的联想 |

---

## 📚 文档更新

### 更新的文档：
1. `src/services/README.md` - AI 服务模块文档
2. `src/db/README.md` - 数据库 API 文档
3. `CHANGELOG_SEARCH_OPTIMIZATION.md` - 本更新日志

### 新增说明：
- `generateSearchKeywords()` 函数使用指南
- `searchNotesByKeywords()` 函数使用指南
- 多关键词搜索的实现原理
- 搜索匹配规则详解

---

## 🚀 使用示例

### 完整搜索流程

```typescript
import { generateSearchKeywords } from '@/services/ai'
import { searchNotesByKeywords } from '@/db/api'

// 1. 用户输入
const userInput = '想吃汉堡'

// 2. AI 提取关键词并联想
const keywords = await generateSearchKeywords(userInput)
// 返回: ['汉堡', '薯条', '可乐', '快餐', '麦当劳', '肯德基', '汉堡王']

// 3. 多关键词搜索
const results = await searchNotesByKeywords(keywords)
// 返回所有 AI 摘要中包含任一关键词的笔记
```

---

## ✅ 测试验证

### 测试场景

**场景 1：基础关键词搜索**
- 输入："想吃汉堡"
- 提取关键词：汉堡、薯条、可乐
- 预期结果：返回所有包含"汉堡"或"薯条"或"可乐"的笔记

**场景 2：图片 + 文字搜索**
- 输入：文字"这是什么" + 食物图片
- AI 识别：红烧肉
- 联想关键词：猪肉、中餐、家常菜
- 预期结果：返回所有包含相关关键词的笔记

**场景 3：纯图片搜索**
- 输入：风景图片
- AI 识别：山、湖、自然
- 预期结果：返回所有包含相关关键词的笔记

---

## 🔮 未来优化方向

1. **关键词权重**：为不同关键词设置权重，优先显示匹配度更高的结果
2. **搜索历史**：记录用户搜索历史，提供快速搜索入口
3. **热门搜索**：统计热门关键词，提供搜索建议
4. **搜索结果排序**：根据匹配关键词数量、笔记热度等因素排序
5. **搜索过滤**：支持按时间、作者、分类等条件过滤搜索结果

---

## 📞 技术支持

如有问题或建议，请联系开发团队。

**版本信息：**
- 应用版本：v6
- 更新日期：2025-10-24
- AI 模型：qwen/qwen2.5-vl-72b-instruct
