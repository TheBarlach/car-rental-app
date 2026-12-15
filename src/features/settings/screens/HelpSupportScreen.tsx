import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../navigation/RootNavigator';
import { bookingServiceFee } from '../../bookings/pricing';
import { InfoRow, Paragraph, SettingsPage } from '../components/SettingsPage';

type Props = NativeStackScreenProps<RootStackParamList, 'HelpSupport'>;

export default function HelpSupportScreen({ navigation }: Props) {
  return (
    <SettingsPage title="Help & Support" onBack={() => navigation.goBack()}>
      <Paragraph>
        Find a car on the map or with search, choose your dates and insurance,
        and pay to confirm the booking. Your bookings are listed under Bookings.
      </Paragraph>
      <InfoRow
        label="How is the price calculated?"
        value={`Daily price × number of days, plus insurance and a ${bookingServiceFee} kr service fee.`}
      />
      <InfoRow
        label="Where do I pick up the car?"
        value="The pick-up address is shown on the car details page."
      />
      <Paragraph>
        This is a school project, so there is no real support team behind the app.
      </Paragraph>
    </SettingsPage>
  );
}
