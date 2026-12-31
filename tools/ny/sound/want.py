import subprocess,re
def ls(r):return subprocess.run(['git','ls-tree','-r','--name-only','HEAD'],cwd=r,capture_output=True,text=True).stdout.split('\n')
def get(r,l):
    l=sorted(set(l));print(r,len(l));open('/tmp/claude-0/s/734925845647/scratchpad/smp/'+r+'.txt','w').write('\n'.join(l));p=subprocess.run(['git','checkout','HEAD','--pathspec-from-file=../'+r+'.txt'],cwd=r,capture_output=True,text=True);print(p.returncode,p.stderr[-200:])
V=ls('VCSL');w=[f for f in V if 'Upright Piano, Knight/Sustains/' in f and re.search(r'_(F0|A0|C#1|F1|A1|C#2|F2|A2|C#3|F3|A3|C#4|F4|A4|C#5|F5|A5|C#6)\.wav$',f)]
w+=[f for f in V if 'Steinway B/Sus/' in f and re.search(r'Close_(C|E|G#)[1-6]_vl[24]_rr1',f)]
w+=[f for f in V if 'Tenor Saxophone/' in f and f.endswith('.wav') and ('Non-Vib' in f or '/Vibrato' in f or 'rr1' in f)]
w+=[f for f in V if f.endswith('.wav') and re.search(r'Anvil/Anvil_Hit._v[23]_rr1_(Mid|Close)|Claps/|Cowbell2_(Muted|Hit)_v[12]_rr1_Mid|Triangles/Triangle1_Hit[A-Z]*_v[12]_rr[12]_Mid|Shaker, Small/Mid_Shaker(Double)?_(Up|Down|Hit)?|Tambourine 1/Tamb1_(Hit|Shake)_v2_rr[12]_Mid|Woodblock/wood_click|Tubular Bells 1/chimes_(C|D|E|G)[34]?.*_(f|ff)_rr1|Ball Whistle/|Brake Drum/.*Mid|Suspended Cymbal 1/',f)]
get('VCSL',w)
D=ls('virtuosity_drums');P=[r'ride/{m}_ride_ride_vl(1|2|3|4)_rr[123]',r'ride/{m}_ride_bell_vl[123]_rr1',r'flatride/{m}_flatride_ride_vl[234]_rr[12]',r'hh/{m}_hh_closed_vl(1|2|3|4)_rr[12]',r'hh/{m}_hh_half_vl[23]_rr1',r'hh/{m}_hh_open_vl[23]_rr1',r'hh/{m}_hh_pedal_vl[123]_rr[12]',r'kick/{m}_kick_snoff_vl[1-4]_rr[12]',r'snare/{m}_snare_center_vl(4|8|12|16|20|24|28|34)\.',r'snare/{m}_snare_crossstick_vl(5|9|13)\.',r'snare/{m}_snare_buzz_vl(2|5|8|11)\.',r'snare/{m}_snare_rimshot_vl(6|11)\.',r'snare/{m}_snare_offcenter_vl(3|6|10|16)\.',r'snare/{m}_snare_flam_vl(4|9)\.',r'htom/{m}_htom_center_vl(5|11)\.',r'ltom/{m}_ltom_center_vl(5|11)\.',r'crash/{m}_crash_crash_vl[13]_rr1',r'snare/{m}_snare_roll_vl[24]']
print(len(D));get('virtuosity_drums',[f for f in D if any(re.search('Samples/'+m+'/'+p.format(m=m),f) for m in('mid','oh') for p in P)]+[f for f in D if re.search(r'Samples/kickmic/kick/kickmic_kick_snoff_vl[1-4]_rr[12]',f)])
M=ls('karoryfer.meatbass');get('karoryfer.meatbass',[f for f in M if re.search(r'/pizz/(a|c|eb|gb)[0-3]_vl[24]_rr[12]\.wav',f)])
