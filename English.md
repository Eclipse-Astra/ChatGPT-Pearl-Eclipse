# ChatGPT Pearl · Eclipse for Windows

[**Download the English edition**](https://github.com/Eclipse-Astra/ChatGPT-Pearl-Eclipse/raw/refs/heads/main/Pearl-English.zip) · [中文安装说明](./README.md#快速安装)

A piano under the stars, violet crystal controls and a slider for reading contrast. Switch between Classic, Moonlight and Sunlight or pause the theme in one click. The launcher and theme menu are in English. The desktop app keeps its own language setting.

## Preview without installing

Extract the entire ZIP and open `ChatGPT-Pearl/Preview.html` in a desktop browser. Select **Themes** in the bottom left, then drag **Reading clarity**. The offline preview uses sample messages and simulated window controls. Try 65% if you prefer less glow.

## Install on Windows 11 x64

Check that the Microsoft Store package `OpenAI.Codex` contains `app\ChatGPT.exe` under `C:\Program Files\WindowsApps`. The launcher requires the 64-bit .NET Framework 4.x compiler and Node.js. It looks for the bundled Codex runtime first, then Node.js on PATH.

1. Keep the extracted **ChatGPT-Pearl** folder in a permanent location.
2. Save your work and quit the desktop app completely from the tray or **File → Exit**.
3. Review the included source, then run **Setup.cmd**. It compiles the launcher locally and opens the app using a separate profile. You may need to sign in again.
4. Use the new **ChatGPT Pearl** shortcut for later launches. To return to the original interface, quit fully and use the original app shortcut.

For custom wallpapers, updates and troubleshooting, see **README.md** inside the English ZIP.

This independent project is unaffiliated with OpenAI. The launcher applies styles and scripts through a local debugging pipe that can access page content. Only run code you trust. Client updates may affect compatibility.

**ZIP SHA-256**

```text
24a93332441115d36f55a90dc58a64d7fc3ba10def8d28fec1dc621879d3a2a7
```
