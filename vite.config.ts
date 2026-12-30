import {defineConfig} from 'vite'
import {readFileSync} from 'node:fs'

function productionOrigin(){
  const host=process.env.VERCEL_PROJECT_PRODUCTION_URL
  const value=process.env.SITE_ORIGIN || (host ? 'https://'+host : '')
  if(!value)return ''
  const url=new URL(value)
  if(!['http:','https:'].includes(url.protocol))throw Error('SITE_ORIGIN harus berisi URL situs.')
  return url.origin
}

// Set SITE_ORIGIN at publish time. Local previews share portable root-relative paths.
export default defineConfig({
  server:{fs:{deny:['.env','.env.*','*.{crt,pem,key}','**/.git/**','**/private/**','**/*.xlsx']}},
  plugins:[{
    name:'social-preview-origin',
    generateBundle(){
      const origin=productionOrigin()
      if(!origin)return
      const robots=readFileSync('public/robots.txt','utf8').trimEnd()
      this.emitFile({type:'asset',fileName:'robots.txt',source:robots+'\nSitemap: '+origin+'/sitemap.xml\n'})
      this.emitFile({type:'asset',fileName:'sitemap.xml',source:
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+origin+'/</loc></url></urlset>\n'})
    },
    transformIndexHtml(html){
      const origin=productionOrigin()
      if(!origin)return html
      return html.replaceAll('content="/img/berbagi.jpg"', 'content="'+origin+'/img/berbagi.jpg"')
        .replace('</head>','<link rel="canonical" href="'+origin+'/"><meta property="og:url" content="'+origin+'/"></head>')
    }
  }]
})
