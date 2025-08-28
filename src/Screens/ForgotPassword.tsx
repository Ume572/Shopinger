import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather'; // For mail icon
import axiosInstance from '../utils/AxiosInstance';

const {width} = Dimensions.get('window');

const ForgotPasswordScreen = ({navigation}) => {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false); // New state for loading indicator
  const [message, setMessage] = useState(null);

  const handleForgetPassword = async () => {
    // Clear previous messages
    // setMessage(null);
    console.log('Data::::');

    // Basic validation
    if (!phone) {
      setMessage({
        type: 'error',
        text: 'Please enter both email and password.',
      });
      return;
    }

    setLoading(true);

    try {
      const requestBody = {
        phone: phone,
      };

      const response = await axiosInstance.post(
        '/public/user-forgot-password',
        requestBody,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      console.log('sdfghjkl;', response.data);

      if (response.data.success) {
        Alert.alert('Otp Send Successfully');
        console.log('Login Data Sucess:::', response.data);
        navigation.navigate('ChangePassword', {phone: phone});
        // setMessage({type: 'success', text: 'Login successful!'});
      } else {
        // Handle API success: false, but still a 200 OK response
        setMessage({
          type: 'error',
          text: response.data.message || 'Invalid credentials.',
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error('Error response data:', error.response.data);
        console.error('Error response status:', error.response.status);
        console.error('Error response headers:', error.response.headers);
        setMessage({
          type: 'error',
          text:
            error.response.data.message ||
            'An error occurred during login. Please try again.',
        });
      } else if (error.request) {
        // The request was made but no response was received
        console.error('Error request:', error.request);
        setMessage({
          type: 'error',
          text: 'Network Error: No response from server. Please check your internet connection.',
        });
      } else {
        // Something happened in setting up the request that triggered an Error
        console.error('Error message:', error.message);
        setMessage({
          type: 'error',
          text: error.message || 'An unexpected error occurred.',
        });
      }
    } finally {
      setLoading(false); // End loading
    }
  };

  // const handleSubmit = () => {
  //   console.log('Forgot password submit:', { email });
  //   // Implement your forgot password logic (e.g., send email)
  //   // You might want to show a success message or navigate back to login
  // };

  return (
    <View style={styles.container}>
      <Text style={styles.titleText}>Welcome!</Text>

      <View style={styles.inputContainer}>
        <Icon
          name="phone-forwarded"
          size={20}
          color="#888"
          style={styles.inputIcon}
        />
        <TextInput
          style={styles.input}
          placeholder="Enter your Phone Number"
          placeholderTextColor="#999"
          value={phone}
          onChangeText={setPhone}
          keyboardType="numeric"
          autoCapitalize="none"
        />
      </View>

      <Text style={styles.infoText}>
        * We will send you a message to set or reset your new password
      </Text>

      <TouchableOpacity
        style={styles.submitButton}
        onPress={handleForgetPassword}>
        <Text style={styles.submitButtonText}>Send Otp</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 40,
    alignSelf: 'flex-start',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 50,
    color: '#333',
    fontSize: 16,
  },
  infoText: {
    fontSize: 14,
    color: '#888',
    alignSelf: 'flex-start',
    marginBottom: 40,
    lineHeight: 20,
  },
  submitButton: {
    backgroundColor: '#FF6F00',
    width: '100%',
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

export default ForgotPasswordScreen;
