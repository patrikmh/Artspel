"""The nine old records: only the ends are trimmed and the loudness evened out, the needle may be heard."""
import subprocess,json,os
R='/tmp/claude-0/s/734925845647/scratchpad/ny/rec/raw/';O='/home/claude/artspel/dist/assets/'
for k in ['shout','waller','chimes','snake','jelly','blythe','bix','bessie','muskrat']:
    f="silenceremove=start_periods=1:start_threshold=-38dB:start_silence=0.15,highpass=f=70,lowpass=f=6500,afade=t=in:d=0.05,dynaudnorm=f=400:g=21:p=0.7:m=6:r=0.0,loudnorm=I=-17:TP=-1.5:LRA=11"
    subprocess.run(['ffmpeg','-v','error','-y','-i',R+k+'.mp3','-ac','1','-ar','32000','-af',f,'-c:a','libmp3lame','-b:a','56k',O+f'ny-rec-{k}.mp3'],check=True);d=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',O+f'ny-rec-{k}.mp3'],capture_output=True,text=True).stdout.strip();print(k,d,os.path.getsize(O+f'ny-rec-{k}.mp3')//1024,'kB')
