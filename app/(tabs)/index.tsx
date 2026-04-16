import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import { useState } from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TouchableOpacity } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useEffect } from 'react';

export default function GenerateToken() {
  const scheme = useColorScheme(); // 🔥 detect dark/light mode
  const isDark = scheme === 'dark';

  const [form, setForm] = useState({
    c2code: '',
    prodid: '',
    storeid: '',
    securityKey: '',
  });

  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (name: string, value: string) => {
    setForm({ ...form, [name]: value });
  };

 const handleSubmit = async () => {
  try {
    setLoading(true);

    const payload = {
      c2Code: form.c2code,
      storeId: form.storeid,
      prodCode: form.prodid,
      securityKey: form.securityKey,
    };

    const response = await axios.post(
      "http://192.168.0.8:5000/api/generate-token",
      payload
    );

    const key = response.data.apiKey;

    setApiKey(key);

    // ✅ Save in local storage
    await AsyncStorage.setItem('apiKey', key);
    await AsyncStorage.setItem('c2Code', form.c2code);
await AsyncStorage.setItem('storeId', form.storeid);
await AsyncStorage.setItem('prodCode', form.prodid);

  } catch (error: any) {
    setApiKey("Error generating token");
  } finally {
    setLoading(false);
  }
};

  const dynamicStyles = styles(isDark);
useEffect(() => {
  const loadApiKey = async () => {
    const storedKey = await AsyncStorage.getItem('apiKey');
    if (storedKey) {
      setApiKey(storedKey);
    }
  };

  loadApiKey();
}, []);
const handleCopy = async () => {
  await Clipboard.setStringAsync(apiKey);
  alert("Copied to clipboard!");
};
  return (
    <View style={dynamicStyles.container}>
      <Text style={dynamicStyles.title}>Generate Token 🔐</Text>

      <TextInput
        placeholder="C2 Code"
        placeholderTextColor={isDark ? '#aaa' : '#555'}
        style={dynamicStyles.input}
        onChangeText={(text) => handleChange('c2code', text)}
      />



      <TextInput
        placeholder="Store ID"
        placeholderTextColor={isDark ? '#aaa' : '#555'}
        style={dynamicStyles.input}
        onChangeText={(text) => handleChange('storeid', text)}
      />
      <TextInput
        placeholder="Product ID"
        placeholderTextColor={isDark ? '#aaa' : '#555'}
        style={dynamicStyles.input}
        onChangeText={(text) => handleChange('prodid', text)}
      />
      <TextInput
        placeholder="Security Key"
        placeholderTextColor={isDark ? '#aaa' : '#555'}
        style={dynamicStyles.input}
        onChangeText={(text) => handleChange('securityKey', text)}
      />

      <Button 
        title={loading ? "Generating..." : "Generate Token"} 
        onPress={handleSubmit} 
      />

{apiKey ? (
  <View style={dynamicStyles.resultBox}>
    <Text style={dynamicStyles.resultTitle}>Generated API Key:</Text>
    <Text style={dynamicStyles.resultText}>{apiKey}</Text>

    <TouchableOpacity style={dynamicStyles.copyBtn} onPress={handleCopy}>
      <Text style={dynamicStyles.copyText}>Copy</Text>
    </TouchableOpacity>
  </View>
) : null}
    </View>
  );
}

const styles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      padding: 20,
      justifyContent: 'center',
      backgroundColor: isDark ? '#121212' : '#ffffff',
    },
    title: {
      fontSize: 22,
      marginBottom: 20,
      textAlign: 'center',
      color: isDark ? '#ffffff' : '#000000',
    },
    input: {
      borderWidth: 1,
      marginBottom: 15,
      padding: 10,
      borderRadius: 8,
      borderColor: isDark ? '#444' : '#ccc',
      color: isDark ? '#fff' : '#000',
      backgroundColor: isDark ? '#1e1e1e' : '#fff',
    },
    resultBox: {
      marginTop: 20,
      padding: 15,
      borderRadius: 8,
      backgroundColor: isDark ? '#1e3a5f' : '#e6f7ff',
    },
    resultTitle: {
      fontWeight: 'bold',
      marginBottom: 5,
      color: isDark ? '#fff' : '#000',
    },
    resultText: {
      color: isDark ? '#4ade80' : 'green',
    },
    copyBtn: {
  marginTop: 10,
  padding: 10,
  backgroundColor: '#007bff',
  borderRadius: 6,
  alignItems: 'center',
},
copyText: {
  color: '#fff',
  fontWeight: 'bold',
},
  });