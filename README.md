# Welcome to Your Miaoda Project
Miaoda Application Link URL
    URL:https://www.miaoda.cn/projects/app-72s2gaaoto8x

# 智能笔记小程序

一款基于微信平台的智能笔记分享小程序，具有类似小红书的前端页面设计，支持用户发布包含文字和图片的笔记内容，并提供智能搜索功能。

## 项目概述

本项目是一个基于 Taro + React + TypeScript 的微信小程序和 H5 应用，使用 Tailwind CSS 进行样式设计，通过 pnpm 进行包管理。

## 核心功能

### 1. 用户登录
- 通过微信登录方式进行用户身份验证
- 首位登录用户自动成为管理员

### 2. 智能搜索功能
- 支持用户上传文字内容和图片进行搜索
- **集成 AI 视觉大模型**，根据上传的图片和文字智能理解搜索意图
- 使用 qwen/qwen2.5-vl-72b-instruct 模型生成搜索关键词
- 基于 AI 生成的关键词在笔记数据库中进行精准匹配
- 支持标题、内容、AI摘要的全文搜索

### 3. 笔记发布功能
- 用户可发布包含文字和图片的笔记内容
- 支持最多上传9张图片
- **自动调用 AI 视觉大模型**生成图片的详细描述
- AI 根据笔记标题、内容和图片生成关联描述
- 图片描述和 AI 摘要自动保存到数据库
- 图片存储在 Supabase Storage 中

### 4. 笔记浏览
- 首页瀑布流展示所有笔记
- 笔记详情页展示完整内容
- 个人中心展示用户自己的笔记

## 项目结构

```
├── src/
│   ├── app.config.ts               # Taro 应用配置，定义路由和 tabBar
│   ├── app.tsx                     # 应用入口，配置 AuthProvider
│   ├── app.scss                    # 全局样式
│   ├── client/
│   │   └── supabase.ts             # Supabase 客户端配置
│   ├── db/                         # 数据库操作和 Supabase 集成
│   │   ├── api.ts                  # 数据库 API 函数
│   │   ├── types.ts                # TypeScript 类型定义
│   │   └── README.md
│   ├── services/                   # 外部服务集成
│   │   ├── ai.ts                   # AI 视觉大模型服务
│   │   ├── ai.test.ts              # AI 服务测试
│   │   └── README.md               # AI 服务文档
│   ├── pages/                      # 页面目录
│   │   ├── home/                   # 首页（笔记瀑布流）
│   │   ├── search/                 # 智能搜索页
│   │   ├── publish/                # 发布笔记页
│   │   ├── detail/                 # 笔记详情页
│   │   ├── profile/                # 个人中心页
│   │   └── login/                  # 登录页
│   ├── assets/
│   │   └── images/                 # TabBar 图标资源
│   │       ├── selected/           # 选中态图标
│   │       └── unselected/         # 未选中态图标
│   ├── store/                      # 全局状态管理
│   └── types/                      # TypeScript 类型定义
├── supabase/
│   └── migrations/                 # 数据库迁移文件
│       ├── 01_create_initial_tables.sql
│       └── 02_create_storage_bucket.sql
├── AI_GUIDE.md                     # AI 功能详细使用指南
└── QUICKSTART_AI.md                # AI 功能快速开始指南
```

## 页面路由

- `/pages/home/index` - 首页（TabBar）
- `/pages/search/index` - 搜索页（TabBar）
- `/pages/publish/index` - 发布页（TabBar）
- `/pages/profile/index` - 个人中心（TabBar）
- `/pages/login/index` - 登录页
- `/pages/detail/index` - 笔记详情页

## 数据库设计

### profiles 表
用户信息表
- id: 用户ID
- phone: 手机号
- email: 邮箱
- nickname: 昵称
- avatar_url: 头像URL
- role: 用户角色（user/admin）
- created_at: 创建时间

### notes 表
笔记表
- id: 笔记ID
- user_id: 发布者ID
- title: 笔记标题
- content: 笔记内容
- cover_image: 封面图片URL
- images: 图片数组（包含URL和描述）
- ai_summary: AI生成的笔记摘要
- view_count: 浏览次数
- like_count: 点赞次数
- created_at: 创建时间
- updated_at: 更新时间

### 存储桶
- app-72s2gaaoto8x_note_images: 存储笔记图片

## 安装和设置

```bash
pnpm install # 安装依赖
```

## 开发命令

```bash
pnpm run lint  # 代码检查和格式化
pnpm run dev:weapp  # 启动微信小程序开发模式
pnpm run dev:h5  # 启动 H5 开发模式
pnpm run build:weapp  # 构建微信小程序
pnpm run build:h5  # 构建 H5
```

## 技术栈

- **前端框架**: Taro + React + TypeScript
- **样式方案**: Tailwind CSS
- **状态管理**: Zustand
- **后端服务**: Supabase（数据库 + 存储 + 认证）
- **AI 服务**: qwen/qwen2.5-vl-72b-instruct 视觉大模型
- **认证方案**: miaoda-auth-taro
- **图标**: Material Design Icons (mdi)
- **包管理**: pnpm

## AI 功能说明

本项目集成了 qwen/qwen2.5-vl-72b-instruct 视觉大模型，提供以下智能功能：

### 1. 智能图片描述生成
- **触发时机**：用户发布笔记时
- **功能**：根据笔记的标题、内容和图片，自动生成详细的图片描述
- **描述内容**：
  - 图片中的主要元素和场景
  - 图片的风格和色调
  - 图片与笔记内容的关联性
  - 图片传达的情感或氛围
- **存储**：描述保存在 notes 表的 images 字段和 ai_summary 字段中

### 2. 智能搜索意图理解
- **触发时机**：用户进行搜索时
- **功能**：根据用户输入的文字和/或图片，智能理解搜索意图
- **处理流程**：
  1. 用户输入搜索文字（可选）
  2. 用户上传搜索图片（可选）
  3. AI 分析并生成搜索关键词
  4. 使用关键词在数据库中搜索匹配的笔记
- **优势**：提高搜索准确性，支持模糊搜索和语义搜索

### API 配置
- **Base URL**: https://api.ppinfra.com/openai
- **Model**: qwen/qwen2.5-vl-72b-instruct
- **Endpoint**: /v1/chat/completions

详细的 AI 服务文档请查看 [src/services/README.md](src/services/README.md)

## 环境变量

项目使用 `.env` 文件管理环境变量：

```
TARO_APP_SUPABASE_URL=你的Supabase项目URL
TARO_APP_SUPABASE_ANON_KEY=你的Supabase匿名密钥
TARO_APP_NAME=智能笔记
TARO_APP_APP_ID=app-72s2gaaoto8x
TARO_APP_AI_API_KEY=你的AI API密钥
```

**重要**：使用 AI 功能前，请先配置 `TARO_APP_AI_API_KEY` 环境变量。

## 注意事项

1. 首次使用需要先登录，第一个登录的用户将自动成为管理员
2. 图片上传最大支持 5MB，超过限制会自动压缩
3. 每篇笔记最多支持 9 张图片
4. 笔记标题最多 50 字，内容最多 1000 字
5. **AI 功能需要配置有效的 API Key 才能使用**
6. AI 图片描述生成最多处理前 3 张图片（避免 token 过多）
7. 搜索时如果 AI 服务不可用，会降级使用原始搜索文字
