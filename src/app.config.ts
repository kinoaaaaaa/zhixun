const pages = [
  'pages/home/index',
  'pages/search/index',
  'pages/publish/index',
  'pages/profile/index',
  'pages/login/index',
  'pages/detail/index'
]

export default defineAppConfig({
  pages,
  tabBar: {
    color: '#999999',
    selectedColor: '#E91E63',
    backgroundColor: '#ffffff',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页',
        iconPath: './assets/images/unselected/home.png',
        selectedIconPath: './assets/images/selected/home.png'
      },
      {
        pagePath: 'pages/search/index',
        text: '搜索',
        iconPath: './assets/images/unselected/search.png',
        selectedIconPath: './assets/images/selected/search.png'
      },
      {
        pagePath: 'pages/publish/index',
        text: '发布',
        iconPath: './assets/images/unselected/publish.png',
        selectedIconPath: './assets/images/selected/publish.png'
      },
      {
        pagePath: 'pages/profile/index',
        text: '我的',
        iconPath: './assets/images/unselected/profile.png',
        selectedIconPath: './assets/images/selected/profile.png'
      }
    ]
  },
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTitleText: '智能笔记',
    navigationBarTextStyle: 'black'
  }
})
