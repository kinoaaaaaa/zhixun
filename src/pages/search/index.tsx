import {Button, Image, Input, ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import {useCallback, useState} from 'react'
import {searchNotesByKeywords, uploadImage} from '@/db/api'
import type {NoteWithProfile, UploadFileInput} from '@/db/types'
import {generateSearchKeywords} from '@/services/ai'

const Search = () => {
  const {user} = useAuth({guard: true})
  const [searchText, setSearchText] = useState('')
  const [searchImage, setSearchImage] = useState<UploadFileInput | null>(null)
  const [results, setResults] = useState<NoteWithProfile[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [extractedKeywords, setExtractedKeywords] = useState<string[]>([])

  const handleChooseImage = useCallback(async () => {
    try {
      const res = await Taro.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera']
      })

      if (res.tempFiles && res.tempFiles.length > 0) {
        const file = res.tempFiles[0]
        const uploadFile: UploadFileInput = {
          path: file.path,
          size: file.size || 0,
          name: `search_${Date.now()}.jpg`,
          originalFileObj: (file as unknown as {originalFileObj?: File}).originalFileObj
        }
        setSearchImage(uploadFile)
      }
    } catch (err) {
      console.error('选择图片失败:', err)
    }
  }, [])

  const handleSearch = useCallback(async () => {
    if (!searchText.trim() && !searchImage) {
      Taro.showToast({
        title: '请输入搜索内容或上传图片',
        icon: 'none'
      })
      return
    }

    setLoading(true)
    setSearched(true)

    try {
      const query = searchText.trim()
      let uploadedImageUrl = ''

      // 第一步：如果有图片，先上传图片
      if (searchImage) {
        Taro.showLoading({title: '上传图片中...'})
        const uploadResult = await uploadImage(searchImage)

        if (uploadResult.success && uploadResult.url) {
          uploadedImageUrl = uploadResult.url
        }
      }

      // 第二步：调用AI提取关键词并进行联想
      let keywords: string[] = []
      if (query || uploadedImageUrl) {
        Taro.showLoading({title: 'AI分析搜索意图...'})
        keywords = await generateSearchKeywords(query, uploadedImageUrl)

        // 保存提取的关键词用于显示
        setExtractedKeywords(keywords)

        console.log('提取的关键词:', keywords)
      }

      // 如果没有提取到关键词，使用原始搜索文字
      if (keywords.length === 0 && query) {
        keywords = [query]
      }

      // 第三步：使用多关键词在数据库中搜索（任意关键词匹配即可）
      Taro.showLoading({title: '搜索中...'})
      const data = await searchNotesByKeywords(keywords)
      setResults(data)
      Taro.hideLoading()

      if (data.length === 0) {
        Taro.showToast({
          title: '未找到相关笔记',
          icon: 'none'
        })
      } else {
        Taro.showToast({
          title: `找到 ${data.length} 条相关笔记`,
          icon: 'success',
          duration: 1500
        })
      }
    } catch (err) {
      console.error('搜索失败:', err)
      Taro.hideLoading()
      Taro.showToast({
        title: '搜索失败，请重试',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }, [searchText, searchImage])

  const handleNoteClick = (noteId: string) => {
    Taro.navigateTo({
      url: `/pages/detail/index?id=${noteId}`
    })
  }

  const handleClearImage = () => {
    setSearchImage(null)
  }

  if (!user) {
    return null
  }

  return (
    <View className="min-h-screen bg-gray-50">
      <View className="bg-white px-4 py-3 shadow-sm">
        <View className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2">
          <View className="i-mdi-magnify text-xl text-gray-400" />
          <Input
            className="flex-1 text-sm"
            placeholder="搜索笔记内容..."
            value={searchText}
            onInput={(e) => setSearchText(e.detail.value)}
            onConfirm={handleSearch}
          />
        </View>

        <View className="flex items-center gap-2 mt-3">
          {searchImage ? (
            <View className="relative">
              <Image src={searchImage.path} mode="aspectFill" className="w-20 h-20 rounded-lg" />
              <View
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center"
                onClick={handleClearImage}>
                <View className="i-mdi-close text-white text-sm" />
              </View>
            </View>
          ) : (
            <Button size="mini" className="text-xs" onClick={handleChooseImage}>
              <View className="flex items-center gap-1">
                <View className="i-mdi-image-plus text-base" />
                <Text>上传图片</Text>
              </View>
            </Button>
          )}

          <Button type="primary" size="mini" className="text-xs" onClick={handleSearch} loading={loading}>
            智能搜索
          </Button>
        </View>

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
      </View>

      <ScrollView scrollY className="h-screen box-border">
        <View className="px-4 py-4">
          {loading ? (
            <View className="flex justify-center items-center py-20">
              <Text className="text-gray-400">搜索中...</Text>
            </View>
          ) : !searched ? (
            <View className="flex flex-col justify-center items-center py-20">
              <View className="i-mdi-text-search text-6xl text-gray-300 mb-4" />
              <Text className="text-gray-400">输入关键词或上传图片</Text>
              <Text className="text-gray-400 text-sm mt-2">AI 会自动提取和联想相关关键词</Text>
            </View>
          ) : results.length === 0 ? (
            <View className="flex flex-col justify-center items-center py-20">
              <View className="i-mdi-file-search-outline text-6xl text-gray-300 mb-4" />
              <Text className="text-gray-400">未找到相关笔记</Text>
              <Text className="text-gray-400 text-sm mt-2">试试其他关键词吧</Text>
            </View>
          ) : (
            <View className="grid grid-cols-2 gap-3">
              {results.map((note) => (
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

export default Search
