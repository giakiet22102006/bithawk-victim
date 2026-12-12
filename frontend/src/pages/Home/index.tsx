import CallToAction from './components/CallToAction';
import Faq from './components/Faq';
import Hero from './components/Hero';
import HowItWorks from './components/HowItWorks';
import KeyFigures from './components/KeyFigures';
import Principles from './components/Principles';
import RepaymentPlan from './components/RepaymentPlan';
import Solutions from './components/Solutions';

export default function Home() {
  return (
    <>
      <Hero />
      <KeyFigures />
      <Solutions />
      <RepaymentPlan />
      <HowItWorks />
      <Principles />
      <Faq />
      <CallToAction />
    </>
  );
}
