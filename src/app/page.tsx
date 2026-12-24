import { Hero } from '@/components/sections/Hero'
import { Work } from '@/components/sections/Work'
import { Research } from '@/components/sections/Research'
import { Skills } from '@/components/sections/Skills'
import { Journey } from '@/components/sections/Journey'
import { Contact } from '@/components/sections/Contact'

export default function Home() {
  return (
    <>
      <Hero />
      <Work />
      <Research />
      <Skills />
      <Journey />
      <Contact />
    </>
  )
}
