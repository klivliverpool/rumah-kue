import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'

const b=await chromium.launch()
try{
  const page=await b.newPage({viewport:{width:1200,height:630}})
  const data=async path=>'data:image/webp;base64,'+(await readFile('public/img/'+path+'.webp')).toString('base64')
  await page.setContent(`<!doctype html><html lang="id"><meta charset="utf-8"><style>
  body{margin:0;background:#4b1b0d;color:#fff0cc;display:grid;grid-template-columns:54% 46%;height:630px}
  section{padding:58px 0 40px 68px;background:radial-gradient(ellipse at 12% 77%,#803b15,transparent)}
  section img{width:164px;clip-path:polygon(0 0,100% 0,100% 100%,78% 100%,78% 94%,65% 90%,50% 89%,35% 90%,22% 94%,22% 100%,0 100%)}article img{width:100%;height:630px;object-fit:cover}
  h1{font:normal 99px/.9 Georgia,serif;letter-spacing:-6px;margin:35px 0 45px}
  p{font:25px/1.45 Arial,sans-serif;margin:0}
  </style><body><section><img src="${await data('logo')}" alt=""><h1>Rumah Kue</h1>
  <p>Kue rumahan tanpa pengawet<br>Sumbermanjing Kulon · Sejak 2022</p></section><article><img src="${await data('asli-nastar')}" alt=""></article></body></html>`)
  await page.screenshot({path:'public/img/berbagi.jpg',quality:90})
}finally{await b.close()}
