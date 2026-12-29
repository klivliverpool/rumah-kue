import menu from './products.json' with {type:'json'}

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
export const products: Product[] = menu
export const rupiah = (value:number) => 'Rp'+value.toLocaleString('id-ID')
// Preserve the jar proportions while scaling the illustrated volume.
export const jarScale = (p:Product) => Math.cbrt(p.ml/750)
export const size = (p:Product) => p.ml+' ml'
export const phone = '6285895706690'
export const image = (id:string) => '/img/'+id+'.webp'
