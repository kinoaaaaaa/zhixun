/*
# 创建智能笔记小程序数据库表

## 1. 表结构说明

### profiles 表
用户信息表，关联 auth.users
- `id` (uuid, primary key) - 用户ID，关联auth.users.id
- `phone` (text, unique) - 手机号
- `email` (text, unique) - 邮箱
- `nickname` (text) - 昵称
- `avatar_url` (text) - 头像URL
- `role` (user_role, default: 'user') - 用户角色
- `created_at` (timestamptz) - 创建时间

### notes 表
笔记表，存储用户发布的笔记
- `id` (uuid, primary key) - 笔记ID
- `user_id` (uuid, foreign key) - 发布者ID
- `title` (text) - 笔记标题
- `content` (text) - 笔记内容
- `cover_image` (text) - 封面图片URL
- `images` (jsonb) - 图片数组，包含URL和AI描述
- `ai_summary` (text) - AI生成的笔记摘要
- `view_count` (integer) - 浏览次数
- `like_count` (integer) - 点赞次数
- `created_at` (timestamptz) - 创建时间
- `updated_at` (timestamptz) - 更新时间

## 2. 安全策略

### profiles 表
- 启用 RLS
- 管理员拥有完全访问权限
- 用户可以查看和更新自己的信息

### notes 表
- 启用 RLS
- 所有人可以查看笔记（公开内容）
- 用户可以创建、更新、删除自己的笔记
- 管理员拥有完全访问权限

## 3. 触发器

### handle_new_user
当用户首次登录确认时自动创建 profile
- 第一个用户自动成为管理员
- 后续用户默认为普通用户

### update_notes_updated_at
自动更新笔记的 updated_at 时间戳
*/

-- 创建用户角色枚举
CREATE TYPE user_role AS ENUM ('user', 'admin');

-- 创建 profiles 表
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  phone text UNIQUE,
  email text UNIQUE,
  nickname text,
  avatar_url text,
  role user_role DEFAULT 'user'::user_role NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- 创建 notes 表
CREATE TABLE IF NOT EXISTS notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  cover_image text,
  images jsonb DEFAULT '[]'::jsonb,
  ai_summary text,
  view_count integer DEFAULT 0,
  like_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 创建索引以提高查询性能
CREATE INDEX idx_notes_user_id ON notes(user_id);
CREATE INDEX idx_notes_created_at ON notes(created_at DESC);
CREATE INDEX idx_notes_ai_summary ON notes USING gin(to_tsvector('simple', ai_summary));

-- 启用 RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- 创建管理员检查函数
CREATE OR REPLACE FUNCTION is_admin(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = uid AND p.role = 'admin'::user_role
  );
$$;

-- profiles 表的 RLS 策略
CREATE POLICY "管理员拥有完全访问权限" ON profiles
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

CREATE POLICY "用户可以查看自己的信息" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "用户可以更新自己的信息" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- notes 表的 RLS 策略（公开内容，所有人可查看）
CREATE POLICY "所有人可以查看笔记" ON notes
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "用户可以创建笔记" ON notes
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "用户可以更新自己的笔记" ON notes
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "用户可以删除自己的笔记" ON notes
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "管理员拥有笔记完全访问权限" ON notes
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

-- 创建新用户触发器函数
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_count int;
BEGIN
  -- 只在 confirmed_at 从 NULL → 非 NULL 时执行
  IF OLD.confirmed_at IS NULL AND NEW.confirmed_at IS NOT NULL THEN
    -- 判断 profiles 表里有多少用户
    SELECT COUNT(*) INTO user_count FROM profiles;
    -- 插入 profiles，首位用户给 admin 角色
    INSERT INTO profiles (id, phone, email, nickname, role)
    VALUES (
      NEW.id,
      NEW.phone,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'nickname', '用户' || substr(NEW.id::text, 1, 8)),
      CASE WHEN user_count = 0 THEN 'admin'::user_role ELSE 'user'::user_role END
    );
  END IF;
  RETURN NEW;
END;
$$;

-- 绑定触发器到 auth.users 表
DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- 创建自动更新 updated_at 的触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 为 notes 表添加自动更新触发器
CREATE TRIGGER update_notes_updated_at
  BEFORE UPDATE ON notes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
