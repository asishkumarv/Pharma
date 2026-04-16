import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  FlatList,
} from 'react-native';
import { useState, useEffect } from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { TouchableOpacity } from 'react-native';

export default function Stock() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const dynamicStyles = styles(isDark);

  const [apiKey, setApiKey] = useState('');
  const [itemCodes, setItemCodes] = useState('');
  const [inputDateTime, setInputDateTime] = useState('');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
const [showTimePicker, setShowTimePicker] = useState(false);
const [selectedDate, setSelectedDate] = useState(new Date());
const [config, setConfig] = useState({
  c2Code: '',
  storeId: '',
  prodCode: '',
  apiKey: '',
});
  // ✅ Load API Key from storage
 useEffect(() => {
  const loadConfig = async () => {
    const c2Code = await AsyncStorage.getItem('c2Code');
    const storeId = await AsyncStorage.getItem('storeId');
    const prodCode = await AsyncStorage.getItem('prodCode');
    const apiKey = await AsyncStorage.getItem('apiKey');

    const loaded = {
      c2Code: c2Code || '',
      storeId: storeId || '',
      prodCode: prodCode || '',
      apiKey: apiKey || '',
    };

    console.log("📦 Loaded Config:", loaded); // debug

    setConfig(loaded);
  };

  loadConfig();
}, []);
  const handleFetch = async () => {
    try {
      setLoading(true);

const payload = {
  ...config, // 🔥 THIS LINE IMPORTANT
  inputDateTime: inputDateTime
    ? inputDateTime.replace("T", " ") + ":00"
    : "",
  itemCodes: itemCodes
    ? itemCodes.split(',').map((i) => i.trim())
    : [],
};
      console.log("📤 Payload:", payload);

      const response = await axios.post(
        "http://192.168.0.8:5000/api/items",
        payload
      );

      setData(response.data.data || []);

    } catch (error) {
      console.log("❌ Error:", error);
    } finally {
      setLoading(false);
    }
  };
const onDateChange = (event: any, date: any) => {
  setShowDatePicker(false);
  if (date) {
    setSelectedDate(date);
    setShowTimePicker(true); // 🔥 auto open time picker
  }
};

const onTimeChange = (event: any, time: any) => {
  setShowTimePicker(false);
  if (time) {
    const updated = new Date(selectedDate);
    updated.setHours(time.getHours());
    updated.setMinutes(time.getMinutes());
    setSelectedDate(updated);

    // 🔥 Format for API
    const formatted = updated
      .toISOString()
      .slice(0, 16)
      .replace("T", " ");

    setInputDateTime(formatted);
  }

};
const handleClearDateTime = () => {
  setInputDateTime('');
  setSelectedDate(new Date());
};
  // 🎨 Render each item
  const renderItem = ({ item }: any) => (
    <View style={dynamicStyles.card}>
      <Text style={dynamicStyles.title}>{item.itemName}</Text>

      <View style={dynamicStyles.row}>
        <Text style={dynamicStyles.label}>Code:</Text>
        <Text style={dynamicStyles.value}>{item.c_item_code}</Text>
      </View>

      <View style={dynamicStyles.row}>
        <Text style={dynamicStyles.label}>Batch:</Text>
        <Text style={dynamicStyles.value}>{item.batchNo}</Text>
      </View>

      <View style={dynamicStyles.row}>
        <Text style={dynamicStyles.label}>Stock:</Text>
        <Text style={dynamicStyles.stock}>{item.stockBalQty}</Text>
      </View>

      <View style={dynamicStyles.row}>
        <Text style={dynamicStyles.label}>Expiry:</Text>
        <Text style={dynamicStyles.value}>{item.expiryDate}</Text>
      </View>

      <View style={dynamicStyles.row}>
        <Text style={dynamicStyles.label}>MRP:</Text>
        <Text style={dynamicStyles.value}>₹{item.mrp}</Text>
      </View>

      <View style={dynamicStyles.row}>
        <Text style={dynamicStyles.label}>Sale Rate:</Text>
        <Text style={dynamicStyles.value}>₹{item.saleRate}</Text>
      </View>
    </View>
  );

  return (
    <View style={dynamicStyles.container}>
      <Text style={dynamicStyles.header}>Stock Info 📦</Text>
      <TextInput
        placeholder="Item Codes (comma separated)"
        style={dynamicStyles.input}
        placeholderTextColor={isDark ? '#aaa' : '#555'}
        onChangeText={setItemCodes}
      />
<View style={dynamicStyles.dateContainer}>
  <TouchableOpacity
    style={dynamicStyles.dateBox}
    onPress={() => setShowDatePicker(true)}
  >
    <Text style={{ color: isDark ? '#fff' : '#000' }}>
      {inputDateTime || "Select Date & Time"}
    </Text>
  </TouchableOpacity>

  {inputDateTime ? (
    <TouchableOpacity
      style={dynamicStyles.clearBtn}
      onPress={handleClearDateTime}
    >
      <Text style={dynamicStyles.clearText}>✕</Text>
    </TouchableOpacity>
  ) : null}
</View>
{showDatePicker && (
  <DateTimePicker
    value={selectedDate}
    mode="date"
    display="default"
    onChange={onDateChange}
  />
)}

{showTimePicker && (
  <DateTimePicker
    value={selectedDate}
    mode="time"
    display="default"
    onChange={onTimeChange}
  />
)}
      <Button
        title={loading ? "Fetching..." : "Fetch Stock"}
        onPress={handleFetch}
      />

      <FlatList
        data={data}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ marginTop: 20 }}
      />
    </View>
  );
}

const styles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      padding: 15,
      backgroundColor: isDark ? '#121212' : '#f5f7fb',
    },
    header: {
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: 15,
      color: isDark ? '#fff' : '#000',
      textAlign: 'center',
    },
    input: {
      borderWidth: 1,
      padding: 10,
      marginBottom: 10,
      borderRadius: 8,
      backgroundColor: isDark ? '#1e1e1e' : '#fff',
      borderColor: isDark ? '#444' : '#ccc',
      color: isDark ? '#fff' : '#000',
    },
    card: {
      backgroundColor: isDark ? '#1e1e1e' : '#fff',
      padding: 15,
      borderRadius: 10,
      marginBottom: 10,
      elevation: 3,
    },
    title: {
      fontWeight: 'bold',
      fontSize: 16,
      marginBottom: 5,
      color: isDark ? '#fff' : '#000',
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginVertical: 2,
    },
    label: {
      color: isDark ? '#aaa' : '#555',
    },
    value: {
      color: isDark ? '#fff' : '#000',
    },
    stock: {
      color: '#22c55e',
      fontWeight: 'bold',
    },
    dateContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 10,
},

dateBox: {
  flex: 1,
  borderWidth: 1,
  padding: 12,
  borderRadius: 8,
  backgroundColor: isDark ? '#1e1e1e' : '#fff',
  borderColor: isDark ? '#444' : '#ccc',
},

clearBtn: {
  marginLeft: 10,
  padding: 10,
  backgroundColor: '#ef4444',
  borderRadius: 8,
},

clearText: {
  color: '#fff',
  fontWeight: 'bold',
},
  });