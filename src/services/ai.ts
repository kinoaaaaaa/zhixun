/**
 * AI 服务模块
 * 封装对 qwen/qwen2.5-vl-72b-instruct 视觉大模型的调用
 */

const AI_BASE_URL = 'https://api.ppinfra.com/openai'
const AI_MODEL = 'qwen/qwen2.5-vl-72b-instruct'

interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string | MessageContent[]
}

interface MessageContent {
  type: 'text' | 'image_url'
  text?: string
  image_url?: {
    url: string
  }
}

interface ChatCompletionRequest {
  model: string
  messages: ChatMessage[]
  temperature?: number
  max_tokens?: number
}

interface ChatCompletionResponse {
  id: string
  object: string
  created: number
  model: string
  choices: Array<{
    index: number
    message: {
      role: string
      content: string
    }
    finish_reason: string
  }>
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

/**
 * 调用 AI 聊天完成接口
 */
async function callChatCompletion(request: ChatCompletionRequest): Promise<string> {
  try {
    const apiKey = process.env.TARO_APP_AI_API_KEY || ''

    if (!apiKey) {
      console.error('AI API Key 未配置')
      return ''
    }

    const response = await fetch(`${AI_BASE_URL}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(request)
    })

    if (!response.ok) {
      console.error('AI API 调用失败:', response.status, response.statusText)
      return ''
    }

    const data: ChatCompletionResponse = await response.json()

    if (data.choices && data.choices.length > 0) {
      return data.choices[0].message.content
    }

    return ''
  } catch (error) {
    console.error('AI API 调用异常:', error)
    return ''
  }
}

/**
 * 将图片转换为 base64 格式
 */
async function _imageToBase64(imageUrl: string): Promise<string> {
  try {
    const response = await fetch(imageUrl)
    const blob = await response.blob()

    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64 = reader.result as string
        resolve(base64)
      }
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  } catch (error) {
    console.error('图片转换 base64 失败:', error)
    return ''
  }
}

/**
 * 生成笔记图片的详细描述
 * @param title 笔记标题
 * @param content 笔记内容
 * @param imageUrls 图片URL数组
 * @returns 图片描述文本
 */
export async function generateImageDescriptions(title: string, content: string, imageUrls: string[]): Promise<string> {
  if (imageUrls.length === 0) {
    return ''
  }

  try {
    // 构造消息内容
    const messageContent: MessageContent[] = [
      {
        type: 'text',
        text: `请根据以下笔记的标题和内容，详细描述图片中的内容，并说明图片与笔记内容的关联：

标题：${title}
内容：${content}

请为每张图片生成详细的描述，包括：
1. 图片中的主要元素和场景
2. 图片的风格和色调
3. 图片与笔记内容的关联性
4. 图片传达的情感或氛围

请用简洁专业的语言描述，每张图片的描述用换行分隔。`
      }
    ]

    // 添加图片（最多处理前3张，避免token过多）
    const imagesToProcess = imageUrls.slice(0, 3)
    for (const imageUrl of imagesToProcess) {
      messageContent.push({
        type: 'image_url',
        image_url: {
          url: imageUrl
        }
      })
    }

    const request: ChatCompletionRequest = {
      model: AI_MODEL,
      messages: [
        {
          role: 'user',
          content: messageContent
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    }

    const description = await callChatCompletion(request)
    return description
  } catch (error) {
    console.error('生成图片描述失败:', error)
    return ''
  }
}

/**
 * 根据用户输入的文字和图片，总结搜索意图
 * @param searchText 搜索文字
 * @param imageUrl 搜索图片URL（可选）
 * @returns 搜索意图总结
 */
export async function generateSearchIntent(searchText: string, imageUrl?: string): Promise<string> {
  try {
    const messageContent: MessageContent[] = []

    // 构造提示词
    let promptText = `请根据用户的搜索输入，总结用户想要搜索的内容关键词。

用户输入的文字：${searchText || '（无文字输入）'}`

    if (imageUrl) {
      promptText += `\n用户还上传了一张图片，请结合图片内容理解用户的搜索意图。`
    }

    promptText += `

请提取关键词和搜索意图，用简洁的语言总结（不超过100字），便于在笔记数据库中搜索匹配。
只输出关键词和搜索意图，不要有其他解释。`

    messageContent.push({
      type: 'text',
      text: promptText
    })

    // 如果有图片，添加图片
    if (imageUrl) {
      messageContent.push({
        type: 'image_url',
        image_url: {
          url: imageUrl
        }
      })
    }

    const request: ChatCompletionRequest = {
      model: AI_MODEL,
      messages: [
        {
          role: 'user',
          content: messageContent
        }
      ],
      temperature: 0.5,
      max_tokens: 200
    }

    const intent = await callChatCompletion(request)
    return intent
  } catch (error) {
    console.error('生成搜索意图失败:', error)
    return searchText // 如果失败，返回原始搜索文字
  }
}

/**
 * 测试 AI API 连接
 */
export async function testAIConnection(): Promise<boolean> {
  try {
    const request: ChatCompletionRequest = {
      model: AI_MODEL,
      messages: [
        {
          role: 'user',
          content: '你好'
        }
      ],
      max_tokens: 10
    }

    const response = await callChatCompletion(request)
    return response.length > 0
  } catch (error) {
    console.error('AI API 连接测试失败:', error)
    return false
  }
}
