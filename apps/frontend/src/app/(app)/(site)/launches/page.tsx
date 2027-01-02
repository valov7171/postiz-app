export const dynamic = 'force-dynamic';
import { LaunchesViewSwitch } from '@gitroom/frontend/components/blogger/launches.view.switch';
import { Metadata } from 'next';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';
export const metadata: Metadata = {
  title: `${isGeneralServerSide() ? 'SailTok Calendar' : 'Gitroom Launches'}`,
  description: '',
};
export default async function Index() {
  return <LaunchesViewSwitch />;
}
