import { lazy, Suspense, useEffect, useState } from 'react';
import { useUser } from '@/hooks/useAuth';
import { useInView } from '@/hooks/useInView';
import CallToAction from './components/CallToAction';
import DebtKinds from './components/DebtKinds';
import Faq from './components/Faq';
import Hero from './components/Hero';
import HowItWorks from './components/HowItWorks';
import Principles from './components/Principles';
import RepaymentPlan from './components/RepaymentPlan';
import Solutions from './components/Solutions';
import TrueCost from './components/TrueCost';
import WaitingCostDialog from './components/WaitingCostDialog';

/* The assistant loads on its own, after the page. */
const ChatWidget = lazy(() => import('@/components/chat/ChatWidget'));

const DIALOG_DELAY_MS = 1800;

/** Once per page load, even when the visitor leaves the home page and comes back. */
let wasDialogShown = false;

export default function Home() {
  const { ref: middleRef, inView: reachedMiddle } = useInView<HTMLDivElement>(0.45);
  const isGuest = !useUser();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    if (!reachedMiddle || !isGuest || wasDialogShown) return;
    const timer = setTimeout(() => {
      wasDialogShown = true;
      setIsDialogOpen(true);
    }, DIALOG_DELAY_MS);
    return () => clearTimeout(timer);
  }, [reachedMiddle, isGuest]);

  return (
    <>
      <Hero />
      <DebtKinds />
      <TrueCost />
      <Solutions />
      <div ref={middleRef}>
        <RepaymentPlan />
      </div>
      <HowItWorks />
      <Principles />
      <Faq />
      <CallToAction />
      {isDialogOpen && <WaitingCostDialog onClose={() => setIsDialogOpen(false)} />}
      <Suspense>
        <ChatWidget />
      </Suspense>
    </>
  );
}
