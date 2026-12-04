import Aurora from './components/fx/Aurora'
import WaterBackground from './components/fx/WaterBackground'
import { useButtonRipples } from './components/fx/useButtonRipples'
import Home from './components/home/Home'
import Header from './components/layout/Header'
import MobileNav from './components/layout/MobileNav'
import PlaceDetail from './components/places/PlaceDetail'
import Places from './components/places/Places'
import { OwnerProvider } from './lib/owner'
import { useRoute } from './lib/router'
import { useCollection } from './lib/useCollection'

function Hub() {
  const route = useRoute()
  const posts = useCollection('posts')
  const places = useCollection('places')
  const links = useCollection('links')
  useButtonRipples()

  return (
    <>
      <WaterBackground />
      <Aurora />
      <div className="relative z-10 px-5 pb-32 pt-6 sm:px-6 md:pb-20 md:pt-7">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-10 md:gap-12">
          <Header route={route} />
          <main key={route.name + (route.id || '')} className="animate-rise">
            {route.name === 'journal' && <Home posts={posts} places={places} links={links} />}
            {route.name === 'places' && <Places places={places} />}
            {route.name === 'place' && <PlaceDetail id={route.id} places={places} />}
          </main>
          <footer className="lbl flex justify-between border-t border-line pt-6 !text-[10px]">
            <span>Mirzo · Warsaw</span>
            <span>Made with care</span>
          </footer>
        </div>
      </div>
      <MobileNav route={route} />
    </>
  )
}

export default function App() {
  return (
    <OwnerProvider>
      <Hub />
    </OwnerProvider>
  )
}
