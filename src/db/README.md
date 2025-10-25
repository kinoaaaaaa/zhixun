# Welcome to Your Miaoda Project
Miaoda Application Link URL
    URL:https://www.miaoda.cn/projects/app-72s2gaaoto8x

# Database

This folder contains all database-related operations and utilities for Supabase integration.

## Purpose

All Supabase database calls and related functionality should be implemented in this folder to maintain a clean separation of concerns and organize database operations.

## Structure

- Place database query functions, table schemas, and data access layers here
- Use the Supabase client from `../client/supabase.ts` for all database operations
- Organize files by feature or table (e.g., `users.ts`, `posts.ts`, etc.)

## API Functions

### 搜索相关

#### searchNotes(query: string)
基础搜索函数，使用单个查询字符串搜索笔记。

**参数：**
- `query: string` - 搜索查询字符串

**返回：**
- `Promise<NoteWithProfile[]>` - 匹配的笔记列表

**使用示例：**
```typescript
import { searchNotes } from '@/db/api'

const results = await searchNotes('美食')
```

#### searchNotesByKeywords(keywords: string[]) ⭐ 推荐
多关键词搜索函数，支持任意关键词匹配。

**参数：**
- `keywords: string[]` - 关键词数组

**返回：**
- `Promise<NoteWithProfile[]>` - 匹配的笔记列表

**搜索规则：**
- 在笔记的 `title`、`content`、`ai_summary` 字段中搜索
- 只要包含**任一关键词**，即可作为搜索结果返回
- 支持模糊匹配，不区分大小写

**使用示例：**
```typescript
import { searchNotesByKeywords } from '@/db/api'

// 用户输入："想吃汉堡"
// AI 提取关键词：['汉堡', '薯条', '可乐', '快餐']
const results = await searchNotesByKeywords(['汉堡', '薯条', '可乐', '快餐'])

// 笔记的 AI 摘要中只要包含"汉堡"或"薯条"或"可乐"或"快餐"，都会被返回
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

## Usage Example

```typescript
import { supabase } from '../client/supabase'

// Example: User operations
export const getUser = async (id: string) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}
```

## Best Practices

- Keep database operations atomic and well-documented
- Handle errors appropriately and provide meaningful error messages
- Use TypeScript types for better type safety
- Implement proper data validation before database operations
