import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';

const GSTDetails = ({ navigation }) => {
  const [gstin, setGstin] = useState('');
  const [eid, setEid] = useState('');
  const [loading, setLoading] = useState(false);

  // Error states
  const [gstinError, setGstinError] = useState('');
  const [eidError, setEidError] = useState('');

  const validate = () => {
    let valid = true;

    // Reset errors
    setGstinError('');
    setEidError('');

    // GSTIN validation
    if (!gstin.trim()) {
      setGstinError('GSTIN Number is required.');
      valid = false;
    } else if (gstin.trim().length !== 15) {
      setGstinError('GSTIN must be 15 characters.');
      valid = false;
    }

    // EID validation (optional)
    if (eid && eid.trim().length !== 10) {
      setEidError('EID Number must be 10 digits.');
      valid = false;
    }

    return valid;
  };

  const handleContinue = () => {
    if (validate()) {
      navigation.navigate('PickupAddress', {
        GstDetails: {
          GSTINNumber: gstin,
          EidNumber: eid,
        },
      });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titleText}>GST Details</Text>

      {/* GSTIN Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Enter GSTIN Number"
          placeholderTextColor="#999"
          value={gstin}
          onChangeText={setGstin}
          editable={!loading}
        />
      </View>
      {gstinError ? <Text style={styles.errorText}>{gstinError}</Text> : null}

      {/* EID Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Enter EID Number (optional)"
          placeholderTextColor="#999"
          value={eid}
          onChangeText={setEid}
          editable={!loading}
          maxLength={10}
          keyboardType="numeric"
        />
      </View>
      {eidError ? <Text style={styles.errorText}>{eidError}</Text> : null}

      {/* Continue Button */}
      <TouchableOpacity
        onPress={handleContinue}
        style={styles.createAccountButton}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.createAccountButtonText}>Continue</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

export default GSTDetails;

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
    marginBottom: 5,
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
    marginTop: 30,
  },
  createAccountButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorText: {
    color: 'red',
    fontSize: 13,
    marginBottom: 10,
    alignSelf: 'flex-start',
    marginLeft: 5,
  },
});
