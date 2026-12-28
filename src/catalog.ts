export type Product = {
  id: string
  name: string
  price: number
  ml: number
  tint: string
  description: string
  method: string
  color: string
}
export const products: Product[] = [
  {id:'nastar',name:'Nastar',price:75000,ml:750,tint:'#ffe7b7',color:'#ed9b28',
   description:'Nastar keemasan dengan kulit lembut dan selai nanas yang manis sedikit asam. Favorit di meja Lebaran.',
   method:'Adonan dipipihkan, diisi selai nanas, lalu dibulatkan satu per satu. Permukaannya dioles sebelum dipanggang hingga keemasan.'},
  {id:'salju',name:'Putri Salju',price:65000,ml:750,tint:'#edeceb',color:'#eee2d3',
   description:'Bulan sabit mungil berbalut gula halus. Sekali gigit, remahnya lembut dan manis di lidah.',
   method:'Adonan dicetak seperti bulan sabit dan dipanggang. Setelah matang, kue dibalut gula halus.'},
  {id:'palm',name:'Palm Cheese',price:60000,ml:750,tint:'#ffd1ab',color:'#c66d2a',
   description:'Gurih keju berpadu dengan manisnya gula palem. Lapisan luarnya berbutir halus dan renyah.',
   method:'Adonan keju dibulatkan lalu digulingkan dalam gula palem. Saat dipanggang, bagian luarnya berubah kecokelatan.'},
  {id:'mente',name:'Cokelat Mente',price:65000,ml:750,tint:'#eab89a',color:'#69381e',
   description:'Kue cokelat dengan sepotong kacang mente di atasnya. Ada rasa gurih di setiap gigitan.',
   method:'Adonan cokelat dibentuk pipih, diberi potongan mente di tengah, lalu dipanggang bersama.'},
  {id:'kacang',name:'Kue Kacang',price:50000,ml:750,tint:'#f6ce8e',color:'#db892f',
   description:'Wangi kacang panggang, bagian atas mengilap, dan remah yang lumer. Pas untuk teman teh sore.',
   method:'Kacang halus dicampur dalam adonan, kemudian dicetak, diberi olesan dan kacang di atasnya sebelum dipanggang.'},
  {id:'lidah',name:'Lidah Kucing',price:45000,ml:750,tint:'#fff2c4',color:'#ebb05d',
   description:'Tipis, ringan, dan renyah sampai ke pinggirnya. Kue klasik yang enak dicelup sebentar ke teh hangat.',
   method:'Adonan disemprotkan memanjang di loyang. Panas oven meratakan adonan hingga tipis dengan pinggiran keemasan.'},
  {id:'choconut',name:'Nutella Choconut',price:65000,ml:750,tint:'#e2b399',color:'#542709',
   description:'Cokelat dan Nutella bertemu potongan kacang renyah dalam satu bulatan kecil.',
   method:'Kue dibentuk bulat dan dipanggang. Lapisan cokelat dan taburan kacang memberi permukaan yang bertekstur.'},
  {id:'thumbprint',name:'Thumbprint Nutella',price:65000,ml:750,tint:'#f6d4aa',color:'#e1a350',
   description:'Kue berpinggir renyah dengan Nutella di tengah. Cokelatnya lembut di antara remah keemasan.',
   method:'Adonan dibulatkan, bagian tengahnya ditekan hingga cekung. Cekungan ini menjadi tempat Nutella pada kue panggang.'}
]
export const rupiah = (value:number) => 'Rp'+value.toLocaleString('id-ID')
export const size = (p:Product) => p.ml+' ml'
export const phone = '6285895706690'
export const image = (id:string) => '/img/'+id+'.webp'
