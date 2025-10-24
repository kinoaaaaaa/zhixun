import {Button, Image, Input, ScrollView, Text, Textarea, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import {useCallback, useState} from 'react'
import {createNote, uploadImage} from '@/db/api'
import type {NoteImage, UploadFileInput} from '@/db/types'

const Publish = () => {
  const {user} = useAuth({guard: true})
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [selectedImages, setSelectedImages] = useState<UploadFileInput[]>([])
  const [publishing, setPublishing] = useState(false)

  const handleChooseImages = useCallback(async () => {
    try {
      const res = await Taro.chooseImage({
        count: 9 - selectedImages.length,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera']
      })

      if (res.tempFiles && res.tempFiles.length > 0) {
        const uploadFiles: UploadFileInput[] = res.tempFiles.map((file, index) => ({
          path: file.path,
          size: file.size || 0,
          name: `image_${Date.now()}_${index}.jpg`,
          originalFileObj: (file as unknown as {originalFileObj?: File}).originalFileObj
        }))
        setSelectedImages([...selectedImages, ...uploadFiles])
      }
    } catch (err) {
      console.error('选择图片失败:', err)
    }
  }, [selectedImages])

  const handleRemoveImage = (index: number) => {
    const newImages = [...selectedImages]
    newImages.splice(index, 1)
    setSelectedImages(newImages)
  }

  const generateAISummary = useCallback((noteTitle: string, noteContent: string): string => {
    const summary = `${noteTitle} - ${noteContent.substring(0, 100)}`
    return summary
  }, [])

  const handlePublish = useCallback(async () => {
    if (!title.trim()) {
      Taro.showToast({
        title: '请输入笔记标题',
        icon: 'none'
      })
      return
    }

    if (!content.trim()) {
      Taro.showToast({
        title: '请输入笔记内容',
        icon: 'none'
      })
      return
    }

    if (!user) {
      Taro.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }

    setPublishing(true)
    Taro.showLoading({title: '发布中...'})

    try {
      const uploadedImages: NoteImage[] = []
      let coverImageUrl = ''

      if (selectedImages.length > 0) {
        for (let i = 0; i < selectedImages.length; i++) {
          const file = selectedImages[i]
          const result = await uploadImage(file)

          if (result.success && result.url) {
            const imageDescription = `图片${i + 1}: ${title} - ${content.substring(0, 50)}`
            uploadedImages.push({
              url: result.url,
              description: imageDescription
            })

            if (i === 0) {
              coverImageUrl = result.url
            }
          }
        }
      }

      const aiSummary = generateAISummary(title, content)

      const note = await createNote(user.id, {
        title: title.trim(),
        content: content.trim(),
        cover_image: coverImageUrl,
        images: uploadedImages,
        ai_summary: aiSummary
      })

      Taro.hideLoading()

      if (note) {
        Taro.showToast({
          title: '发布成功',
          icon: 'success'
        })

        setTimeout(() => {
          Taro.switchTab({
            url: '/pages/home/index'
          })
        }, 1500)
      } else {
        Taro.showToast({
          title: '发布失败，请重试',
          icon: 'none'
        })
      }
    } catch (err) {
      console.error('发布失败:', err)
      Taro.hideLoading()
      Taro.showToast({
        title: '发布失败，请重试',
        icon: 'none'
      })
    } finally {
      setPublishing(false)
    }
  }, [title, content, selectedImages, user, generateAISummary])

  if (!user) {
    return null
  }

  return (
    <View className="min-h-screen bg-gray-50">
      <ScrollView scrollY className="h-screen box-border">
        <View className="p-4">
          <View className="bg-white rounded-2xl p-4 mb-4">
            <Input
              className="text-lg font-medium mb-3"
              placeholder="输入笔记标题..."
              value={title}
              onInput={(e) => setTitle(e.detail.value)}
              maxlength={50}
            />
            <Textarea
              className="w-full min-h-40 text-sm"
              placeholder="分享你的想法..."
              value={content}
              onInput={(e) => setContent(e.detail.value)}
              maxlength={1000}
            />
          </View>

          <View className="bg-white rounded-2xl p-4 mb-4">
            <View className="flex items-center justify-between mb-3">
              <Text className="text-sm font-medium">添加图片</Text>
              <Text className="text-xs text-gray-400">{selectedImages.length}/9</Text>
            </View>

            <View className="grid grid-cols-3 gap-3">
              {selectedImages.map((img, index) => (
                <View key={index} className="relative">
                  <Image src={img.path} mode="aspectFill" className="w-full h-24 rounded-lg" />
                  <View
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center"
                    onClick={() => handleRemoveImage(index)}>
                    <View className="i-mdi-close text-white text-sm" />
                  </View>
                </View>
              ))}

              {selectedImages.length < 9 && (
                <View
                  className="w-full h-24 bg-gray-100 rounded-lg flex flex-col items-center justify-center active:bg-gray-200 transition-all"
                  onClick={handleChooseImages}>
                  <View className="i-mdi-plus text-3xl text-gray-400" />
                  <Text className="text-xs text-gray-400 mt-1">添加图片</Text>
                </View>
              )}
            </View>
          </View>

          <Button
            type="primary"
            className="w-full rounded-full"
            onClick={handlePublish}
            loading={publishing}
            disabled={publishing}>
            发布笔记
          </Button>
        </View>
      </ScrollView>
    </View>
  )
}

export default Publish
