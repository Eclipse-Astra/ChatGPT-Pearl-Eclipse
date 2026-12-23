ChatGPT Pearl  |  Windows 11 x64

当前文件夹已有「ChatGPT Pearl」快捷方式时，双击它即可。若只看到源码，请在完整解压后双击 Setup.cmd，首次会自动编译、生成快捷方式并打开换肤版。后续可直接用快捷方式。
如果客户端还开着，新启动器会询问是否等待。选择「是」后，在 3 分钟内通过「文件 → 退出」完全退出原窗口。启动器会等它退出再启动换肤版。如果选择「否」或超时，稍后可以再次双击。
将文件夹中「ChatGPT Pearl」快捷方式固定到任务栏。官方入口仍然打开普通版。请保留该文件夹，避免移动路径。若有旧紫钻或旧立体图标，可在确认新入口有效后取消固定旧入口。
打开左下角的「皮肤」，向右拖动「阅读清晰度」提高文字和控件的对比度。点「还原」回到默认值 0%。
左下角的紫晶用来切换经典、月光、太阳或暂停。右键通知区域白色 ChatGPT 图标可检查固定项。Preview.html 仅预览界面。

这是本地第三方主题启动器，沿用换肤版用户目录和本机管道。所需组件为商店包 OpenAI.Codex（app\ChatGPT.exe）、Node.js 及 Windows .NET Framework 4.x x64。编译时从本机安装包 assets 读取透明白色图标，保留原始尺寸。不会修改商店客户端文件，也不会自动修改固定项。
故障排查可以查看 Aurora.log 的 ENTRY、LAUNCHER_START 及 Eclipse.log 的 BACKGROUND_STYLE_OK、DOCK_READY。若显示 EXISTING_CLIENT_NO_LAUNCH，说明检测到了正在运行的 ChatGPT。仅在看到 PREFLIGHT_OK 时，代表环境检查成功，尚未完成启动。保留旧版，完全退出后可随时切回。
