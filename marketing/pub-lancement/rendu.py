import asyncio, subprocess, os
from playwright.async_api import async_playwright
FPS=30; DUREE=27.0
async def main():
    ff = subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","image2pipe","-framerate",str(FPS),"-c:v","mjpeg","-i","-",
        "-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p","-movflags","+faststart","tmp_pub.mp4"], stdin=subprocess.PIPE)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width":1080,"height":1920})
        await pg.goto("file:///home/claude/video/pub.html"); await pg.wait_for_timeout(500)
        for i in range(int(DUREE*FPS)):
            await pg.evaluate(f"render({i/FPS})")
            ff.stdin.write(await pg.screenshot(type="jpeg", quality=92))
        await b.close()
    ff.stdin.close(); rc=ff.wait()
    if rc==0: os.replace("tmp_pub.mp4","Pub-Avenue-des-Createurs.mp4")
    print("rc",rc)
asyncio.run(main())
