import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

const BankDetails = ({ navigation, route }) => {
  const { GstDetails, pickupAddress } = route.params;
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [confirmAccountNumber, setConfirmAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({});

  const validateFields = () => {
    let valid = true;
    let newErrors = {};

    if (!bankName.trim()) {
      newErrors.bankName = 'Bank name is required';
      valid = false;
    }

    if (!accountNumber.trim()) {
      newErrors.accountNumber = 'Account number is required';
      valid = false;
    } else if (!/^\d+$/.test(accountNumber)) {
      newErrors.accountNumber = 'Account number must be numeric';
      valid = false;
    }

    if (!confirmAccountNumber.trim()) {
      newErrors.confirmAccountNumber = 'Please confirm your account number';
      valid = false;
    } else if (confirmAccountNumber !== accountNumber) {
      newErrors.confirmAccountNumber = 'Account numbers do not match';
      valid = false;
    }

    if (!ifscCode.trim()) {
      newErrors.ifscCode = 'IFSC code is required';
      valid = false;
    } 
    // else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode)) {
    //   newErrors.ifscCode = 'Invalid IFSC code';
    //   valid = false;
    // }

    setErrors(newErrors);
    return valid;
  };

  const handleContinue = () => {
    if (validateFields()) {
      navigation.navigate('SupplierDetails', {
        GstDetails,
        pickupAddress,
        bankDetail: {
          bankName,
          accountNumber,
          ifscCode,
        },
      });
    }
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={styles.container}
      enableOnAndroid
      extraScrollHeight={100}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.titleText}>Bank Details</Text>

      {/* Bank Name */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Bank Name"
          placeholderTextColor="#999"
          value={bankName}
          onChangeText={setBankName}
          editable={!loading}
        />
      </View>
      {errors.bankName && <Text style={styles.errorText}>{errors.bankName}</Text>}

      {/* Account Number */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Account Number"
          placeholderTextColor="#999"
          value={accountNumber}
          onChangeText={setAccountNumber}
          editable={!loading}
          keyboardType="numeric"
        />
      </View>
      {errors.accountNumber && <Text style={styles.errorText}>{errors.accountNumber}</Text>}

      {/* Confirm Account Number */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Confirm Account Number"
          placeholderTextColor="#999"
          value={confirmAccountNumber}
          onChangeText={setConfirmAccountNumber}
          editable={!loading}
          keyboardType="numeric"
        />
      </View>
      {errors.confirmAccountNumber && <Text style={styles.errorText}>{errors.confirmAccountNumber}</Text>}

      {/* IFSC Code */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="IFSC Code"
          placeholderTextColor="#999"
          value={ifscCode}
          onChangeText={setIfscCode}
          editable={!loading}
          autoCapitalize="characters"
        />
      </View>
      
      {errors.ifscCode && <Text style={styles.errorText}>{errors.ifscCode}</Text>}

      <TouchableOpacity
        onPress={handleContinue}
        style={styles.createAccountButton}
      >
        <Text style={styles.createAccountButtonText}>Continue</Text>
      </TouchableOpacity>
    </KeyboardAwareScrollView>
  );
};

export default BankDetails;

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
    marginBottom: 10,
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
    marginTop: 20,
    marginBottom: 30,
  },
  createAccountButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorText: {
    color: 'red',
    fontSize: 14,
    alignSelf: 'flex-start',
    marginBottom: 10,
    marginLeft: 10,
  },
});
