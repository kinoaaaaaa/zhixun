/**
 * AI 服务测试文件
 * 用于验证 AI 功能是否正常工作
 *
 * 注意：这不是自动化测试，需要手动运行和验证结果
 */

import {generateImageDescriptions, generateSearchIntent, testAIConnection} from './ai'

/**
 * 测试 AI 连接
 */
export async function testConnection() {
  console.log('测试 AI 连接...')
  const isConnected = await testAIConnection()
  console.log('连接结果:', isConnected ? '成功' : '失败')
  return isConnected
}

/**
 * 测试图片描述生成
 */
export async function testImageDescription() {
  console.log('测试图片描述生成...')

  const title = '美食探店'
  const content = '今天去了一家新开的日料店，环境很棒，菜品也很精致'
  const imageUrls = ['https://example.com/restaurant.jpg', 'https://example.com/sushi.jpg']

  const description = await generateImageDescriptions(title, content, imageUrls)
  console.log('生成的描述:', description)
  return description
}

/**
 * 测试搜索意图生成
 */
export async function testSearchIntent() {
  console.log('测试搜索意图生成...')

  // 测试纯文字搜索
  const intent1 = await generateSearchIntent('想找一些好吃的甜品店推荐')
  console.log('文字搜索意图:', intent1)

  // 测试文字+图片搜索
  const intent2 = await generateSearchIntent('这是什么菜', 'https://example.com/food.jpg')
  console.log('图片搜索意图:', intent2)

  return {intent1, intent2}
}

/**
 * 运行所有测试
 */
export async function runAllTests() {
  console.log('=== 开始 AI 服务测试 ===\n')

  try {
    // 测试 1: 连接测试
    console.log('【测试 1】连接测试')
    const connected = await testConnection()
    console.log('')

    if (!connected) {
      console.log('❌ AI 连接失败，请检查 API Key 配置')
      return
    }

    // 测试 2: 图片描述生成
    console.log('【测试 2】图片描述生成')
    await testImageDescription()
    console.log('')

    // 测试 3: 搜索意图生成
    console.log('【测试 3】搜索意图生成')
    await testSearchIntent()
    console.log('')

    console.log('=== 测试完成 ===')
  } catch (error) {
    console.error('测试过程中出现错误:', error)
  }
}

// 如果直接运行此文件，执行所有测试
if (typeof window === 'undefined') {
  // Node.js 环境
  runAllTests()
}
