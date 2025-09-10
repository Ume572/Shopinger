import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Alert,
  Platform,
} from 'react-native';
import { PermissionsAndroid } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import RazorpayCheckout from 'react-native-razorpay';
import Icon from 'react-native-vector-icons/MaterialIcons';
import axiosInstance from '../utils/AxiosInstance';
import { getUserData } from '../utils/tokenStorage';
import { useIsFocused } from '@react-navigation/native';
import axios from 'axios';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker'; // ← Added

const CURRENT_USER_ID = 'your_actual_user_id_here';
const { width } = Dimensions.get('window');
const IMAGE_BASE_URL = 'https://shopinger.co.in';

const STATIC_CART_ITEMS_DATA = [
  {
    id: '1',
    image: require('../../assets/wishlist/shirt.png'),
    productName: "Men's Tie-Dye T-Shirt (Static)",
    brand: 'Nike Sportswear (Static)',
    sellingPrice: '45.00',
    quantity: 1,
  },
  {
    id: '2',
    image: require('../../assets/wishlist/jacket.png'),
    productName: "Men's Jacket (Static)",
    brand: 'Adidas Originals (Static)',
    sellingPrice: '60.00',
    quantity: 1,
  },
];

const requestStoragePermission = async () => {
  try {
    if (Platform.OS === 'android') {
      if (Platform.Version >= 33) {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
        ]);
        return (
          granted['android.permission.READ_MEDIA_IMAGES'] === PermissionsAndroid.RESULTS.GRANTED ||
          granted['android.permission.READ_MEDIA_VIDEO'] === PermissionsAndroid.RESULTS.GRANTED
        );
      } else {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }
    }
    return true;
  } catch (err) {
    console.warn(err);
    return false;
  }
};

const CheckoutCartItem = ({ item, onQuantityChange, isLoading }) => {
  const imageSource =
    typeof item.image === 'number'
      ? item.image
      : {
          uri:
            item.images && item.images.length > 0 && item.images[0].trim() !== ''
              ? `${IMAGE_BASE_URL}${item.images[0]}`
              : 'https://placehold.co/80x80/E0E0E0/555555?text=No+Image',
        };

  const productName = item.productName || 'Unknown Product';
  const brandName = item.brand || 'N/A';
  const price = item.sellingPrice ? parseFloat(item.sellingPrice).toFixed(2) : '0.00';
  const quantity = item.quantity || 1;
  const cartItemId = item.cartItemId;

  const handleDecrement = () => {
    if (quantity > 1) {
      onQuantityChange(cartItemId, quantity - 1);
    } else {
      Alert.alert(
        'Remove Item',
        'Do you want to remove this item from your cart?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Remove',
            onPress: () => onQuantityChange(cartItemId, 0),
            style: 'destructive',
          },
        ]
      );
    }
  };

  const handleIncrement = () => {
    onQuantityChange(cartItemId, quantity + 1);
  };

  return (
    <View style={styles.cartItemCard}>
      <Image source={imageSource} style={styles.cartItemImage} />
      <View style={styles.cartItemDetails}>
        <Text style={styles.cartItemName}>{productName}</Text>
        <Text style={styles.cartItemBrand}>{brandName}</Text>
        <Text style={styles.cartItemPrice}>₹{price}</Text>
        <View style={styles.quantityControls}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={handleDecrement}
            disabled={isLoading}>
            <Text style={styles.quantityButtonText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.quantityText}>{quantity}</Text>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={handleIncrement}
            disabled={isLoading}>
            <Text style={styles.quantityButtonText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity
        onPress={() => onQuantityChange(cartItemId, 0)}
        disabled={isLoading}>
        <Image
          source={{
            uri: 'https://placehold.co/24x24/999999/FFFFFF?text=X',
          }}
          style={styles.deleteIcon}
        />
      </TouchableOpacity>
    </View>
  );
};

const CheckoutPage = ({ navigation }) => {
  const isFocused = useIsFocused();
  const [requiresPrescription, setRequiresPrescription] = useState(false);
  const [isFileUploaded, setIsFileUploaded] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cartIdd, setCartIdd] = useState('');
  const [cartItemsToDisplay, setCartItemsToDisplay] = useState([]);
  const [cartSummary, setCartSummary] = useState({
    subtotal: 0,
    platformFee: 0,
    gst: 0,
    deliveryFee: 0,
    totalAmount: 0,
    mainCategoryId: 0,
  });
  const [deliveryAddress, setDeliveryAddress] = useState(null);
  const [loadingCart, setLoadingCart] = useState(true);
  const [loadingAddress, setLoadingAddress] = useState(true);
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState(null);
  const [isUpdatingQuantity, setIsUpdatingQuantity] = useState(false);
  const [selectedPaymentMode, setSelectedPaymentMode] = useState('razorpay');

  const [currencyConfig] = useState({
    applicationData: {
      currency: 'INR',
      razorpayKeyId: 'rzp_test_rA0MAFpr4GmwXK', // Use test key
    },
  });

  const fetchCartData = useCallback(async (showLoading = true) => {
    if (showLoading) setLoadingCart(true);
    setError(null);
    try {
      const response = await axiosInstance.get('/web/get-cart');
      if (response.data) {
        const apiCartData = response.data;
        setCartIdd(apiCartData?.cartId);

        setCartSummary({
          subtotal: apiCartData.summary?.subtotal || 0,
          platformFee: apiCartData.otherCharges?.plateformfee || 0,
          gst: apiCartData.otherCharges?.gst || 0,
          deliveryFee: apiCartData.otherCharges?.deliveryFee || 0,
          totalAmount: apiCartData.totalAmountafterCharges || 0,
        });

        if (apiCartData.items && apiCartData.items.length > 0) {
          const mappedItems = apiCartData.items.map(item => ({
            id: item.cartItemId.toString(),
            cartItemId: item.cartItemId,
            productId: item.productId,
            productName: item.productName,
            sellingPrice: item.sellingPrice,
            quantity: item.quantity,
            images: item.images,
            mainCategoryId: item.mainCategoryId,
          }));
          setCartItemsToDisplay(mappedItems);
        } else {
          setCartItemsToDisplay([]);
        }
      }
    } catch (e) {
      console.error('Error fetching cart:', e);
      setError('Failed to load cart. Check your internet connection.');
    } finally {
      setLoadingCart(false);
    }
  }, []);

  useEffect(() => {
    if (cartItemsToDisplay.length > 0) {
      const hasPrescriptionItem = cartItemsToDisplay.some(item => item.mainCategoryId === 19);
      setRequiresPrescription(hasPrescriptionItem);
    } else {
      setRequiresPrescription(false);
    }
  }, [cartItemsToDisplay]);

  // 📸 Camera + Gallery File Picker
  const pickDocument = () => {
    Alert.alert(
      'Upload Prescription',
      'How would you like to upload your prescription?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Take Photo',
          onPress: async () => {
            const granted = await requestStoragePermission();
            if (!granted) {
              Alert.alert('Permission Required', 'Camera access is required.');
              return;
            }

            launchCamera(
              {
                mediaType: 'mixed',
                quality: 0.8,
                maxWidth: 1024,
                maxHeight: 1024,
                includeBase64: false,
              },
              async response => {
                if (response.didCancel || response.errorCode) {
                  console.log('Camera cancelled or error:', response);
                  return;
                }
                const asset = response.assets[0];
                const file = {
                  uri: asset.uri,
                  type: asset.type || 'image/jpeg',
                  name: asset.fileName || `photo_${Date.now()}.${asset.type?.split('/')?.[1] || 'jpg'}`,
                };
                setSelectedFile(file);
                await uploadPrescription(file);
              }
            );
          },
        },
        {
          text: 'Choose from Library',
          onPress: async () => {
            const granted = await requestStoragePermission();
            if (!granted) {
              Alert.alert('Permission Required', 'Storage access is required.');
              return;
            }

            launchImageLibrary(
              {
                mediaType: 'mixed',
                selectionLimit: 1,
                quality: 0.8,
              },
              async response => {
                if (response.didCancel || response.errorCode) {
                  console.log('Library cancelled or error:', response);
                  return;
                }
                const asset = response.assets[0];
                const file = {
                  uri: asset.uri,
                  type: asset.type,
                  name: asset.fileName,
                };
                setSelectedFile(file);
                await uploadPrescription(file);
              }
            );
          },
        },
      ]
    );
  };

  const uploadPrescription = async file => {
    try {
      setUploading(true);
      const userData = await getUserData();
      const token = userData?.token;
      const cartId = cartIdd;

      const formData = new FormData();
      formData.append('cartId', cartId.toString());
      formData.append('prescription', {
        uri: Platform.OS === 'android' ? file.uri : file.uri.replace('file://', ''),
        type: file.type || 'application/octet-stream',
        name: file.name || `file_${Date.now()}.${file.type?.split('/')?.[1] || 'jpg'}`,
      });

      const response = await axios.post(
        'https://shopinger.co.in/api/web/upload-prescription',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.data.message === 'Prescription uploaded successfully.') {
        setIsFileUploaded(true);
        Alert.alert('Success', 'Prescription uploaded successfully!');
      } else {
        Alert.alert('Error', response.data.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload Error:', error);
      Alert.alert('Error', 'Failed to upload prescription.');
    } finally {
      setUploading(false);
    }
  };

  const fetchAddressData = useCallback(async () => {
    setLoadingAddress(true);
    setError(null);
    try {
      const response = await axiosInstance.get('/web/get-address');
      if (response.data?.addresses?.length > 0) {
        const defaultAddress = response.data.addresses.find(addr => addr.isDefault);
        setDeliveryAddress(defaultAddress || response.data.addresses[0]);
      } else {
        setDeliveryAddress(null);
      }
    } catch (e) {
      console.error('Error fetching address:', e);
      setError('Could not load address. Please check your network.');
    } finally {
      setLoadingAddress(false);
    }
  }, []);

  useEffect(() => {
    fetchCartData();
    fetchAddressData();
  }, [isFocused, fetchCartData, fetchAddressData]);

  const handleQuantityUpdate = async (cartItemId, newQuantity) => {
    if (newQuantity === 0) {
      Alert.alert('Remove Item', 'Remove this item?', [
        { text: 'Cancel' },
        {
          text: 'Yes',
          onPress: () => fetchCartData(false),
        },
      ]);
    }
    setIsUpdatingQuantity(true);
    try {
      const action = newQuantity > 1 ? 'increment' : 'decrement';
      await axiosInstance.patch(`/web/quantity-update/${cartItemId}`, { action });
      await fetchCartData(false);
    } catch (e) {
      Alert.alert('Error', 'Failed to update quantity.');
    } finally {
      setIsUpdatingQuantity(false);
    }
  };

  const handleRazorpayPayment = async amount => {
    try {
      const firstProductId = cartItemsToDisplay[0]?.productId;
      if (!firstProductId) {
        Alert.alert('Error', 'Product ID missing.');
        return false;
      }

      const createOrderResponse = await axiosInstance.post('/web/create-razorpay-order', {
        amount: Math.round(amount * 100),
        currency: 'INR',
        addressId: deliveryAddress?._id,
        productId: firstProductId,
        userId: CURRENT_USER_ID,
      });

      const orderId = createOrderResponse.data?.order?.id;
      if (!orderId) {
        Alert.alert('Payment Error', 'Failed to create Razorpay order.');
        return false;
      }

      const options = {
        description: 'Shopinger Purchase',
        image: 'https://media.istockphoto.com/id/486326115/photo/bull-and-bear.webp?b=1&s=170667a&w=0&k=20&c=HMb-bQbmU5-RVnU6NoPydkGjh0FEigULJcpwwA3z7g=',
        currency: 'INR',
        key: 'rzp_test_rA0MAFpr4GmwXK',
        amount: Math.round(amount * 100),
        name: 'Shopinger E-Commerce',
        order_id: orderId,
        prefill: { email: 'customer@example.com', contact: '9876543210', name: 'John Doe' },
        theme: { color: '#ff6600' },
      };

      const data = await RazorpayCheckout.open(options);
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = data;

      await axiosInstance.post('/web/verify-payment', {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        amount,
        currency: 'INR',
        product_id: firstProductId,
      });

      const CreateOrder = await axiosInstance.post('/web/create-order', {
        paymentMode: selectedPaymentMode,
        paymentOrderId: razorpay_payment_id,
        orderStatus: 'SUCCESS',
        addressId: deliveryAddress?.id,
        gst: cartSummary?.gst,
        discount: 0,
        couponCode: '',
        totalAmount: amount,
        notes: 'Ring the bell on arrival',
      });

      if (CreateOrder.data.message === 'Payment verified successfully') {
        Alert.alert('Payment Successful!', 'Your order has been placed.', [
          { text: 'OK', onPress: () => navigation.navigate('ShoppingBag') },
        ]);
        return true;
      }
    } catch (error) {
      console.error('Razorpay Error:', error);
      Alert.alert('Payment Failed');
    }
    return false;
  };

  const handlePlaceOrder = async () => {
    if (cartItemsToDisplay.length === 0) {
      Alert.alert('Cart Empty', 'Please add items to cart.');
      return;
    }
    if (!deliveryAddress) {
      Alert.alert('Address Required', 'Please add a delivery address.');
      return;
    }
    if (requiresPrescription && !isFileUploaded) {
      Alert.alert('Prescription Required', 'Please upload your prescription.');
      return;
    }

    setIsPaying(true);
    try {
      if (selectedPaymentMode === 'cod') {
        const firstProductId = cartItemsToDisplay[0]?.productId;
        const userData = await getUserData();
        const codPayload = {
          paymentMode: 'COD',
          paymentOrderId: `COD-${Date.now()}`,
          orderStatus: 'SUCCESS',
          addressId: deliveryAddress.id,
          totalAmount: cartSummary.totalAmount,
          productId: firstProductId,
          userId: userData.userId,
          notes: 'Thank you for your order!',
        };

        const response = await axiosInstance.post('/web/create-order', codPayload);
        if (response.data.message === 'Order created') {
          Alert.alert('Order Placed', 'Your order has been placed successfully!');
          navigation.navigate('OrderSuccessScreen', { paymentMode: 'COD', orderId: response.data.orderId });
        }
      } else if (selectedPaymentMode === 'razorpay') {
        await handleRazorpayPayment(cartSummary.totalAmount);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to place order.');
    } finally {
      setIsPaying(false);
    }
  };

  if (loadingCart || loadingAddress) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#ff6600" />
          <Text>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (cartItemsToDisplay.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Image source={{ uri: 'https://placehold.co/24x24/000000/FFFFFF?text=%3C' }} style={styles.backArrowIcon} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Checkout</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.noItemsInCartContainer}>
          <Text style={styles.noItemsInCartText}>Your cart is empty!</Text>
          <TouchableOpacity style={styles.browseButton} onPress={() => navigation.goBack()}>
            <Text style={styles.browseButtonText}>🛒 Shop Now</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image source={{ uri: 'https://placehold.co/24x24/000000/FFFFFF?text=%3C' }} style={styles.backArrowIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {error && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{error}</Text>
          </View>
        )}

        {cartItemsToDisplay.map(item => (
          <CheckoutCartItem
            key={item.id}
            item={item}
            onQuantityChange={handleQuantityUpdate}
            isLoading={isUpdatingQuantity}
          />
        ))}

        <View style={styles.infoBlock}>
          <TouchableOpacity style={styles.infoBlockHeader} onPress={() => navigation.navigate('AllAddresses')}>
            <Text style={styles.infoBlockTitle}>Delivery Address</Text>
            <Text style={styles.infoBlockTitleEdit}>Edit</Text>
          </TouchableOpacity>
          <View style={styles.infoBlockContent}>
            <Image source={{ uri: 'https://placehold.co/24x24/ff6600/FFFFFF?text=L' }} style={styles.infoBlockIcon} />
            {deliveryAddress ? (
              <Text style={styles.infoBlockText}>
                {deliveryAddress.houseNo}, {deliveryAddress.street}, {deliveryAddress.city}, {deliveryAddress.district}, {deliveryAddress.pincode}
                {deliveryAddress.landmark ? `\nLandmark: ${deliveryAddress.landmark}` : ''}
                {deliveryAddress.mobile ? `\nMobile: ${deliveryAddress.mobile}` : ''}
              </Text>
            ) : (
              <Text style={styles.infoBlockText}>No address found. Please add one.</Text>
            )}
          </View>
        </View>

        <View style={styles.paymentOptionsContainer}>
          <Text style={styles.paymentOptionsTitle}>Select Payment Method</Text>
          <TouchableOpacity
            style={[styles.paymentOptionCard, selectedPaymentMode === 'razorpay' && styles.selectedOptionCard]}
            onPress={() => setSelectedPaymentMode('razorpay')}>
            <View style={styles.paymentOptionLeft}>
              <View style={styles.radioButton}>
                {selectedPaymentMode === 'razorpay' && <View style={styles.radioButtonInner} />}
              </View>
              <Image source={{ uri: 'https://img.icons8.com/color/48/000000/razorpay.png' }} style={styles.paymentIcon} />
              <View>
                <Text style={styles.paymentOptionText}>Pay Online</Text>
                <Text style={styles.paymentOptionDescription}>Secure gateway payments</Text>
              </View>
            </View>
            {selectedPaymentMode === 'razorpay' && <Text style={styles.mostPopularTag}>Most Popular</Text>}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.paymentOptionCard, selectedPaymentMode === 'cod' && styles.selectedOptionCard]}
            onPress={() => setSelectedPaymentMode('cod')}>
            <View style={styles.paymentOptionLeft}>
              <View style={styles.radioButton}>
                {selectedPaymentMode === 'cod' && <View style={styles.radioButtonInner} />}
              </View>
              <Image source={{ uri: 'https://img.icons8.com/fluent/48/000000/cash-in-hand.png' }} style={styles.paymentIcon} />
              <View>
                <Text style={styles.paymentOptionText}>Cash on Delivery</Text>
                <Text style={styles.paymentOptionDescription}>Pay when you receive</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.orderInfoContainer}>
          <Text style={styles.orderInfoTitle}>Order Info</Text>
          <View style={styles.orderInfoRow}>
            <Text style={styles.orderInfoLabel}>Subtotal</Text>
            <Text style={styles.orderInfoValue}>₹{cartSummary.subtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.orderInfoRow}>
            <Text style={styles.orderInfoLabel}>Delivery Charge</Text>
            <Text style={styles.orderInfoValue}>{cartSummary.deliveryFee === 0 ? 'Free' : `₹${cartSummary.deliveryFee.toFixed(2)}`}</Text>
          </View>
          <View style={styles.orderInfoRow}>
            <Text style={styles.orderInfoLabel}>Platform Charge</Text>
            <Text style={styles.orderInfoValue}>{cartSummary.platformFee === 0 ? 'Free' : `₹${cartSummary.platformFee.toFixed(2)}`}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>₹{cartSummary.totalAmount.toFixed(2)}</Text>
          </View>
        </View>

        {requiresPrescription && (
          <View style={styles.prescriptionContainer}>
            <Text style={styles.prescriptionTitle}>Prescription Required</Text>
            <Text style={styles.prescriptionText}>
              Upload a clear image or PDF of your prescription. Max 5MB.
            </Text>
            <TouchableOpacity
              style={styles.chooseFileButton}
              onPress={pickDocument}
              disabled={uploading}>
              {uploading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.chooseFileText}>📸 Choose File or Take Photo</Text>
              )}
            </TouchableOpacity>

            {selectedFile && (
              <View style={{ marginTop: 15, alignItems: 'center' }}>
                {selectedFile.type.includes('pdf') ? (
                  <TouchableOpacity onPress={() => Linking.openURL(selectedFile.uri)}>
                    <Text style={{ color: 'blue', textDecorationLine: 'underline' }}>
                      View PDF: {selectedFile.name}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <Image source={{ uri: selectedFile.uri }} style={{ width: 120, height: 120, borderRadius: 8 }} />
                )}
              </View>
            )}
          </View>
        )}

        <TouchableOpacity
          style={styles.proceedButton}
          onPress={handlePlaceOrder}
          disabled={
            isPaying ||
            isUpdatingQuantity ||
            !deliveryAddress ||
            (requiresPrescription && !isFileUploaded)
          }>
          {isPaying ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.proceedButtonText}>Place Order</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8f8f8' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
    elevation: 2,
  },
  backArrowIcon: { width: 24, height: 24, resizeMode: 'contain' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#333' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { padding: 16, paddingBottom: 20 },
  errorBanner: {
    backgroundColor: '#ffebee',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ef9a9a',
  },
  errorBannerText: { color: '#d32f2f', fontSize: 14, textAlign: 'center' },
  noItemsInCartContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  noItemsInCartText: { fontSize: 18, color: '#555', marginBottom: 20, fontWeight: '600' },
  browseButton: {
    backgroundColor: '#ff6600',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 25,
    elevation: 3,
  },
  browseButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  cartItemCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 3,
  },
  cartItemImage: { width: 80, height: 80, borderRadius: 8, marginRight: 12, resizeMode: 'cover' },
  cartItemDetails: { flex: 1, justifyContent: 'center' },
  cartItemName: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 4 },
  cartItemBrand: { fontSize: 13, color: '#666', marginBottom: 4 },
  cartItemPrice: { fontSize: 15, fontWeight: '700', color: '#ff6600', marginBottom: 8 },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 6,
    alignSelf: 'flex-start',
  },
  quantityButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    marginHorizontal: 5,
  },
  quantityButtonText: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  quantityText: { fontSize: 16, fontWeight: '600', color: '#333', minWidth: 20, textAlign: 'center' },
  deleteIcon: { width: 20, height: 20, resizeMode: 'contain', tintColor: '#999', marginLeft: 10 },
  infoBlock: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 3,
  },
  infoBlockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10,
  },
  infoBlockTitle: { fontSize: 18, fontWeight: '700', color: '#333' },
  infoBlockTitleEdit: { fontSize: 16, fontWeight: '600', color: '#ff6600' },
  infoBlockContent: { flexDirection: 'row', alignItems: 'flex-start' },
  infoBlockIcon: { width: 20, height: 20, tintColor: '#ff6600', marginRight: 10, marginTop: 2 },
  infoBlockText: { flex: 1, fontSize: 14, color: '#555', lineHeight: 20 },
  paymentOptionsContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 3,
  },
  paymentOptionsTitle: { fontSize: 18, fontWeight: '700', color: '#333', marginBottom: 15 },
  paymentOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 10,
    marginBottom: 10,
    backgroundColor: '#fdfdfd',
  },
  selectedOptionCard: { borderColor: '#ff6600', backgroundColor: '#fff7ed', borderWidth: 2 },
  paymentOptionLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ccc',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#ff6600' },
  paymentIcon: { width: 30, height: 30, marginRight: 10, resizeMode: 'contain' },
  paymentOptionText: { fontSize: 16, fontWeight: '600', color: '#333' },
  paymentOptionDescription: { fontSize: 13, color: '#666' },
  mostPopularTag: {
    backgroundColor: '#ff6600',
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 15,
    alignSelf: 'flex-start',
    marginLeft: 10,
  },
  orderInfoContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 3,
  },
  orderInfoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  orderInfoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  orderInfoLabel: { fontSize: 15, color: '#555' },
  orderInfoValue: { fontSize: 15, fontWeight: '600', color: '#333' },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalLabel: { fontSize: 18, fontWeight: '700', color: '#333' },
  totalValue: { fontSize: 18, fontWeight: '700', color: '#ff6600' },
  proceedButton: {
    backgroundColor: '#ff6600',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 20,
    elevation: 5,
  },
  proceedButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  prescriptionContainer: {
    marginTop: 15,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  prescriptionTitle: { fontSize: 16, fontWeight: 'bold', color: '#d9534f', marginBottom: 8, textAlign: 'center' },
  prescriptionText: { fontSize: 14, color: '#555', textAlign: 'center', marginBottom: 12 },
  chooseFileButton: { backgroundColor: 'green', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  chooseFileText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});

export default CheckoutPage;