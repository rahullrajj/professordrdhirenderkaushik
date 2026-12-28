# Saari online photos ko assets/photos/ mein save karta hai aur links badal deta hai.
import re,os,glob,urllib.request
os.chdir(os.path.dirname(os.path.abspath(__file__)))
files=glob.glob('*.html')+glob.glob('assets/*.js')+glob.glob('assets/*.css')
rx=re.compile(r'https://images\.pexels\.com/photos/(\d+)/[^"\'\) ]+')
os.makedirs('assets/photos',exist_ok=True)
done=set();failed=set()
for f in files:
    for m in rx.finditer(open(f,encoding='utf-8').read()):
        i=m[1];p=f'assets/photos/{i}.jpg'
        if i in done or i in failed: continue
        try:
            if not os.path.exists(p):
                url=f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=1400'
                data=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read()
                open(p,'wb').write(data)
            done.add(i);print('OK',p)
        except Exception as e: failed.add(i);print('FAILED',i,e)
for f in files:
    t=open(f,encoding='utf-8').read()
    pre='photos/' if f.endswith('.css') else 'assets/photos/'
    n=rx.sub(lambda m:pre+m[1]+'.jpg' if m[1] in done else m[0],t)
    if n!=t: open(f,'w',encoding='utf-8').write(n)
print(len(done),'saved,',len(failed),'failed')
input('Enter dabayein...')
