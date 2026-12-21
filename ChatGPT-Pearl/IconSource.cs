using System;
using System.IO;
using System.Drawing;
using System.Collections.Generic;
internal static class CrystalIconSource {
    static byte[] Build(string exe){
        string assets=Path.Combine(Directory.GetParent(Path.GetDirectoryName(exe)).FullName,"assets");
        List<byte[]> images=new List<byte[]>();
        List<int> sizes=new List<int>();
        foreach(int n in new int[]{16,20,24,30,32,36,40,44,48,60,64,72,80,96,256}){
            string path=Path.Combine(assets,"Square44x44Logo.targetsize-"+n+"_altform-unplated.png");
            if(!File.Exists(path))continue;
            byte[] b=File.ReadAllBytes(path);
            using(MemoryStream m=new MemoryStream(b))
            using(Bitmap bmp=new Bitmap(m)){
                if(bmp.Width!=n||bmp.Height!=n)continue;
                int white=0,visible=0;
                for(int y=0;y<n;y++)for(int x=0;x<n;x++){
                    Color c=bmp.GetPixel(x,y);
                    if(c.A<48)continue;
                    visible++;
                    if(c.R>=220&&c.G>=220&&c.B>=220)white++;
                }
                if(visible==0||white<visible*.90||visible==n*n)continue;
            }
            sizes.Add(n);images.Add(b);
        }
        if(!sizes.Contains(32)||!sizes.Contains(256))throw new InvalidDataException("White ChatGPT Start menu logo missing.");
        using(MemoryStream m=new MemoryStream())
        using(BinaryWriter w=new BinaryWriter(m)){
            w.Write((ushort)0);w.Write((ushort)1);w.Write((ushort)images.Count);
            int pos=6+16*images.Count;
            for(int i=0;i<images.Count;i++){
                byte n=(byte)(sizes[i]%256);
                w.Write(n);w.Write(n);w.Write((ushort)0);w.Write((ushort)1);w.Write((ushort)32);
                w.Write(images[i].Length);w.Write(pos);pos+=images[i].Length;
            }
            foreach(byte[] b in images)w.Write(b);
            return m.ToArray();
        }
    }
    static int Main(){
        try{
            byte[] b=Build(Aurora.Locate());
            using(MemoryStream m=new MemoryStream(b))
            using(Icon check=new Icon(m,32,32)){if(check.Width!=32)return 2;}
            File.WriteAllBytes(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"ChatGPT-White.ico"),b);
            Console.WriteLine("ChatGPT white icon: "+BitConverter.ToUInt16(b,4)+" sizes.");return 0;
        }catch(Exception e){Console.WriteLine(e.Message);return 1;}
    }
}
