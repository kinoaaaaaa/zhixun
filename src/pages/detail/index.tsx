import {Image, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useRouter} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import {useCallback, useEffect, useState} from 'react'
import {getNoteById} from '@/db/api'
import type {NoteWithProfile} from '@/db/types'

const Detail = () => {
  const {user} = useAuth({guard: true})
  const router = useRouter()
  const [note, setNote] = useState<NoteWithProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const loadNote = useCallback(async () => {
    const noteId = router.params.id
    if (!noteId) {
      Taro.showToast({
        title: '笔记不存在',
        icon: 'none'
      })
      setTimeout(() => {
        Taro.navigateBack()
      }, 1500)
      return
    }

    setLoading(true)
    const data = await getNoteById(noteId)
    setNote(data)
    setLoading(false)

    if (!data) {
      Taro.showToast({
        title: '笔记不存在',
        icon: 'none'
      })
      setTimeout(() => {
        Taro.navigateBack()
      }, 1500)
    }
  }, [router.params.id])

  useEffect(() => {
    if (user) {
      loadNote()
    }
  }, [user, loadNote])

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60))
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60))
        return minutes === 0 ? '刚刚' : `${minutes}分钟前`
      }
      return `${hours}小时前`
    }
    if (days < 7) {
      return `${days}天前`
    }
    return date.toLocaleDateString()
  }

  if (!user) {
    return null
  }

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex justify-center items-center">
        <Text className="text-gray-400">加载中...</Text>
      </View>
    )
  }

  if (!note) {
    return null
  }

  return (
    <View className="min-h-screen bg-white">
      <ScrollView scrollY className="h-screen box-border">
        <View className="p-4">
          <Text className="text-2xl font-bold mb-4">{note.title}</Text>

          <View className="flex items-center gap-3 mb-4">
            {note.profile?.avatar_url ? (
              <Image src={note.profile.avatar_url} mode="aspectFill" className="w-12 h-12 rounded-full" />
            ) : (
              <View className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-purple-400 flex items-center justify-center">
                <Text className="text-white text-lg">{note.profile?.nickname?.charAt(0) || '用'}</Text>
              </View>
            )}
            <View className="flex-1">
              <Text className="text-sm font-medium">{note.profile?.nickname || '匿名用户'}</Text>
              <Text className="text-xs text-gray-400">{formatDate(note.created_at)}</Text>
            </View>
          </View>

          {note.images && note.images.length > 0 && (
            <View className="mb-4">
              {note.images.map((img, index) => (
                <Image key={index} src={img.url} mode="widthFix" className="w-full rounded-2xl mb-3" />
              ))}
            </View>
          )}

          <View className="mb-4">
            <Text className="text-base leading-relaxed whitespace-pre-wrap">{note.content}</Text>
          </View>

          {note.ai_summary && (
            <View className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-2xl p-4 mb-4">
              <View className="flex items-center gap-2 mb-2">
                <View className="i-mdi-sparkles text-lg text-purple-500" />
                <Text className="text-sm font-medium text-purple-700">AI摘要</Text>
              </View>
              <Text className="text-sm text-gray-600 leading-relaxed">{note.ai_summary}</Text>
            </View>
          )}

          <View className="flex items-center gap-6 py-4 border-t border-gray-100">
            <View className="flex items-center gap-2">
              <View className="i-mdi-eye-outline text-xl text-gray-400" />
              <Text className="text-sm text-gray-600">{note.view_count || 0}</Text>
            </View>
            <View className="flex items-center gap-2">
              <View className="i-mdi-heart-outline text-xl text-gray-400" />
              <Text className="text-sm text-gray-600">{note.like_count || 0}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

export default Detail
