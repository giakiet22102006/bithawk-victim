import { useEffect, useState } from 'react';
import { investmentRequest } from '@/api-requests/investment.requests';
import PageHeader from '@/components/app/PageHeader';
import Tag from '@/components/ui/Tag';
import { useDebts } from '@/hooks/useDebts';
import { useToday } from '@/hooks/useToday';
import type { Horizon, RiskProfile } from '@/types/investment';
import { getPriorityDebt } from '@/utils/debts';
import { getAllocation, getPortfolioRates } from '@/utils/investment';
import AllocationCard from './components/AllocationCard';
import DebtVsInvest from './components/DebtVsInvest';
import Holdings from './components/Holdings';
import MarketMood from './components/MarketMood';
import Projection from './components/Projection';

export default function Investments() {
  const debts = useDebts();
  const today = useToday();
  const [market, setMarket] = useState<Awaited<ReturnType<typeof investmentRequest>>>();
  const [monthly, setMonthly] = useState(1_000_000);
  const [profile, setProfile] = useState<RiskProfile>('medium');
  const [horizon, setHorizon] = useState<Horizon>('medium');

  useEffect(() => {
    let isCancelled = false;
    void investmentRequest(today).then((found) => !isCancelled && setMarket(found));
    return () => {
      isCancelled = true;
    };
  }, [today]);

  if (!debts || !market) return null;
  const allocation = getAllocation(profile, horizon, market.sentiment);
  const rates = getPortfolioRates(allocation);

  return (
    <>
      <div className="animate-enter-rise [animation-delay:40ms]">
        <PageHeader
          title="Đầu tư"
          subtitle={
            <>
              Biết nên trả nợ hay đầu tư, rồi mới chia tiền <Tag>Dữ liệu minh hoạ</Tag>
            </>
          }
        />
      </div>
      <DebtVsInvest debt={getPriorityDebt(debts)} rates={rates} monthly={monthly} onMonthlyChange={setMonthly} />
      <div className="mt-4.5 grid grid-cols-[minmax(0,1fr)] gap-4.5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Holdings holdings={market.holdings} />
        <MarketMood score={market.sentiment} />
      </div>
      <AllocationCard
        allocation={allocation}
        profile={profile}
        onProfileChange={setProfile}
        horizon={horizon}
        onHorizonChange={setHorizon}
        monthly={monthly}
      />
      <Projection monthly={monthly} rates={rates} />
    </>
  );
}
