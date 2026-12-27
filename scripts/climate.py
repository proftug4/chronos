import csv,json,statistics
def rows(path):
 return list(csv.reader(open(path)))[1:]
temp={int(r[0]):float(r[13]) for r in rows('temp')[1:] if int(r[0])<=2024}
co2={}
for y,_,v,*rest in rows('mlo'):
 if float(v)>0:co2.setdefault(int(y[:4]),[]).append(float(v))
sea={int(y):round(float(v)+19.5,1) for y,v,_ in rows('alt')}
json.dump([[y,t,round(statistics.mean(co2[y]),2) if len(co2.get(y,[]))==12 else None,sea.get(y)] for y,t in temp.items()],open('climate.json','w'))
paleo=[]
for r in rows('phanda'):
 a,b,m=map(float,r[3:6])
 stats=[round(float(r[i]),1) for i in (6,8,10,11,13,15)]
 paleo.append([a,b,m,*stats])
json.dump(paleo[::-1],open('phanda.json','w'),allow_nan=False)
