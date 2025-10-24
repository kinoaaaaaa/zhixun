import {Button, Image, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import {useCallback, useEffect, useState} from 'react'
import {getCurrentUser, getUserNotes} from '@/db/api'
import type {Note, Profile} from '@/db/types'

const ProfilePage = () => {
  const {user, logout} = useAuth({guard: true})
  const [profile, setProfile] = useState<Profile | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)

  const loadProfile = useCallback(async () => {
    if (!user) return

    setLoading(true)
    const profileData = await getCurrentUser()
    setProfile(profileData)

    if (profileData) {
      const notesData = await getUserNotes(profileData.id)
      setNotes(notesData)
    }
    setLoading(false)
  }, [user])

  useEffect(() => {
    if (user) {
      loadProfile()
    }
  }, [user, loadProfile])

  useDidShow(() => {
    if (user) {
      loadProfile()
    }
  })

  const handleLogout = useCallback(async () => {
    Taro.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          logout()
          Taro.reLaunch({
            url: '/pages/login/index'
          })
        }
      }
    })
  }, [logout])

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
      <ScrollView scrollY className="h-screen box-border">
        <View className="bg-gradient-to-br from-pink-400 to-purple-500 px-4 pt-8 pb-12">
          <View className="flex items-center gap-4">
            {profile?.avatar_url ? (
              <Image
                src={profile.avatar_url}
                mode="aspectFill"
                className="w-20 h-20 rounded-full border-4 border-white"
              />
            ) : (
              <View className="w-20 h-20 rounded-full bg-white flex items-center justify-center">
                <Text className="text-3xl text-purple-500">{profile?.nickname?.charAt(0) || '用'}</Text>
              </View>
            )}
            <View className="flex-1">
              <Text className="text-xl font-bold text-white mb-1">{profile?.nickname || '用户'}</Text>
              {profile?.role === 'admin' && (
                <View className="inline-flex items-center gap-1 bg-yellow-400 rounded-full px-3 py-1">
                  <View className="i-mdi-crown text-sm text-yellow-900" />
                  <Text className="text-xs text-yellow-900 font-medium">管理员</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View className="px-4 -mt-6">
          <View className="bg-white rounded-2xl p-4 shadow-sm mb-4">
            <View className="flex items-center justify-around">
              <View className="flex flex-col items-center">
                <Text className="text-2xl font-bold text-gray-800">{notes.length}</Text>
                <Text className="text-xs text-gray-500 mt-1">笔记</Text>
              </View>
              <View className="w-px h-10 bg-gray-200" />
              <View className="flex flex-col items-center">
                <Text className="text-2xl font-bold text-gray-800">
                  {notes.reduce((sum, note) => sum + (note.view_count || 0), 0)}
                </Text>
                <Text className="text-xs text-gray-500 mt-1">浏览</Text>
              </View>
              <View className="w-px h-10 bg-gray-200" />
              <View className="flex flex-col items-center">
                <Text className="text-2xl font-bold text-gray-800">
                  {notes.reduce((sum, note) => sum + (note.like_count || 0), 0)}
                </Text>
                <Text className="text-xs text-gray-500 mt-1">点赞</Text>
              </View>
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-lg font-bold mb-3">我的笔记</Text>
            {loading ? (
              <View className="flex justify-center items-center py-10">
                <Text className="text-gray-400">加载中...</Text>
              </View>
            ) : notes.length === 0 ? (
              <View className="bg-white rounded-2xl p-8 flex flex-col items-center">
                <View className="i-mdi-note-text-outline text-5xl text-gray-300 mb-3" />
                <Text className="text-gray-400">还没有发布笔记</Text>
              </View>
            ) : (
              <View className="grid grid-cols-2 gap-3">
                {notes.map((note) => (
                  <View
                    key={note.id}
                    className="bg-white rounded-2xl overflow-hidden shadow-sm active:scale-95 transition-all"
                    onClick={() => handleNoteClick(note.id)}>
                    {note.cover_image && <Image src={note.cover_image} mode="aspectFill" className="w-full h-40" />}
                    <View className="p-3">
                      <Text className="text-sm font-medium line-clamp-2 mb-2">{note.title}</Text>
                      <View className="flex items-center gap-3 text-xs text-gray-400">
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

          <Button className="w-full rounded-full mb-4" onClick={handleLogout}>
            退出登录
          </Button>
        </View>
      </ScrollView>
    </View>
  )
}

export default ProfilePage
