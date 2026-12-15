import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../navigation/RootNavigator';
import { useAuth } from '../../auth/AuthProvider';
import { InfoRow, Paragraph, SettingsPage } from '../components/SettingsPage';

type Props = NativeStackScreenProps<RootStackParamList, 'PersonalInformation'>;

export default function PersonalInformationScreen({ navigation }: Props) {
  const { user } = useAuth();

  return (
    <SettingsPage title="Personal Information" onBack={() => navigation.goBack()}>
      <InfoRow label="Name" value={user?.name ?? 'Not signed in'} />
      <InfoRow label="Email" value={user?.email ?? 'Not signed in'} />
      <Paragraph>
        Your details come from the account you signed up or signed in with.
      </Paragraph>
    </SettingsPage>
  );
}
