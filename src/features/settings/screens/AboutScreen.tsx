import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Constants from 'expo-constants';

import type { RootStackParamList } from '../../../navigation/RootNavigator';
import { InfoRow, Paragraph, SettingsPage } from '../components/SettingsPage';

type Props = NativeStackScreenProps<RootStackParamList, 'About'>;

export default function AboutScreen({ navigation }: Props) {
  return (
    <SettingsPage title="About Drive On The Go" onBack={() => navigation.goBack()}>
      <Paragraph>
        Drive On The Go is a car rental app made as a school project in our
        Mobile Application Development course.
      </Paragraph>
      <InfoRow label="Version" value={Constants.expoConfig?.version ?? '1.0.0'} />
      <Paragraph>
        Payments are simulated and no money is charged. Bookings are stored on
        this device only.
      </Paragraph>
    </SettingsPage>
  );
}
