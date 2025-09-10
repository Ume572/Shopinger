import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import axiosInstance from '../../utils/AxiosInstance';

const SupplierDetails = ({ navigation, route }) => {
  const { GstDetails, pickupAddress, bankDetail } = route.params;
  console.log('GstDetails in SupplierDetails:', GstDetails);

  const [businessName, setBusinessName] = useState('');
  const [supplierName, setSupplierName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateAccount = async () => {
    // Validation
    if (!businessName.trim()) {
      Alert.alert('Validation Error', 'Please enter Business Name.');
      return;
    }
    if (!supplierName.trim()) {
      Alert.alert('Validation Error', 'Please enter Supplier Name.');
      return;
    }


    console.log("Pickup Address::",pickupAddress)

    setLoading(true);

    try {
      const requestBody = new URLSearchParams();
      requestBody.append('name', supplierName);
      requestBody.append('shopname', businessName);
      requestBody.append('pickup_location', pickupAddress?.pickupLocation);
      requestBody.append('plot_no', pickupAddress?.plotNumber);
      requestBody.append('building', pickupAddress?.building);
      requestBody.append('street', pickupAddress?.street);
      requestBody.append('area', pickupAddress?.area);
      // requestBody.append('address', pickupAddress?.completeAddress);
      requestBody.append('city', pickupAddress?.city);
      requestBody.append('state', pickupAddress?.state);
      requestBody.append('country', pickupAddress?.country);
      requestBody.append('pin_code', pickupAddress?.pinCode);
      requestBody.append('gst_no', GstDetails?.GSTINNumber);
      requestBody.append('eid_no', GstDetails?.EidNumber);
      requestBody.append('bank_name', bankDetail?.bankName);
      requestBody.append('bank_account_no', bankDetail?.accountNumber);
      requestBody.append('bank_ifsc', bankDetail?.ifscCode);

      console.log("requestBody",requestBody.toString())

      const response = await axiosInstance.post(
        '/vendor/vendor-details',
        requestBody.toString(),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      console.log("vendrreghLL",response.data)

      if (response.data.success) {
        Alert.alert('Success', 'Account created successfully!');
        navigation.navigate('LoginVendorScreen');
      } else {
        Alert.alert(
          'Registration Failed',
          response.data.message || 'Failed to create account. Please try again.'
        );
      }
    } catch (error) {
      console.error('Registration error:', error);
      if (error.response) {
        Alert.alert(
          'Registration Failed',
          error.response.data.message || 'An error occurred during registration.'
        );
      } else if (error.request) {
        Alert.alert('Network Error', 'No response from server. Check your internet connection.');
      } else {
        Alert.alert('Error', error.message || 'An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={styles.container}
      enableOnAndroid
      extraScrollHeight={5}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.titleText}>Supplier Details</Text>

      {/* Business Name */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Business Name"
          placeholderTextColor="#999"
          value={businessName}
          onChangeText={setBusinessName}
          editable={!loading}
        />
      </View>

      {/* Supplier Name */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Supplier Name"
          placeholderTextColor="#999"
          value={supplierName}
          onChangeText={setSupplierName}
          editable={!loading}
        />
      </View>

      {/* Submit */}
      <TouchableOpacity
        onPress={handleCreateAccount}
        style={styles.createAccountButton}
        disabled={loading}
      >
        <Text style={styles.createAccountButtonText}>Submit</Text>
      </TouchableOpacity>
    </KeyboardAwareScrollView>
  );
};

export default SupplierDetails;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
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
  input: {
    flex: 1,
    height: 50,
    color: '#333',
    fontSize: 16,
  },
  createAccountButton: {
    backgroundColor: '#FF6F00',
    width: '100%',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 30,
  },
  createAccountButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
