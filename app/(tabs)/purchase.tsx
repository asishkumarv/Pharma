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

export default function Purchase() {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
const scheme = useColorScheme();
const isDark = scheme === 'dark';
const dynamicStyles = styles(isDark);
const [showFromPicker, setShowFromPicker] = useState(false);
const [showToPicker, setShowToPicker] = useState(false);
  const [config, setConfig] = useState({
    c2Code: '',
    storeId: '',
    prodCode: '',
    apiKey: '',
  });

  // ✅ Load cached values
  useEffect(() => {
    const loadData = async () => {
      const c2Code = await AsyncStorage.getItem('c2Code');
      const storeId = await AsyncStorage.getItem('storeId');
      const prodCode = await AsyncStorage.getItem('prodCode');
      const apiKey = await AsyncStorage.getItem('apiKey');

      setConfig({
        c2Code: c2Code || '',
        storeId: storeId || '',
        prodCode: prodCode || '',
        apiKey: apiKey || '',
      });
    };

    loadData();
  }, []);
const onFromChange = (event: any, selectedDate: any) => {
  setShowFromPicker(false);
  if (selectedDate) {
    const date = selectedDate.toISOString().split('T')[0];
    setFromDate(date);
  }
};

const onToChange = (event: any, selectedDate: any) => {
  setShowToPicker(false);
  if (selectedDate) {
    const date = selectedDate.toISOString().split('T')[0];
    setToDate(date);
  }
};
  // ✅ Fetch Data
  const handleFetch = async () => {
  try {
    setLoading(true);

    const payload = {
      ...config,
      fromDate,
      toDate,
    };
console.log("📤 FINAL PAYLOAD:", payload);
    const response = await axios.post(
      "http://192.168.0.8:5000/api/purchase-order",
      payload,
      {
        responseType: "text", // 🔥 IMPORTANT
      }
    );

    const rawData = response.data;

    console.log("RAW:", rawData);

    // 🔥 Convert {}{}{} → [{} , {} , {}]
    const fixedData = JSON.parse(
      "[" + rawData.replace(/}{/g, "},{") + "]"
    );

    console.log("TYPE:", typeof rawData);
    console.log("RAW DATA:", rawData); // should be string
    setData(fixedData);

  } catch (error) {
    console.log("❌ Error:", error);
  } finally {
    setLoading(false);
  }
};
  // 🎨 Render Each Order
 const renderItem = ({ item }: any) => (
  <View style={dynamicStyles.card}>
    
    <Text style={dynamicStyles.header}>
      {item.custcode} | {item.custname} (#{item.srno})
    </Text>

    {/* ✅ Highlight Total */}
    <Text style={dynamicStyles.total}>₹ {item.total}</Text>

<View style={dynamicStyles.tableHeader}>
  <Text style={dynamicStyles.code}>Code</Text>
  <Text style={dynamicStyles.item}>Item</Text>
  <Text style={dynamicStyles.qty}>Qty</Text>
  <Text style={dynamicStyles.rate}>Rate</Text>
</View>

    {item.details.map((d: any, index: number) => (
<View key={index} style={dynamicStyles.row}>
  <Text style={dynamicStyles.code}>{d.itemCode}</Text>

 <Text
  style={dynamicStyles.item}
  numberOfLines={1}
  ellipsizeMode="tail"
>
  {d.itemName}
</Text>

  <Text style={dynamicStyles.qty}>{d.Qty}</Text>

  <Text style={dynamicStyles.rate}>{d.rate}</Text>
</View>
    ))}
  </View>
);

  return (
<View style={dynamicStyles.container}>
<Text style={dynamicStyles.title}>Purchase Orders 📦</Text>

     <TouchableOpacity
  style={dynamicStyles.input}
  onPress={() => setShowFromPicker(true)}
>
  <Text style={dynamicStyles.inputText}>
    {fromDate || "Select From Date"}
  </Text>
</TouchableOpacity>

<TouchableOpacity
  style={dynamicStyles.input}
  onPress={() => setShowToPicker(true)}
>
  <Text style={dynamicStyles.inputText}>
    {toDate || "Select To Date"}
  </Text>
</TouchableOpacity>
{showFromPicker && (
  <DateTimePicker
    value={new Date()}
    mode="date"
    display="default"
    onChange={onFromChange}
  />
)}

{showToPicker && (
  <DateTimePicker
    value={new Date()}
    mode="date"
    display="default"
    onChange={onToChange}
  />
)}
      <Button
        title={loading ? "Fetching..." : "Fetch Orders"}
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
    title: {
      fontSize: 20,
      marginBottom: 15,
      textAlign: 'center',
      fontWeight: 'bold',
      color: isDark ? '#fff' : '#000',
    },
    input: {
      borderWidth: 1,
      marginBottom: 10,
      padding: 12,
      borderRadius: 8,
      backgroundColor: isDark ? '#1e1e1e' : '#fff',
      borderColor: isDark ? '#444' : '#ccc',
    },
    inputText: {
      color: isDark ? '#fff' : '#000',
    },
    card: {
      backgroundColor: isDark ? '#1e1e1e' : '#fff',
      padding: 15,
      borderRadius: 10,
      marginBottom: 15,
      elevation: 3,
    },
    header: {
      fontWeight: 'bold',
      marginBottom: 5,
      fontSize: 16,
      color: isDark ? '#fff' : '#000',
    },
    tableHeader: {
      flexDirection: 'row',
      marginTop: 10,
      borderBottomWidth: 1,
      paddingBottom: 5,
      borderColor: isDark ? '#555' : '#ccc',
    },
    // row: {
    //   flexDirection: 'row',
    //   paddingVertical: 5,
    // },
    // cell: {
    //   flex: 1,
    //   fontSize: 12,
    //   color: isDark ? '#ddd' : '#000',
    // },
    total: {
  fontSize: 18,
  fontWeight: 'bold',
  color: '#22c55e', // green
  marginVertical: 8,
},

row: {
  flexDirection: 'row',
  alignItems: 'center',
  paddingVertical: 6,
  borderBottomWidth: 0.5,
  borderColor: isDark ? '#333' : '#eee',
  flexWrap: 'nowrap', // 🔥 IMPORTANT
},

// Fixed width columns
code: {
  width: 70, // थोड़ा reduce
  fontSize: 12,
  color: isDark ? '#ddd' : '#000',
},

item: {
  flex: 1.5, // 🔥 more space for item
  fontSize: 12,
  color: isDark ? '#ddd' : '#000',
  marginHorizontal: 6,
},

qty: {
  width: 55,
  textAlign: 'center',
  fontSize: 14,
  fontWeight: 'bold',
  color: '#f40505',
},

rate: {
  width: 65,
  textAlign: 'right',
  fontSize: 14,
  fontWeight: 'bold',
  color: isDark ? '#a2f409' : '#3809f4',
},
  });