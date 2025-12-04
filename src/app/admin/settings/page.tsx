import { getCompanySettings } from '@/lib/data';
import { SettingsForm } from '@/components/SettingsForm';

export default async function SettingsPage() {
  const settings = await getCompanySettings();

  return (
    <div className="p-8">
      <SettingsForm settings={settings} />
    </div>
  );
}
