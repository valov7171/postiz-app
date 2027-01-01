export const dynamic = 'force-dynamic';
import { Metadata } from 'next';
import { BudgetComponent } from '@gitroom/frontend/components/advertiser/budget.component';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';

export const metadata: Metadata = {
  title: `${isGeneralServerSide() ? 'SailTok' : 'Gitroom'} Budget`,
  description: '',
};

export default async function Page() {
  return (
    <div className="bg-newBgColorInner flex-1 min-w-0 flex-col flex p-[20px] gap-[12px]">
      <BudgetComponent />
    </div>
  );
}
