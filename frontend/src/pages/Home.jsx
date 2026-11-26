import HeroSection from '../components/HeroSection';
import DestinationPanel from '../components/DestinationPanel';
import TrailMap from '../components/TrailMap';
import InteractiveMapSection from '../components/InteractiveMapSection';

export default function Home() {
  return (
    <main>
      <HeroSection />
      <DestinationPanel />
      <TrailMap />
      <InteractiveMapSection />
    </main>
  );
}
