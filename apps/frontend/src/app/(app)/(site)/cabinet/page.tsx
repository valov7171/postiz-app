export const dynamic = 'force-dynamic';
import { Metadata } from 'next';
import { CabinetSelect } from '@gitroom/frontend/components/layout/cabinet.select';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';

export const metadata: Metadata = {
  title: `${isGeneralServerSide() ? 'SailTok' : 'Gitroom'} Choose workspace`,
  description: '',
};

export default async function Page() {
  return (
    <div className="bg-newBgColorInner flex-1 min-w-0 flex-col flex">
      <CabinetSelect />
    </div>
  );
}
