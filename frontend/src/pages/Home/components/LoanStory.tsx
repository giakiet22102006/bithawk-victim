import { useState } from 'react';
import { calcLoanCost, type LoanOffer } from '@/utils/finance';
import Hero from './Hero';
import HiddenCost from './HiddenCost';

const INITIAL_OFFER: LoanOffer = { principal: 20_000_000, months: 12, flatMonthlyRate: 1.5, upfrontFeeRate: 3 };

/** One loan shared by the hero and the explanation below it, so both follow the sliders. */
export default function LoanStory() {
  const [offer, setOffer] = useState(INITIAL_OFFER);
  const cost = calcLoanCost(offer);
  return (
    <>
      <Hero offer={offer} cost={cost} onOfferChange={setOffer} />
      <HiddenCost offer={offer} cost={cost} />
    </>
  );
}
