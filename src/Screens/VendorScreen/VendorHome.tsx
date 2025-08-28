import {StyleSheet, Text, View, TouchableOpacity} from 'react-native';
import React, {useRef, useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {Modal} from 'react-native';
import {removeUserData} from '../../utils/tokenStorage';
import Feather from 'react-native-vector-icons/Feather'

const VendorHome = () => {
  const navigation = useNavigation();
  const isMounted = useRef(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const confirmLogout = () => {
    // if (isMounted.current) {
      setShowLogoutModal(true); // Show the custom logout modal
    // }
  };
  const handleLogout = async () => {
    setShowLogoutModal(false); // Hide the modal immediately
    await removeUserData();
    console.log('User logged out. Navigating to Login.');
    navigation.reset({
      index: 0,
      routes: [{name: 'LoginScreen'}],
    });
  };
  return (
    <View style={{flex: 1}}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
           marginTop: 50,
          marginHorizontal: 20,
        }}>
        <Text
          style={{
           
            fontSize: 20,
            fontWeight: '600',
          }}>
          Home
        </Text>

        <TouchableOpacity style={{}} onPress={()=>confirmLogout()}>
          <Feather
            size={26}
            name="log-out"
            color="red"
            style={{right: 10, bottom: 1}}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.container}>
        {/* Top Two Boxes */}
        <View style={styles.topRow}>
          <TouchableOpacity
            style={styles.box}
            onPress={() => navigation.navigate('Poduct')}>
            <Text style={styles.boxText}>Product</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.box}
            onPress={() => navigation.navigate('Order')}>
            <Text style={styles.boxText}>Order</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Single Box */}
        <TouchableOpacity
          style={styles.bottomBox}
          onPress={() => navigation.navigate('Add Product')}>
          <Text style={styles.boxText}>Add Product</Text>
        </TouchableOpacity>
      </View>

      <Modal
        animationType="fade"
        transparent={true}
        visible={showLogoutModal}
        onRequestClose={() => setShowLogoutModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Logout</Text>
            <Text style={styles.modalMessage}>Do you want to logout?</Text>
            <View style={styles.modalButtonsContainer}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => setShowLogoutModal(false)}>
                <Text style={styles.modalButtonText}>No</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalConfirmButton]}
                onPress={handleLogout}>
                <Text style={styles.modalButtonText}>Yes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default VendorHome;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center', // Vertically center all boxes
    alignItems: 'center', // Horizontally center the bottom box
    backgroundColor: '#f2f2f2',
    paddingHorizontal: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  box: {
    flex: 1,
    height: 200,
    backgroundColor: '#4CAF50',
    marginHorizontal: 5,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  bottomBox: {
    width: '100%',
    height: 70,
    backgroundColor: '#c23927ff',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  boxText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent background
  },
  modalContainer: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  modalMessage: {
    fontSize: 16,
    marginBottom: 25,
    textAlign: 'center',
    color: '#555',
  },
  modalButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  modalCancelButton: {
    backgroundColor: '#ccc', // Grey for "No"
  },
  modalConfirmButton: {
    backgroundColor: '#FF6F00', // Orange for "Yes"
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
