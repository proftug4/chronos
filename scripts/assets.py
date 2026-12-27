import glob,json
json.dump(['./','index.html','mark.svg','style.css','climate.json','phanda.json']+sorted(glob.glob('maps/*'))+sorted(set(glob.glob('*.js'))-{'sw.js'}),open('assets.json','w'))
