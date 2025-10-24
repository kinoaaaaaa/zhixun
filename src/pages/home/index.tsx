import {Image, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import {useCallback, useEffect, useState} from 'react'
import {getAllNotes} from '@/db/api'
import type {NoteWithProfile} from '@/db/types'

const Home = () => {
  const {user} = useAuth({guard: true})
  const [notes, setNotes] = useState<NoteWithProfile[]>([])
  const [loading, setLoading] = useState(true)

  const loadNotes = useCallback(async () => {
    setLoading(true)
    const data = await getAllNotes()
    setNotes(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    if (user) {
      loadNotes()
    }
  }, [user, loadNotes])

  useDidShow(() => {
    if (user) {
      loadNotes()
    }
  })

  const handleNoteClick = (noteId: string) => {
    Taro.navigateTo({
      url: `/pages/detail/index?id=${noteId}`
    })
  }

  if (!user) {
    return null
  }

  return (
    <View className="min-h-screen bg-gray-50">
      <ScrollView scrollY className="h-screen box-border" enableBackToTop>
        <View className="px-4 py-4">
          {loading ? (
            <View className="flex justify-center items-center py-20">
              <Text className="text-gray-400">加载中...</Text>
            </View>
          ) : notes.length === 0 ? (
            <View className="flex flex-col justify-center items-center py-20">
              <View className="i-mdi-note-text-outline text-6xl text-gray-300 mb-4" />
              <Text className="text-gray-400">暂无笔记</Text>
              <Text className="text-gray-400 text-sm mt-2">快去发布第一篇笔记吧</Text>
            </View>
          ) : (
            <View className="grid grid-cols-2 gap-3">
              {notes.map((note) => (
                <View
                  key={note.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm active:scale-95 transition-all"
                  onClick={() => handleNoteClick(note.id)}>
                  {note.cover_image && <Image src={note.cover_image} mode="aspectFill" className="w-full h-48" />}
                  <View className="p-3">
                    <Text className="text-sm font-medium line-clamp-2 mb-2">{note.title}</Text>
                    <View className="flex items-center gap-2">
                      {note.profile?.avatar_url ? (
                        <Image src={note.profile.avatar_url} mode="aspectFill" className="w-6 h-6 rounded-full" />
                      ) : (
                        <View className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-400 to-purple-400 flex items-center justify-center">
                          <Text className="text-white text-xs">{note.profile?.nickname?.charAt(0) || '用'}</Text>
                        </View>
                      )}
                      <Text className="text-xs text-gray-500 flex-1 truncate">
                        {note.profile?.nickname || '匿名用户'}
                      </Text>
                    </View>
                    <View className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                      <View className="flex items-center gap-1">
                        <View className="i-mdi-eye-outline text-sm" />
                        <Text>{note.view_count || 0}</Text>
                      </View>
                      <View className="flex items-center gap-1">
                        <View className="i-mdi-heart-outline text-sm" />
                        <Text>{note.like_count || 0}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  )
}

export default Home
