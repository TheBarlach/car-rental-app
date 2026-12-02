import { Text, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';

import type { PickerItem } from '../types';
import { styles } from './FilterPicker.styles';

export interface FilterPickerProps {
  label: string;
  items: PickerItem[];
  value: PickerItem | null;
  onValueChange: (value: PickerItem | null) => void;
}

export function FilterPicker({
  label,
  items,
  value,
  onValueChange,
}: FilterPickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Dropdown
        style={styles.box}
        containerStyle={styles.dropdownList}
        selectedTextStyle={styles.selectedText}
        placeholderStyle={styles.placeholder}
        itemTextStyle={styles.itemText}
        accessibilityLabel={label}
        data={items}
        labelField="label"
        valueField="id"
        placeholder="Select"
        value={value?.id ?? null}
        onChange={(item: PickerItem) =>
          onValueChange(items.find((entry) => entry.id === item.id) ?? null)
        }
      />
    </View>
  );
}
