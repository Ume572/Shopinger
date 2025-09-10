
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
} from 'react-native';

import Icon from 'react-native-vector-icons/Feather';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosInstance from '../../utils/AxiosInstance';
import { useNavigation } from '@react-navigation/native';
import { storeUserData } from '../../utils/tokenStorage';
import axios from 'axios';

const { width } = Dimensions.get('window');

const LoginVendorScreen = () => {
  const navigation = useNavigation();

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Send OTP API
  const handleSendOtp = async () => {
    if (!phone || phone.length !== 10) {
      setMessage({ type: 'error', text: 'Enter valid 10-digit number' });
      return;
    }
    setLoading(true);
    setMessage(null);

    try {
      const formData = new URLSearchParams();
      formData.append('mobile', phone);

      const res = await axiosInstance.post(
        '/public/vendor-login-mobile-otp',
        formData.toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );

      if (res.data.success) {
        setMessage({ type: 'success', text: 'OTP sent successfully!' });
        setShowOtpInput(true);
      } else {
        setMessage({ type: 'error', text: res.data.message || 'Failed to send OTP' });
      }
    } catch (err) {
      console.log(err);
      setMessage({ type: 'error', text: 'Something went wrong!' });
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP API
  //   const handleVerifyOtp = async () => {
  //     if (!otp || otp.length !== 4) {
  //       setMessage({ type: 'error', text: 'Enter valid 4-digit OTP' });
  //       return;
  //     }
  //     setLoading(true);
  //     setMessage(null);

  //     try {
  //       const formData = new URLSearchParams();
  //       formData.append('phone', phone);
  //       formData.append('otp', otp);


  //     console.log('Verifying OTP:', phone, otp);
  //     console.log('FormData:', formData.toString());


  //       const res = await axiosInstance.post(
  //         '/public/vendor-verify-mobile-otp',
  //         formData.toString(),
  //         { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  //       );

  //     if (res.data.success) {
  //       // console.log("Verify OTP Response:", res.data);

  //       const token = res.data.token; // check API response key for token

  //       //  Token AsyncStorage me save karo
  //       if (token) {
  //         // await AsyncStorage.setItem('authToken', token);
  //                 await storeUserData({ mobile: phone, token: token });
  //         axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  //       }

  //       await AsyncStorage.setItem('isGuest', 'false');
  //       navigation.reset({ index: 0, routes: [{ name: 'GetStarted' }] });
  //     } else {
  //       setMessage({ type: 'error', text: res.data.message || 'Invalid OTP' });
  //     }
  //   } catch (err) {
  //     console.log(err);
  //     setMessage({ type: 'error', text: 'Something went wrong!' });
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 4) {
      setMessage({ type: 'error', text: 'Enter valid 4-digit OTP' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const formData = new URLSearchParams();
      formData.append('phone', phone);
      formData.append('otp', otp);

      const res = await axiosInstance.post(
        'public/vendor-verify-mobile-otp',
        formData.toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );
      console.log('====================================');
      console.log(res, 'otp');
      console.log('====================================');

      if (res.data.success) {
        await AsyncStorage.setItem('isGuest', 'false');
        console.log("vendor url::::::", res.data)

        const { token, user } = res.data;
        const userEmail = user.email;
        const userId = user.id;
        const userRole = user.role;
        const userPhone = user.phone;
        const userName = user.name;

        // Store the extracted data using the storeUserData function
        await storeUserData({
          name: userName,
          email: userEmail,
          token: token,
          userId: userId,
          role: userRole,
          phone: userPhone,
        });

        // Vendor main tabs pe reset karo
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabsVendor' }],
        });

      } else {
        setMessage({ type: 'error', text: res.data.message || 'Invalid OTP' });
      }
    } catch (err) {
      console.log(err);
      setMessage({ type: 'error', text: 'Something went wrong!' });
    } finally {
      setLoading(false);
    }
  };

  // Skip login
  const handleSkip = async () => {
    await AsyncStorage.setItem('isGuest', 'true');
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
  };

  return (
    <View style={styles.container}>
      {/* Login as Vendor Button */}
      {/* <TouchableOpacity
        onPress={() => navigation.navigate('VendorStackNavigator')}
        style={styles.vendorButton}>
        <Text style={styles.vendorButtonText}>Login As a Vendor</Text>
      </TouchableOpacity> */}

      <Text style={styles.welcomeText}>Welcome!</Text>

      {/* Mobile Number Input */}
      {/* <View style={styles.inputContainer}>
        <Icon name="phone" size={20} color="#888" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Enter Mobile Number"
          placeholderTextColor="#999"
          keyboardType="numeric"
          maxLength={10}
          value={phone}
          onChangeText={setPhone}
          editable={!loading}
        />
      </View> */}


      {!showOtpInput && (
        <View style={styles.inputContainer}>
          <Icon name="phone" size={20} color="#888" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Enter Mobile Number"
            placeholderTextColor="#999"
            keyboardType="numeric"
            maxLength={10}
            value={phone}
            onChangeText={setPhone}
            editable={!loading}
          />
        </View>
      )}


      {/* OTP Input - only after Send OTP */}
      {showOtpInput && (
        <View style={styles.inputContainer}>
          <Icon name="lock" size={20} color="#888" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Enter OTP"
            placeholderTextColor="#999"
            keyboardType="numeric"
            maxLength={4}
            value={otp}
            onChangeText={setOtp}
            editable={!loading}
          />
        </View>
      )}

      {/* Send OTP / Verify OTP Button */}

      {!showOtpInput ? (
        <TouchableOpacity
          style={styles.button}
          onPress={handleSendOtp}
          disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Send OTP</Text>}
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.button}
          onPress={handleVerifyOtp}
          disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verify OTP</Text>}
        </TouchableOpacity>
      )}

      {/* Message Box */}
      {message && (
        <View style={[styles.messageBox, message.type === 'error' ? styles.errorBox : styles.successBox]}>
          <Text style={message.type === 'error' ? styles.errorText : styles.successText}>
            {message.text}
          </Text>
        </View>
      )}
      {/* 
      {/* Skip Button */}
      {/* <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
        <Text style={styles.skipButtonText}>Skip</Text>
      </TouchableOpacity> 
       */}
      {/* Sign Up Link */}
      <View style={styles.createAccountContainer}>
        <Text style={styles.createAccountText}>Create an account </Text>
        <TouchableOpacity onPress={() => navigation.navigate('CreatVendorAccountScreen')}>
          <Text style={styles.signUpText}>Sign Up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20, alignItems: 'center', justifyContent: 'center' },
  vendorButton: { position: 'absolute', top: 50, right: 20 },
  vendorButtonText: { color: '#FF6F00', textDecorationLine: 'underline', fontWeight: 'bold' },
  welcomeText: { fontSize: 32, fontWeight: 'bold', color: '#333', marginBottom: 40, alignSelf: 'flex-start' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderColor: '#ddd', borderWidth: 1, borderRadius: 10, marginBottom: 15, paddingHorizontal: 10, width: '100%' },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, height: 50, fontSize: 16, color: '#333' },
  button: { backgroundColor: '#FF6F00', padding: 15, borderRadius: 10, alignItems: 'center', width: '100%', marginTop: 10 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  skipButton: { marginTop: 20 },
  skipButtonText: { color: '#FF6F00', fontSize: 16, textDecorationLine: 'underline', fontWeight: 'bold' },
  createAccountContainer: { flexDirection: 'row', marginTop: 20 },
  createAccountText: { color: '#666', fontSize: 16 },
  signUpText: { color: '#FF6F00', fontSize: 16, fontWeight: 'bold' },
  messageBox: { padding: 10, borderRadius: 8, width: '100%', alignItems: 'center', marginTop: 10 },
  errorBox: { backgroundColor: '#ffe0e0', borderColor: 'red', borderWidth: 1 },
  successBox: { backgroundColor: '#e0ffe0', borderColor: 'green', borderWidth: 1 },
  errorText: { color: 'red', fontSize: 14 },
  successText: { color: 'green', fontSize: 14 },
});

export default LoginVendorScreen;
