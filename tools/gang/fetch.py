# python3 fetch.py <folder> : the recordings, as BVH files, to <folder>/mocap
import sys,os,urllib.request
BASE='https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/'
TAKES="""
02_01 02_03 07_01 07_02 07_03 07_04 07_05 07_11 07_12 08_01 08_02 08_04 08_05 08_11 104_01
104_02 104_04 104_06 104_08 104_09 104_10 104_11 104_19 104_22 104_27 104_35 104_36 104_37
104_39 104_48 104_53 104_54 104_55 104_56 104_57 105_01 105_02 105_03 16_15 16_31 16_33 16_34
16_35 16_36 16_45 16_46 16_47 16_55 16_56 16_57 16_58 35_01 35_03 35_06 35_17 35_18 35_20 35_22
35_24 35_26 35_28 35_30 37_01 38_01 81_02 81_03 81_04 82_08 82_11 82_12 82_13 82_14 91_02 91_10
91_17 91_22 91_27 91_29 91_31 91_34 91_36 91_57
""".split()
out=os.path.join(sys.argv[1],'mocap');os.makedirs(out,exist_ok=True)
for n in TAKES:
    to=os.path.join(out,n+'.bvh')
    if not os.path.exists(to):urllib.request.urlretrieve(f"{BASE}{n.split('_')[0]:0>3}/{n}.bvh",to)
print(len(TAKES),'recordings in',out)
