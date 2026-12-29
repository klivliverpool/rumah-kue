import {defineConfig} from 'vite'

// Set SITE_ORIGIN at publish time. Local previews share portable root-relative paths.
export default defineConfig({
  // Expose the availability flag only. Credentials stay in the server function.
  define:{__RK_RECAP__:JSON.stringify(Boolean(process.env.RK_SHEETS))},
  server:{fs:{deny:['.env','.env.*','*.{crt,pem,key}','**/.git/**','**/private/**','**/*.xlsx']}},
  plugins:[{
    name:'social-preview-origin',
    transformIndexHtml(html){
      const host=process.env.VERCEL_PROJECT_PRODUCTION_URL
      const value=process.env.SITE_ORIGIN || (host ? 'https://'+host : '')
      if(!value)return html
      const url=new URL(value)
      if(!['http:','https:'].includes(url.protocol))throw Error('SITE_ORIGIN harus berisi URL situs.')
      return html.replaceAll('content="/img/berbagi.jpg"', 'content="'+url.origin+'/img/berbagi.jpg"')
        .replace('</head>','<link rel="canonical" href="'+url.origin+'/"><meta property="og:url" content="'+url.origin+'/"></head>')
    }
  }]
})
