import { Text, TextInput, View } from 'react-native';

import { styles } from './PriceRangeField.styles';

export interface PriceRangeFieldProps {
  minPrice: string;
  maxPrice: string;
  onMinPriceTextChange: (value: string) => void;
  onMaxPriceTextChange: (value: string) => void;
  onMinPriceCommit: () => void;
  onMaxPriceCommit: () => void;
}

export function PriceRangeField({
  minPrice,
  maxPrice,
  onMinPriceTextChange,
  onMaxPriceTextChange,
  onMinPriceCommit,
  onMaxPriceCommit,
}: PriceRangeFieldProps) {
  return (
    <View style={styles.container}>
      <View style={styles.inputs}>
        <View style={styles.inputColumn}>
          <Text style={styles.inputLabel}>Min per day</Text>
          <TextInput
            accessibilityLabel="Min price"
            style={styles.input}
            value={minPrice}
            onChangeText={onMinPriceTextChange}
            onBlur={onMinPriceCommit}
            keyboardType="number-pad"
          />
        </View>
        <View style={styles.inputColumn}>
          <Text style={styles.inputLabel}>Max per day</Text>
          <TextInput
            accessibilityLabel="Max price"
            style={styles.input}
            value={maxPrice}
            onChangeText={onMaxPriceTextChange}
            onBlur={onMaxPriceCommit}
            keyboardType="number-pad"
          />
        </View>
      </View>
    </View>
  );
}
