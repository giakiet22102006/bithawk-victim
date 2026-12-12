import CallToAction from './components/CallToAction';
import Faq from './components/Faq';
import HowItWorks from './components/HowItWorks';
import LoanStory from './components/LoanStory';
import Principles from './components/Principles';
import RepaymentPlan from './components/RepaymentPlan';
import Solutions from './components/Solutions';

export default function Home() {
  return (
    <>
      <LoanStory />
      <Solutions />
      <RepaymentPlan />
      <HowItWorks />
      <Principles />
      <Faq />
      <CallToAction />
    </>
  );
}
