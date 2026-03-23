import AppShell from '../layouts/AppShell';
import HeroSection from '../components/HeroSection';
import Navbar from '../components/Navbar';

function LandingPage() {
  return (
    <AppShell>
      <Navbar variant="landing" />
      <HeroSection />
    </AppShell>
  );
}

export default LandingPage;