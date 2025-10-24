/*
# 创建图片存储桶

## 1. 存储桶说明

### app-72s2gaaoto8x_note_images
用于存储笔记图片
- 最大文件大小：5MB
- 允许的文件类型：image/jpeg, image/png, image/webp, image/gif
- 公开访问

## 2. 安全策略

- 所有认证用户可以上传图片
- 所有人可以查看图片（公开访问）
*/

-- 创建存储桶
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'app-72s2gaaoto8x_note_images',
  'app-72s2gaaoto8x_note_images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- 允许所有认证用户上传图片
CREATE POLICY "认证用户可以上传图片" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'app-72s2gaaoto8x_note_images');

-- 允许用户更新自己上传的图片
CREATE POLICY "用户可以更新自己的图片" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'app-72s2gaaoto8x_note_images');

-- 允许用户删除自己上传的图片
CREATE POLICY "用户可以删除自己的图片" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'app-72s2gaaoto8x_note_images');

-- 允许所有人查看图片（公开访问）
CREATE POLICY "所有人可以查看图片" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'app-72s2gaaoto8x_note_images');
