export const dynamic = 'force-dynamic';
import { Metadata } from 'next';
import { ReportsComponent } from '@gitroom/frontend/components/advertiser/reports.component';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';

export const metadata: Metadata = {
  title: `${isGeneralServerSide() ? 'SailTok' : 'Gitroom'} Reports`,
  description: '',
};

export default async function Page() {
  return (
    <div className="bg-newBgColorInner flex-1 min-w-0 flex-col flex p-[20px] gap-[12px]">
      <ReportsComponent />
    </div>
  );
}
