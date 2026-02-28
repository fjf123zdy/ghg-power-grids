# 部署
GitHub 仓库: https://github.com/fjf123zdy/ghg-power-grids
GitHub Pages 地址: https://fjf123zdy.github.io/ghg-power-grids/
Manifest 文件: https://fjf123zdy.github.io/ghg-power-grids/manifest.xml

# 如何使用该插件
## 方法一：通过 Sideload（侧载）安装到 Excel 桌面版
下载 manifest 文件
打开浏览器访问 https://fjf123zdy.github.io/ghg-power-grids/manifest.xml
右键 → "另存为" → 保存到本地（如 D:\manifest.xml）
创建共享文件夹
在本地创建一个文件夹，例如 C:\AddinManifests\
将下载的 manifest.xml 复制到该文件夹中
右键该文件夹 → 属性 → 共享 → 共享此文件夹（确保有读取权限）
在 Excel 中配置信任的加载项目录
打开 Excel → 文件 → 选项 → 信任中心 → 信任中心设置
选择 "受信任的加载项目录"
在 "目录 URL" 输入框中填入共享文件夹路径：\\你的计算机名\AddinManifests 或 C:\AddinManifests\
勾选 "在菜单中显示"
点击 "确定" 保存
加载插件
重启 Excel
点击菜单栏 "插入" → "我的加载项" → "共享文件夹"
找到 "电网企业温室气体排放核算" 并点击 "添加"
开始使用
在 Excel 的 "开始" 选项卡中，会出现 "GHG核算" 分组
点击 "排放核算" 按钮即可打开任务面板

## 方法二：通过 Excel Online（网页版 Excel）使用
打开 https://www.office.com 登录你的 Microsoft 账号
打开任意 Excel 工作簿
点击 "插入" → "Office 加载项" → "上载我的加载项"
上传下载好的 manifest.xml 文件
插件加载后即可使用
方法三：分享给其他用户
将以下信息发送给需要使用的用户：
> Manifest 下载地址: https://fjf123zdy.github.io/ghg-power-grids/manifest.xml
>
> 按照上述方法一或方法二安装即可使用。

## 注意事项：
该插件需要 Excel 2016 或更高版本，或 Microsoft 365 订阅
首次加载时浏览器可能会提示安全警告，点击"允许"即可
插件的所有静态资源都托管在 GitHub Pages 上，无需后端服务器
