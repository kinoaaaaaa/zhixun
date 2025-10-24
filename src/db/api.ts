import {supabase} from '@/client/supabase'
import type {
  CreateNoteInput,
  Note,
  NoteWithProfile,
  Profile,
  UpdateNoteInput,
  UploadFileInput,
  UploadResult
} from './types'

export async function getCurrentUser(): Promise<Profile | null> {
  const {
    data: {user}
  } = await supabase.auth.getUser()
  if (!user) return null

  const {data, error} = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()

  if (error) {
    console.error('获取用户信息失败:', error)
    return null
  }

  return data
}

export async function getAllNotes(): Promise<NoteWithProfile[]> {
  const {data, error} = await supabase
    .from('notes')
    .select(`
      *,
      profile:profiles(*)
    `)
    .order('created_at', {ascending: false})

  if (error) {
    console.error('获取笔记列表失败:', error)
    return []
  }

  return Array.isArray(data) ? data : []
}

export async function getNoteById(id: string): Promise<NoteWithProfile | null> {
  const {data, error} = await supabase
    .from('notes')
    .select(`
      *,
      profile:profiles(*)
    `)
    .eq('id', id)
    .maybeSingle()

  if (error) {
    console.error('获取笔记详情失败:', error)
    return null
  }

  if (data) {
    await supabase
      .from('notes')
      .update({view_count: (data.view_count || 0) + 1})
      .eq('id', id)
  }

  return data
}

export async function getUserNotes(userId: string): Promise<Note[]> {
  const {data, error} = await supabase
    .from('notes')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', {ascending: false})

  if (error) {
    console.error('获取用户笔记失败:', error)
    return []
  }

  return Array.isArray(data) ? data : []
}

export async function createNote(userId: string, input: CreateNoteInput): Promise<Note | null> {
  const {data, error} = await supabase
    .from('notes')
    .insert({
      user_id: userId,
      title: input.title,
      content: input.content,
      cover_image: input.cover_image || null,
      images: input.images || [],
      ai_summary: input.ai_summary || null,
      view_count: 0,
      like_count: 0
    })
    .select()
    .maybeSingle()

  if (error) {
    console.error('创建笔记失败:', error)
    return null
  }

  return data
}

export async function updateNote(id: string, input: UpdateNoteInput): Promise<boolean> {
  const {error} = await supabase.from('notes').update(input).eq('id', id)

  if (error) {
    console.error('更新笔记失败:', error)
    return false
  }

  return true
}

export async function deleteNote(id: string): Promise<boolean> {
  const {error} = await supabase.from('notes').delete().eq('id', id)

  if (error) {
    console.error('删除笔记失败:', error)
    return false
  }

  return true
}

export async function searchNotes(query: string): Promise<NoteWithProfile[]> {
  const {data, error} = await supabase
    .from('notes')
    .select(`
      *,
      profile:profiles(*)
    `)
    .or(`title.ilike.%${query}%,content.ilike.%${query}%,ai_summary.ilike.%${query}%`)
    .order('created_at', {ascending: false})

  if (error) {
    console.error('搜索笔记失败:', error)
    return []
  }

  return Array.isArray(data) ? data : []
}

export async function uploadImage(file: UploadFileInput): Promise<UploadResult> {
  try {
    const timestamp = Date.now()
    const randomStr = Math.random().toString(36).substring(2, 8)
    const fileName = `${timestamp}_${randomStr}.jpg`

    let fileContent: unknown

    if (file.originalFileObj) {
      fileContent = file.originalFileObj
    } else {
      fileContent = {tempFilePath: file.path}
    }

    const {data, error} = await supabase.storage
      .from('app-72s2gaaoto8x_note_images')
      .upload(fileName, fileContent as File)

    if (error) {
      console.error('上传图片失败:', error)
      return {success: false, error: error.message}
    }

    const {data: urlData} = supabase.storage.from('app-72s2gaaoto8x_note_images').getPublicUrl(data.path)

    return {success: true, url: urlData.publicUrl}
  } catch (err) {
    console.error('上传图片异常:', err)
    return {success: false, error: String(err)}
  }
}

export async function updateProfile(userId: string, updates: Partial<Profile>): Promise<boolean> {
  const {error} = await supabase.from('profiles').update(updates).eq('id', userId)

  if (error) {
    console.error('更新用户信息失败:', error)
    return false
  }

  return true
}
