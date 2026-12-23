<div align="center">

# ChatGPT Pearl · Eclipse

**[English download · ZIP · 7.46 MiB](https://github.com/Eclipse-Astra/ChatGPT-Pearl-Eclipse/raw/refs/heads/main/Pearl-English.zip)**　 ·　 [Windows setup & preview](./English.md)

**Windows 11 x64 上的 ChatGPT / Codex 桌面主题**

钢琴与星河铺在窗口背后，紫白水晶边框沿着输入框和侧栏展开。

**[下载主题包 · ZIP · 7.77 MiB](https://github.com/Eclipse-Astra/ChatGPT-Pearl-Eclipse/raw/refs/heads/main/ChatGPT-Pearl-Eclipse.zip)**　 ·　 [快速安装](#快速安装)　 ·　 [详细说明与故障排查](./ChatGPT-Pearl/README.md)

![月光模式下的首页与水晶输入框](./ChatGPT-Pearl/gallery/Eclipse-Home-V2.png)

</div>

## 快速安装

请先确认你使用的是 **Windows 11 x64**，已通过 Microsoft Store 将 `OpenAI.Codex` 安装在系统盘默认位置，且包内有 `app\ChatGPT.exe`。启动器需要 .NET Framework 4.x 的 64 位编译器和 Node.js，优先使用 Codex 自带的 Node.js。若提示缺失，可安装 [Node.js LTS](https://nodejs.org/)。

1. **解压**　下载上方的主题包，右键选择「全部解压」。将整个 `ChatGPT-Pearl` 文件夹放到长期保留的位置。
2. **预览**　双击 `Eclipse.html` 查看三张展示图，或打开 `Preview.html` 试用交互示例。仅预览可跳过后续步骤。
3. **启动**　保存工作，从「文件 → 退出」或系统托盘完全退出客户端。双击 `Setup.cmd`，等待编译完成并自动启动。首次使用可能需要重新登录。
4. **日常使用**　从生成的 **ChatGPT Pearl** 快捷方式启动。想回到原版，完全退出后使用原来的客户端入口即可。

> 这是第三方主题，与 OpenAI 无隶属关系。启动器使用独立用户目录，通过本机调试管道访问客户端页面并加载样式和脚本。请先检查[项目源码](./ChatGPT-Pearl/)，仅运行你信任的版本。客户端更新可能影响显示效果。

## 旧版升级

请从上方原链接重新下载，解压到**新目录**。完全退出客户端后，运行新目录中的 `Setup.cmd`。确认新版能正常打开后，再把新快捷方式固定到任务栏。自定义过壁纸的话，记得先备份原目录中的 `moon.png`。

## 阅读清晰度与亮度

**觉得字淡或紫色气泡太亮？** 打开左下角的「皮肤」，向右拖动「阅读清晰度」。文字和控件的对比度会提高，气泡的紫色亮边会减弱。点「还原」可回到默认的 0%。滑块只调整界面，壁纸、图片和视频保持原样。

右上角的最小化、最大化和关闭图标各有一颗紫晶作底衬，下面一排工具图标也改成了深色。即使清晰度设为 0%，顶栏也会保留这些调整。紫晶需要客户端提供窗口按钮的位置，全屏或开启系统强制颜色时会隐藏。

在左下角打开「皮肤」，选择 **经典** 保留原图亮度、**月光** 使用默认冷色调，或选 **太阳** 提亮背景。点击「暂停主题」可临时恢复原界面。

| 对话页 | 皮肤菜单 |
| :---: | :---: |
| ![对话页底部输入框](./ChatGPT-Pearl/gallery/Eclipse-Chat-V2.png) | ![三档亮度和暂停主题入口](./ChatGPT-Pearl/gallery/Eclipse-Skins-V2.png) |

以上为原版展示图，已隐藏聊天内容。新版滑块与紫晶效果可在解压后打开 `Preview.html` 试用，预览中的窗口图标仅供展示。实际使用时，侧栏会显示你自己的项目和历史记录。

<details>
<summary>如何替换壁纸？</summary>

完全退出客户端，备份主题目录中的 `moon.png`，再用同名 PNG 横图替换。建议将主体放在右侧，左侧保留暗部，便于阅读侧栏文字。

</details>

<details>
<summary>启动后没有看到主题？</summary>

确认已经完整解压，且 `Setup.cmd` 和 `moon.png` 位于同一目录。退出托盘中的客户端，再使用 **ChatGPT Pearl** 快捷方式启动。若仍未生效，请查看[常见问题](./ChatGPT-Pearl/README.md#常见问题)。

</details>
