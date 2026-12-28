import {readFileSync,writeFileSync} from 'node:fs'
const styles=['style','gallery','project-motion','experience','enhance']
writeFileSync('assets/home.css',styles.map(name=>readFileSync('assets/'+name+'.css','utf8').trim()).join('\n')+'\n')
