export type UserRole = 'user' | 'admin'

export interface Profile {
  id: string
  phone: string | null
  email: string | null
  nickname: string | null
  avatar_url: string | null
  role: UserRole
  created_at: string
}

export interface NoteImage {
  url: string
  description: string
}

export interface Note {
  id: string
  user_id: string
  title: string
  content: string
  cover_image: string | null
  images: NoteImage[]
  ai_summary: string | null
  view_count: number
  like_count: number
  created_at: string
  updated_at: string
}

export interface NoteWithProfile extends Note {
  profile: Profile
}

export interface CreateNoteInput {
  title: string
  content: string
  cover_image?: string
  images?: NoteImage[]
  ai_summary?: string
}

export interface UpdateNoteInput {
  title?: string
  content?: string
  cover_image?: string
  images?: NoteImage[]
  ai_summary?: string
}

export interface UploadFileInput {
  path: string
  size: number
  name?: string
  originalFileObj?: File
}

export interface UploadResult {
  success: boolean
  url?: string
  error?: string
}
