import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  FlatList,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import axiosInstance from '../../utils/AxiosInstance';
// import RazorpayCheckout from 'react-native-razorpay';

// import axiosInstance from '../utils/AxiosInstance';
// import {getUserData} from '../utils/tokenStorage';

const CURRENT_USER_ID = 'your_actual_user_id_here';

const {width} = Dimensions.get('window');

const IMAGE_BASE_URL = 'https://shopinger.co.in';
const STATIC_CART_ITEMS_DATA = [
  {
    id: '1',
    image: require('../../../assets/wishlist/shirt.png'),
    productName: "Men's Tie-Dye T-Shirt (Static)",
    brand: 'Nike Sportswear (Static)',
    sellingPrice: '45.00',
    quantity: 1,
  },
  {
    id: '2',
    image: require('../../../assets/wishlist/jacket.png'),
    productName: "Men's Jacket (Static)",
    brand: 'Adidas Originals (Static)',
    sellingPrice: '60.00',
    quantity: 1,
  },
];


const Orders = ({navigation}) => {
  const [cartItemsToDisplay, setCartItemsToDisplay] = useState([]);
  const [cartSummary, setCartSummary] = useState({
    subtotal: 0,
    platformFee: 0,
    gst: 0,
    deliveryFee: 0,
    totalAmount: 0,
  });
  const [deliveryAddress, setDeliveryAddress] = useState(null);
  const [loadingCart, setLoadingCart] = useState(true);
  // const [loadingAddress, setLoadingAddress] = useState(true);
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState(null);
  const [isUpdatingQuantity, setIsUpdatingQuantity] = useState(false);
  const [selectedPaymentMode, setSelectedPaymentMode] = useState('razorpay');



  const fetchCartData = useCallback(async (showLoading = true) => {
    
    if (showLoading) {
      setLoadingCart(true);
    }
    setError(null);
    console.log('Fetching cart data...');
    try {
      const response = await axiosInstance.get('/vendor/get-all-orders');
      console.log(
        'API Response Data for verndor order:',
        JSON.stringify(response.data, null, 2),
      );

      if (response.data) {
        const apiCartData = response.data;

        if (apiCartData.length>0) {
       
          setCartItemsToDisplay(apiCartData);
        } else {
          setCartItemsToDisplay([]);
        }
      } else {
        setError('Failed to fetch cart data: No data in response.');
        setCartItemsToDisplay([]);
      }
    } catch (e) {
      console.error('Error fetching cart data:', e);
      let errorMessage =
        'Could not load cart items. Please check your network or try again.';
      if (e.response) {
        errorMessage =
          e.response.data?.message || `Server Error: ${e.response.status}`;
      } else if (e.request) {
        errorMessage =
          'Network Error: No response from server. Check your internet connection.';
      } else {
        errorMessage = `Error: ${e.message}`;
      }
      setError(errorMessage);
      setCartItemsToDisplay([]);
    } finally {
      if (showLoading) {
        setLoadingCart(false);
      }
      console.log('Finished fetching cart data.');
    }
  }, []);

 

  useEffect(() => {
    fetchCartData();
  }, [fetchCartData,]);

  if (loadingCart) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#ff6600" />
          <Text style={{marginTop: 10}}>Loading cart and address...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // If cart is empty after loading, display "No items" message and "Continue Shopping" button.
  if (cartItemsToDisplay.length === 0 && !loadingCart) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Image
              source={{
                uri: 'https://placehold.co/24x24/000000/FFFFFF?text=%3C',
              }}
              style={styles.backArrowIcon}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Orders</Text>
          <View style={{width: 24}} />
        </View>
        <View style={styles.noItemsInCartContainer}>
          <Text style={styles.noItemsInCartText}>Your cart is empty!</Text>
          {/* <TouchableOpacity
            style={styles.browseButton}
            onPress={() => navigation.goBack()}>
            <Text style={styles.browseButtonText}>🛒 Shop Now</Text>
          </TouchableOpacity> */}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={{
              uri: 'https://placehold.co/24x24/000000/FFFFFF?text=%3C',
            }}
            style={styles.backArrowIcon}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Orders</Text>
        <View style={{width: 24}} />
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        >
          <FlatList 
          data={cartItemsToDisplay}
          renderItem={({item})=>{
            console.log("Item::::::of Product::",item)
            return(
                <TouchableOpacity 
                onPress={()=>{navigation.navigate("OrderDetails",{orderId:item?.id})}}
                style={styles.orderInfoContainer}>
                 <Text style={styles.orderInfoTitle}>Order Info</Text>
                   <View style={styles.orderInfoRow}>
                 <Text style={styles.orderInfoLabel}>Order Id</Text>
                 <Text style={styles.orderInfoValue}>
                 {item?.id}
               </Text>
              </View>

            <View style={styles.orderInfoRow}>
                 <Text style={styles.orderInfoLabel}>Customer</Text>
                 <Text style={styles.orderInfoValue}>
                 {item?.user?.name}
               </Text>
              </View>
                 <View style={styles.orderInfoRow}>
                 <Text style={styles.orderInfoLabel}>Total Amount</Text>
                 <Text style={styles.orderInfoValue}>
                 ₹{item?.totalAmount}
               </Text>
              </View>

                <View style={styles.orderInfoRow}>
                 <Text style={styles.orderInfoLabel}>Item</Text>
                 <Text style={styles.orderInfoValue}>
                 {item?.orderItems?.length}
               </Text>
              </View>
              <View style={styles.orderInfoRow}>
               <Text style={styles.orderInfoLabel}>Payment</Text>
                <Text style={styles.orderInfoValue}>
                 {item?.paymentMode}
                </Text>
             </View>
             <View style={styles.orderInfoRow}>
              <Text style={styles.orderInfoLabel}>Status</Text>
               <Text style={styles.orderInfoValue}>
              {item?.status}
              </Text>
             </View> 
                </TouchableOpacity>
            )
          }}
          />
       

        

        <View style={{height: 40}} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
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
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 1.5,
  },
  backArrowIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
  },
  container: {
    padding: 16,
    paddingBottom: 20, // Add some padding at the bottom
  },
  errorBanner: {
    backgroundColor: '#ffebee',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ef9a9a',
  },
  errorBannerText: {
    color: '#d32f2f',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
  noItemsInCartContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  noItemsInCartText: {
    fontSize: 18,
    color: '#555',
    marginBottom: 20,
    fontWeight: '600',
  },
  browseButton: {
    backgroundColor: '#ff6600',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 25,
    elevation: 3,
    shadowColor: '#ff6600',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  browseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cartItemCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 3,
  },
  cartItemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
    resizeMode: 'cover',
  },
  cartItemDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  cartItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  cartItemBrand: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  cartItemPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ff6600',
    marginBottom: 8,
  },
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
  quantityButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  quantityText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    minWidth: 20,
    textAlign: 'center',
  },
  deleteIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
    tintColor: '#999',
    marginLeft: 10,
  },
  infoBlock: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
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
  infoBlockTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  infoBlockTitleEdit: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ff6600',
  },
  infoBlockContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoBlockIcon: {
    width: 20,
    height: 20,
    tintColor: '#ff6600',
    marginRight: 10,
    marginTop: 2, // Align icon with text
    resizeMode: 'contain',
  },
  infoBlockText: {
    flex: 1,
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  paymentOptionsContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 3,
  },
  paymentOptionsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 15,
  },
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
  selectedOptionCard: {
    borderColor: '#ff6600',
    backgroundColor: '#fff7ed',
    borderWidth: 2,
  },
  paymentOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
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
  radioButtonSelected: {
    borderColor: '#ff6600',
    backgroundColor: '#fff',
  },
  paymentIcon: {
    width: 30,
    height: 30,
    marginRight: 10,
    resizeMode: 'contain',
  },
  paymentOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  paymentOptionDescription: {
    fontSize: 13,
    color: '#666',
  },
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
  codOptionCard: {
    // Add any specific styles for COD if needed
  },
  orderInfoContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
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
  orderInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  orderInfoLabel: {
    fontSize: 15,
    color: '#555',
  },
  orderInfoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ff6600',
  },
  proceedButton: {
    backgroundColor: '#ff6600',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 20,
    elevation: 5,
    shadowColor: '#ff6600',
    shadowOffset: {width: 0, height: 5},
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  proceedButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default Orders;

