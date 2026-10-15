import { Home } from '@/components/home';
import { Comments } from '@/components/giscus';

export default function HomePage() {
  return <><Home /><div className="home-section"><Comments /></div></>;
}
