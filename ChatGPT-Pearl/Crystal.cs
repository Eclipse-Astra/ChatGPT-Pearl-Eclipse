using System;
using System.IO;
using System.Text;
using System.Threading;
using System.Diagnostics;
using System.Windows.Forms;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.ComTypes;

internal static class Aurora {
    const string Identity = "EclipseStudio.Crystal.Dock";
    const string Caption = "ChatGPT Pearl";
    static readonly string OriginalIcon = Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"ChatGPT-White.ico");
    static readonly string Root = AppDomain.CurrentDomain.BaseDirectory;
    static readonly string Launcher = Application.ExecutablePath;
    static readonly string LogPath = Path.Combine(Root,"Aurora.log");
    static readonly string Shortcut = Path.Combine(Root, Caption+".lnk");
    static readonly string Light = Path.Combine(Root,"Light.txt");
    static Process worker;
    static int processId;
    static IntPtr window;
    static string client;
    static NotifyIcon tray;
    static ToolStripMenuItem[] buttons = new ToolStripMenuItem[4];
    static string[] labels = { "暂停主题", "经典", "月光", "太阳" };
    static bool warned; static int notice;
    static int requested=-1;
    static int checks;
    static bool grouped;
    [DllImport("shell32.dll",ExactSpelling=true)]
    static extern int SHGetPropertyStoreForWindow(IntPtr hwnd,ref Guid iid,[MarshalAs(UnmanagedType.Interface)] out Store store);
    static string Read(Store store,uint pid) {
        Key key=new Key(pid);Value v;store.GetValue(ref key,out v);
        try{return v.type==31?Marshal.PtrToStringUni(v.ptr):null;}finally{PropVariantClear(ref v);}
    }
    static string Relaunch() { return Quote(Launcher); }
    static bool BindWindow(IntPtr h,int pid) {
        if(h==IntPtr.Zero||FindWindow(pid)!=h)return false;
        Store store=null;
        try{
            Guid iid=typeof(Store).GUID;
            int hr=SHGetPropertyStoreForWindow(h,ref iid,out store);
            if(hr!=0 || store==null){ Log("WINDOW_STORE_UNAVAILABLE "+hr);return false; }
            if(Read(store,5)==Identity && Read(store,2)==Relaunch() && Read(store,4)==Caption && Read(store,3)==OriginalIcon+",0")return true;
            // Only the main window belonging to the client launched by this instance.
            string[] snapshot=new string[4];
            for(uint i=0;i<4;i++)snapshot[i]=Read(store,i+2);
            if(FindWindow(pid)!=h)return false;
            try{
                Put(store,2,Relaunch());
                Put(store,3,OriginalIcon+",0");
                Put(store,4,Caption);
                Put(store,5,Identity);
                if(!Match(store)||Read(store,2)!=Relaunch()||Read(store,4)!=Caption)
                    throw new InvalidOperationException("Window property verification failed");
                Log("WINDOW_RELAUNCH_OK");return true;
            }catch{
                if(FindWindow(pid)==h)for(uint i=0;i<4;i++)try{Put(store,i+2,snapshot[i]);}catch{}
                throw;
            }
        }catch(Exception e){Log("WINDOW_RELAUNCH_UNAVAILABLE "+e.HResult);return false;}
        finally{if(store!=null)Marshal.ReleaseComObject(store);}
    }


    [DllImport("shell32.dll",CharSet=CharSet.Unicode,ExactSpelling=true)] static extern int SetCurrentProcessExplicitAppUserModelID(string name);
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint pid);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr hwnd);
    [DllImport("user32.dll")] static extern bool ShowWindowAsync(IntPtr hwnd, int command);
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr hwnd);
    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr hwnd, uint key, ref uint color, uint len);
    [DllImport("ole32.dll")] static extern int PropVariantClear(ref Value v);
    [StructLayout(LayoutKind.Sequential,Pack=4)]
    struct Key {
        public Guid fmt;
        public uint pid;
        public Key(uint id){fmt=new Guid("9F4C2855-9F79-4B39-A8D0-E1D42DE1D5F3");pid=id;}
    }
    [StructLayout(LayoutKind.Explicit,Size=24)]
    struct Value {
        [FieldOffset(0)] public ushort type;
        [FieldOffset(8)] public IntPtr ptr;
    }
    [ComImport,Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface Store {
        void GetCount(out uint count);
        void GetAt(uint index, out Key key);
        void GetValue(ref Key key, out Value value);
        void SetValue(ref Key key, ref Value value);
        void Commit();
    }
    [ComImport,Guid("00021401-0000-0000-C000-000000000046")] class ShellLink {}
    [ComImport,Guid("000214F9-0000-0000-C000-000000000046"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface Link {
        void GetPath([Out,MarshalAs(UnmanagedType.LPWStr)] StringBuilder a,int b,IntPtr c,int d);
        void GetIDList(out IntPtr a);
        void SetIDList(IntPtr a);
        void GetDescription(IntPtr a,int b);
        void SetDescription([MarshalAs(UnmanagedType.LPWStr)] string s);
        void GetWorkingDirectory(IntPtr a,int b);
        void SetWorkingDirectory([MarshalAs(UnmanagedType.LPWStr)] string s);
        void GetArguments(IntPtr a,int b);
        void SetArguments([MarshalAs(UnmanagedType.LPWStr)] string s);
        void GetHotkey(out short a);
        void SetHotkey(short a);
        void GetShowCmd(out int a);
        void SetShowCmd(int a);
        void GetIconLocation([Out,MarshalAs(UnmanagedType.LPWStr)] StringBuilder a,int b,out int c);
        void SetIconLocation([MarshalAs(UnmanagedType.LPWStr)] string path,int index);
        void SetRelativePath([MarshalAs(UnmanagedType.LPWStr)] string path,int flags);
        void Resolve(IntPtr hwnd,int flags);
        void SetPath([MarshalAs(UnmanagedType.LPWStr)] string path);
    }
    static void Put(Store store,uint id,string text) {
        Key key=new Key(id); Value v=new Value();
        if(text!=null){v.type=31;v.ptr=Marshal.StringToCoTaskMemUni(text);}
        try{store.SetValue(ref key,ref v);}finally{PropVariantClear(ref v);}
    }
    static bool Match(Store store) {
        Key key=new Key(5);Value v;
        store.GetValue(ref key,out v);
        try{return v.type==31 && Marshal.PtrToStringUni(v.ptr)==Identity;}
        finally { PropVariantClear(ref v); }
    }
    static bool IsLauncher(object obj){
        var b=new StringBuilder(32768);
        ((Link)obj).GetPath(b,b.Capacity,IntPtr.Zero,4);
        return String.Equals(b.ToString(),Launcher,StringComparison.OrdinalIgnoreCase);
    }
    static bool HasChatIcon(object obj){
        var b=new StringBuilder(32768);
        int index;
        ((Link)obj).GetIconLocation(b,b.Capacity,out index);
        return index==0 && String.Equals(b.ToString(),OriginalIcon,StringComparison.OrdinalIgnoreCase);
    }
    static void InspectPin(){
        string result="没有读到同名固定项。部分 Windows 版本不公开固定项，请用完全退出后重开的方式验证。";
        try{
            string dir=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),@"Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar");
            foreach(string file in Directory.GetFiles(dir,Caption+"*.lnk")){
                object obj=new ShellLink();
                try{
                    ((IPersistFile)obj).Load(file,0);
                    if(IsLauncher(obj)){
                        result=!HasChatIcon(obj)?"固定项的图标路径与新快捷方式不同。请先核对实际显示的图标。":Match((Store)obj)?"固定项已指向本目录的换肤启动器，标识匹配。":"固定项指向换肤启动器，但 Windows 可能分成两个图标。";
                        break;
                    }
                    result="检测到同名固定项指向其他程序。请退出后改为固定本目录的 ChatGPT Pearl 快捷方式。";
                }finally{Marshal.ReleaseComObject(obj);}
            }
        }catch(Exception){ }
        Note(result+"\n"+(grouped?"运行窗口的重新启动命令已核对。":"本次未确认窗口分组。请只固定文件夹里的快捷方式。"));
    }
    static void MakeShortcut(){
        object obj=new ShellLink();
        try{
            Link link=(Link)obj;
            link.SetPath(Launcher);
            link.SetDescription(Caption);
            link.SetWorkingDirectory(Root);
            link.SetIconLocation(OriginalIcon,0);
            Store store=(Store)obj;
            Put(store,5,Identity);
            store.Commit();
            ((IPersistFile)obj).Save(Shortcut,true);
        }finally{Marshal.ReleaseComObject(obj);}
        obj=new ShellLink();
        try{
            ((IPersistFile)obj).Load(Shortcut,0);
            if(!HasChatIcon(obj)||!IsLauncher(obj)||!Match((Store)obj))throw new InvalidOperationException("Shortcut ID mismatch"); Log("SHORTCUT_ID_OK "+Identity);
        }finally{Marshal.ReleaseComObject(obj);}
    }
    static void Log(string s) {
        try{File.AppendAllText(LogPath,DateTime.Now.ToString("HH:mm:ss")+" "+s+Environment.NewLine,Encoding.UTF8);}catch(Exception){}
    }
    static void Note(string s){MessageBox.Show(s,Caption,MessageBoxButtons.OK,MessageBoxIcon.Information);}
    static ProcessStartInfo Hidden(string file,string args){
        ProcessStartInfo p=new ProcessStartInfo(file,args);
        p.UseShellExecute=false;p.CreateNoWindow=true;p.WindowStyle=ProcessWindowStyle.Hidden;p.WorkingDirectory=Root;
        return p;
    }
    static string Quote(string s){return "\""+s+"\"";}
    internal static string Locate(){
        string ps=Path.Combine(Environment.SystemDirectory,@"WindowsPowerShell\v1.0\powershell.exe");
        ProcessStartInfo p=Hidden(ps,"-NoLogo -NoProfile -NonInteractive -WindowStyle Hidden -Command "+Quote("(Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1).InstallLocation"));
        p.RedirectStandardOutput=true;
        using(Process proc=Process.Start(p)){
            if(!proc.WaitForExit(15000))throw new Exception("查询商店版客户端超时。");
            string folder=proc.StandardOutput.ReadToEnd().Trim();
                        if(folder.Length==0){
                string known=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),@"WindowsApps\OpenAI.Codex_26.1209.5187.0_x64__2p2nqsd0c76g0");
                if(!File.Exists(Path.Combine(known,@"app\ChatGPT.exe")))throw new Exception("未找到商店版 OpenAI.Codex。请从官方入口启动。");
                folder=known;
            }
            string exe=Path.Combine(folder,@"app\ChatGPT.exe");
            if(!File.Exists(exe))throw new Exception("未找到客户端程序。");
            return exe;
        }
    }
    static string Node(){
        string cached=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),@".cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe");
        if(File.Exists(cached))return cached;
        foreach(string item in Environment.GetEnvironmentVariable("PATH").Split(';')){
            try{
                string dir=item.Trim().Trim('"');
                if(dir.Length<3 || dir[1]!=':' || dir[2]!='\\')continue;
                string path=Path.Combine(dir,"node.exe");
                if(File.Exists(path))return path;
            }catch(ArgumentException){}
        }
        throw new Exception("未找到 Node.js。请检查原版工作模式运行环境。");
    }
    static IntPtr FindWindow(int pid){
        try{
            using(Process p=Process.GetProcessById(pid)){
                if(!String.Equals(p.MainModule.FileName,client,StringComparison.OrdinalIgnoreCase))return IntPtr.Zero;
                IntPtr h=p.MainWindowHandle;
                uint owner;
                if(h!=IntPtr.Zero && GetWindowThreadProcessId(h,out owner)!=0 && owner==pid)return h;
            }
        }catch(Exception){}
        return IntPtr.Zero;
    }
    static bool ActivateExisting(){
        bool found=false;
        foreach(Process p in Process.GetProcessesByName("ChatGPT")){
            using(p){
                try{
                    if(p.SessionId!=Process.GetCurrentProcess().SessionId)continue;
                    IntPtr h=FindWindow(p.Id);
                    if(h==IntPtr.Zero)continue;
                    if(IsIconic(h))ShowWindowAsync(h,9);
                    SetForegroundWindow(h);found=true;break;
                }catch(Exception){}
            }
        }
        return found;
    }
    static void CaptionColors(IntPtr h,bool active){
        uint color=active?0xffe6dfU:0xffffffffU,ink=active?0x4e1825U:0xffffffffU;
        int result=DwmSetWindowAttribute(h,35,ref color,4);
        if(result==0)DwmSetWindowAttribute(h,36,ref ink,4);
        Log("CAPTION_API "+result);
    }
    static void Select(int i){
        try{
            worker.StandardInput.WriteLine(i);
            worker.StandardInput.Flush();
            Mark(i);
            if(window!=IntPtr.Zero && FindWindow(processId)==window)CaptionColors(window,i!=0);
        }catch(Exception){Note("主题连接已断开，请查看 Eclipse.log。");}
    }
    static void Mark(int i){
        for(int j=0;j<4;j++)buttons[j].Checked=j==i;
        tray.Text=Caption+" · "+labels[i];
    }
    static void Menu(){
        tray=new NotifyIcon();
        tray.Icon=Icon.ExtractAssociatedIcon(Launcher)??SystemIcons.Application;
        ContextMenuStrip menu=new ContextMenuStrip();
        foreach(int i in new int[]{1,2,3,0}){
            int target=i;
            buttons[i]=new ToolStripMenuItem(labels[i],null,delegate{Select(target);});
            menu.Items.Add(buttons[i]);
        }
        menu.Items.Add(new ToolStripSeparator());
        menu.Items.Add("检查固定项",null,delegate{InspectPin();});
        menu.Items.Add("打开主题文件夹",null,delegate{Process.Start("explorer.exe",Quote(Root.TrimEnd('\\')));});
        tray.ContextMenuStrip=menu;
        tray.DoubleClick+=delegate{ActivateExisting();};
        int initial=2;
        try{int v;if(int.TryParse(File.ReadAllText(Light).Trim(),out v)&&v>=1&&v<=3)initial=v;}catch(Exception){}
        Mark(initial);tray.Visible=true;
    }
    static void Tick(object sender,EventArgs e){
        if(Interlocked.Exchange(ref notice,0)==1 && tray!=null){
            tray.ShowBalloonTip(5000,Caption,"换肤暂未成功，已保留客户端。右键托盘图标选择亮度可重试。",ToolTipIcon.Info);
        }
        if(worker.HasExited){
            if(worker.ExitCode!=0&&!warned){warned=true;Note("客户端或主题进程意外退出，请查看 Eclipse.log 最后几行。");}
            Application.ExitThread();return;
        }
        int pid=System.Threading.Interlocked.CompareExchange(ref processId,0,0);
        if(pid==0)return;
        IntPtr h=FindWindow(pid);
        if(h==IntPtr.Zero)return;
        if(h!=window){window=h;checks=0;grouped=false;CaptionColors(h,!buttons[0].Checked);}
        int next=Interlocked.Exchange(ref requested,-1);
        if(next>=0 && next<=3){Mark(next);CaptionColors(h,next!=0);}
        if(checks<15){
            checks++;
            if(checks==1 || checks==5 || checks==15)grouped=BindWindow(h,pid);
        }
    }
    static bool Running(){
        int self=Process.GetCurrentProcess().SessionId;
        foreach(Process p in Process.GetProcessesByName("ChatGPT")){
            using(p){try{if(p.SessionId==self && !p.HasExited)return true;}catch(Exception){}}
        }
        return false;
    }
    [STAThread] static int Main(string[] args){

        try {
            Marshal.ThrowExceptionForHR(SetCurrentProcessExplicitAppUserModelID(Identity));
                        if(args.Length==1 && args[0]=="--check"){
                                bool valid=File.Exists(Locate()) && File.Exists(Node()) && File.Exists(OriginalIcon);
                foreach(string f in new string[]{"bridge.cjs","session.cjs","start.cjs","theme.cjs","dock.js","crown.cjs","light.js","ice.css","moon.png"})
                    valid=valid && File.Exists(Path.Combine(Root,f));
                Log(valid?"PREFLIGHT_OK":"PREFLIGHT_FAILED");
                return valid ? 0 : 2;
            }
            if(args.Length==1 && args[0]=="--shortcut"){
                // Preparing a link does not change a running session.
                MakeShortcut();return 0;
            }
            Application.EnableVisualStyles();
            Log("ENTRY");client=Locate();
            bool first;
            using(Mutex guard=new Mutex(true,@"Local\EclipseStudio.Aurora.Desktop",out first)){
                if(!first){if(!ActivateExisting())Note("已有换肤进程，若正在退出请稍等几秒再打开。");return 0;}
                try{
                    Log("LAUNCHER_START");

                    try{if(!File.Exists(Shortcut))MakeShortcut();}catch(Exception e){Log("SHORTCUT_FAILED "+e.HResult);}
                    if(Running()){
                        Log("EXISTING_CLIENT_NO_LAUNCH");
                        if(MessageBox.Show("ChatGPT 仍在运行。要在你手动退出后自动打开换肤版吗？\n\n选「是」后，请在原窗口点「文件 → 退出」。我会等待 3 分钟，不会关闭你的窗口。","ChatGPT Pearl",MessageBoxButtons.YesNo,MessageBoxIcon.Question)!=DialogResult.Yes)return 0;
                        Stopwatch wait=Stopwatch.StartNew();
                        while(Running()&&wait.Elapsed<TimeSpan.FromMinutes(3))Thread.Sleep(750);
                        if(Running()){Log("WAIT_TIMEOUT");Note("已停止等待。完全退出客户端后双击 ChatGPT Pearl 即可。");return 0;}
                        Thread.Sleep(800);
                        if(Running())return 0;
                    }
                    ProcessStartInfo p=Hidden(Node(),Quote(Path.Combine(Root,"start.cjs"))+" "+Quote(client)+" --tray");
                    p.RedirectStandardInput=true;p.RedirectStandardOutput=true;
                    worker=new Process();worker.StartInfo=p;
                    worker.OutputDataReceived+=delegate(object sender,DataReceivedEventArgs e){
                        int v;
                                                if(e.Data!=null && e.Data.StartsWith("THEME_PAUSED_KEEP_CLIENT") && e.Data.EndsWith("attempt=3"))Interlocked.Exchange(ref notice,1);
                        if(e.Data!=null && e.Data.StartsWith("LIGHT ") && e.Data.Length==7 && int.TryParse(e.Data.Substring(6),out v) && v>=0 && v<=3)Interlocked.Exchange(ref requested,v);
                        if(e.Data!=null && e.Data.StartsWith("AURORA_PID ") && int.TryParse(e.Data.Substring(11),out v))Interlocked.Exchange(ref processId,v);
                    };
                    worker.Start();worker.BeginOutputReadLine();Menu();
                    using(System.Windows.Forms.Timer t=new System.Windows.Forms.Timer()){
                        t.Interval=900;t.Tick+=Tick;t.Start();Application.Run();
                    }
                } finally {
                    if(tray!=null){tray.Visible=false;tray.Dispose();}

                    if(worker!=null)worker.Dispose();
                    guard.ReleaseMutex();
                }
            }
            return 0;
        }catch(Exception ex){
            Log("LAUNCHER_ERROR "+ex.HResult);
            if(args.Length==0)Note("无法启动主题。"+ex.Message);
            return 1;
        }
    }
}
