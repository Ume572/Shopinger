import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/AntDesign';
import axiosInstance from '../utils/AxiosInstance';

const ChangePassword = ({ navigation,route}) => {
     const {phone} = route.params
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleResetPassword = async () => {
    setMessage(null);

    if (!otp ) {
      setMessage({ type: 'error', text: 'Please fill the Otp.' });
      return;
    }

    // if (password !== confirmPassword) {
    //   setMessage({ type: 'error', text: 'Passwords do not match.' });
    //   return;
    // }

    setLoading(true);

    try {
      const response = await axiosInstance.post('/public/user-forgot-password-otp-verify', {
        otp,
        // phone:phone,
        // newpassword: password,
      });
      console.log("Responce of resubmit::",response.data)

      if (response.data.success) {
        Alert.alert('Success', 'Password reset successfully.');
        navigation.navigate("LoginScreen");
      } else {
        setMessage({ type: 'error', text: response.data.message || 'Reset failed.' });
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Network error. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titleText}>Reset Password</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter OTP"
        placeholderTextColor="#999"
        value={otp}
        onChangeText={setOtp}
        keyboardType="number-pad"
      />

      {/* <TextInput
        style={styles.input}
        placeholder="New Password"
        placeholderTextColor="#999"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TextInput
        style={styles.input}
        placeholder="Confirm Password"
        placeholderTextColor="#999"
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      /> */}

      {message && (
        <Text style={{ color: message.type === 'error' ? 'red' : 'green', marginBottom: 20 }}>
          {message.text}
        </Text>
      )}

      <TouchableOpacity style={styles.submitButton} onPress={handleResetPassword}>
        <Text style={styles.submitButtonText}>
          {loading ? 'Submitting...' : 'Reset Password'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    justifyContent: 'center',
  },
  titleText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 30,
    alignSelf: 'center',
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 16,
    color: '#333',
    marginBottom: 15,
  },
  submitButton: {
    backgroundColor: '#FF6F00',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default ChangePassword;
