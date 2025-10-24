import {View} from '@tarojs/components'
import {reLaunch, switchTab} from '@tarojs/taro'
import {LoginPanel} from 'miaoda-auth-taro'
import type React from 'react'

const Login: React.FC = () => {
  const handleLoginSuccess = async (_user: unknown) => {
    const path = '/pages/home/index'
    try {
      switchTab({url: path})
    } catch (_e) {
      reLaunch({url: path})
    }
  }

  return (
    <View className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      <LoginPanel onLoginSuccess={handleLoginSuccess} />
    </View>
  )
}

export default Login
