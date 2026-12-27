import csv,json,statistics
def rows(path):
 return list(csv.reader(open(path)))[1:]
temp={int(r[0]):float(r[13]) for r in rows('temp')[1:] if int(r[0])<=2024}
co2={}
for y,_,v,*rest in rows('mlo'):
 if float(v)>0:co2.setdefault(int(y[:4]),[]).append(float(v))
sea={int(y):round(float(v)+19.5,1) for y,v,_ in rows('alt')}
json.dump([[y,t,round(statistics.mean(co2[y]),2) if len(co2.get(y,[]))==12 else None,sea.get(y)] for y,t in temp.items()],open('climate.json','w'))
