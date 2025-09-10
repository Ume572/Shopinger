import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Modal, Alert, TextInput, Linking, Platform } from 'react-native';
import { useRoute } from '@react-navigation/native';
import axios from 'axios';
import axiosInstance from '../../utils/AxiosInstance';
import { getUserData } from '../../utils/tokenStorage';

interface ShipRocketResponse {
  success: boolean;
  awb: string;
  shipment_id: number;
  order_id: number;
  courier_name: string;
  rate: number;
  label_url: string;
  pickup: {
    status: string;
    scheduled_date: null | string;
    token_number: null | string;
  };
}

interface OrderItem {
  id: number;
  price: string;
  quantity: number;
  orderItemStatus: string;
  variant: {
    product: {
      name: string;
    };
    images: string[];
  };
  vendor?: {
    name: string;
  };
  attributes: Array<{
    key: string;
    value: string;
  }>;
}

interface Order {
  id: number;
  status: string;
  orderStatus: string;
  createdAt: string;
  paymentMode: string;
  paymentOrderId: string;
  totalAmount: number;
  gst: number;
  discount: number;
  user: {
    name: string;
    email: string;
    phone: string;
  };
  address: {
    houseNo: string;
    street: string;
    city: string;
    district: string;
    pincode: string;
  };
  notes: string;
  orderItems: OrderItem[];
  shipments?: Array<{
    id: number;
    awb: string;
    courierName: string;
    status: string;
    rate: number;
    pickupStatus: string;
    createdAt: string;
    labelUrl: string;
  }>;
}

const OrderDetails = ({ route }) => {
  const { orderId} = route.params;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [shipmentLoading, setShipmentLoading] = useState<Record<number, boolean>>({});
  const [token,setToken]=useState("")
  
  // State for shipping modal
  const [showShippingModal, setShowShippingModal] = useState(false);
  const [shippingDetails, setShippingDetails] = useState({
    height: '',
    length: '',
    breadth: '',
    weight: ''
  });

  useEffect(() => {
    const fetchOrderDetails = async () => {
     const userData = await getUserData();
         try {
      setLoading(true);
      setError(null); // Clear previous errors
      const response = await axiosInstance.get(`vendor/get-order/${orderId}`);
      console.log(
        'Product List Screen response',
        JSON.stringify(response, null, 2),
      );
      // The actual product data is inside response.data.data
      if (
        response.data 
        // response.data.success &&
        // Array.isArray(response.data.data)
      ) {
        setOrder(response.data)
        setToken(userData?.token)
        // setWishlistData(response.data.data);
      } else {
        // setOrder([])
        // setWishlistData([]);
        console.warn('API response data structure unexpected:', response.data);
        setError('No wishlist items found or unexpected data format.');
      }
    }
   catch (err) {
      setError(err);
      console.error('Failed to fetch wishlist:', err);
      Alert.alert('Error', 'Failed to load wishlist. Please try again later.');
    } finally {
      setLoading(false);
    }

    };

    fetchOrderDetails();
  }, [orderId, token]);

const updateOrderItemStatus = async () => {
  if (!selectedStatus || !selectedItemId || !token) return;

  setUpdatingStatus(true);
  setUpdateError(null);

  const requestBody = {
    OrderItemStatus: selectedStatus,
    OrderItemId: selectedItemId,
  };

  // ✅ Print request body
  console.log("Request Body:", requestBody);

  try {
    const response = await axios.put(
      `https://shopinger.co.in/api/vendor/update-order-item-status`,
      requestBody,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/x-www-form-urlencoded', // changed to JSON
        },
      }
    );

    // ✅ Print API response
    console.log("API Response:", response.data);
    setOrder((prevOrder) => ({
      ...prevOrder,
      orderItems: prevOrder.orderItems.map((item) =>
        item.id === selectedItemId
          ? { ...item, orderItemStatus: selectedStatus }
          : item
      ),
    }));

    setSelectedStatus("");
    setSelectedItemId(null);
  } catch (err) {
    console.log("Update Status Error:", err.response?.data?.message || err.message);
    setUpdateError(err.response?.data?.message || err.message);
  } finally {
    setUpdatingStatus(false);
  }
};

const createShipRocketOrder = async () => {
  if (!token) {
    Alert.alert('Error', 'Authentication token is missing.');
    return;
  }

  // Validate shipping details
  if (!shippingDetails.height || !shippingDetails.length || 
      !shippingDetails.breadth || !shippingDetails.weight) {
    Alert.alert('Error', 'Please fill all shipping details');
    return;
  }

  try {
    setShipmentLoading(prev => ({ ...prev, [orderId]: true }))
    
    // Create payload with shipping details
    const payload = {
      height: parseFloat(shippingDetails.height),
      length: parseFloat(shippingDetails.length),
      breadth: parseFloat(shippingDetails.breadth),
      weight: parseFloat(shippingDetails.weight)
    };

    const response = await axios.post(
      `https://shopinger.co.in/api/vendor/one-click-create-shiprocket-order/${orderId}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );
    console.log("respoce Data:::",response)

    if (response?.data?.success) {
      Alert.alert('Success', 'Shipment created successfully');
     
      setShowShippingModal(false); // Close modal on success
  
      // Reset shipping details
      setShippingDetails({
        height: '',
        length: '',
        breadth: '',
        weight: ''
      });
      // Optionally refresh order details
      // fetchOrderDetails();
    } else {
      Alert.alert(
        'Error',
        response?.data?.message || 'Failed to create shipment. Please try again.'
      );
    }
  } catch (error) {
    console.error('Error creating ShipRocket order:', error);
    Alert.alert(
      'Error',
      error?.response?.data?.message || `Failed to create ShipRocket order: ${error.message}`
    );
  } finally {
    // Hide loading state
    setShipmentLoading(prev => ({ ...prev, [orderId]: false }));
  }
};

  const handleStatusChange = (itemId: number, currentStatus: string) => {
    console.log("Selected Item Id:::",itemId)
    setSelectedItemId(itemId);
    setSelectedStatus(currentStatus);
  };

  const statusOptions = ['ORDERED','PROCESSING','DISPATCHED','IN_TRANSIT','OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return { backgroundColor: '#dbeafe', color: '#1e40af' };
      case 'PROCESSING':
        return { backgroundColor: '#fef3c7', color: '#92400e' };
      case 'SHIPPED':
        return { backgroundColor: '#e0e7ff', color: '#4338ca' };
      case 'DELIVERED':
        return { backgroundColor: '#dcfce7', color: '#166534' };
      case 'SUCCESS':
        return { backgroundColor: '#f3e8ff', color: '#6b21a8' };
      case 'CANCELLED':
        return { backgroundColor: '#fee2e2', color: '#991b1b' };
      case 'RETURNED':
        return { backgroundColor: '#ffedd5', color: '#9a3412' };
      default:
        return { backgroundColor: '#f3f4f6', color: '#374151' };
    }
  };

  
const handleDownloadPress = async (shipment) => {
  try {
    if (!shipment.labelUrl) {
      Alert.alert('Error', 'No download URL available');
      return;
    }

    let urlToOpen = shipment.labelUrl;
    
    if (urlToOpen.toLowerCase().endsWith('.pdf')) {
      // Force Google Viewer to display instead of download
      urlToOpen = `https://docs.google.com/viewer?embedded=true&url=${encodeURIComponent(urlToOpen)}`;
    }
    
    const supported = await Linking.canOpenURL(urlToOpen);
    if (supported) {
      await Linking.openURL(urlToOpen);
    } else {
      Alert.alert('Error', 'Cannot open this file');
    }
  } catch (error) {
    Alert.alert('Error', 'Failed to open the file');
    console.error('Download error:', error);
  }
}

console.log("Order Details:::",order?.shipments?.length)



  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Order not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, getStatusColor(order.status)]}>
            <Text style={[styles.statusText, { color: getStatusColor(order.status).color }]}>
              {order.status}
            </Text>
          </View>
          <View style={[styles.statusBadge, getStatusColor(order.orderStatus)]}>
            <Text style={[styles.statusText, { color: getStatusColor(order.orderStatus).color }]}>
              {order.orderStatus}
            </Text>
          </View>
        </View>
      </View>

      {/* Update Status Modal */}
      <Modal
        visible={!!selectedItemId}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Update Order Item Status</Text>

            {updateError && (
              <View style={styles.errorAlert}>
                <Text style={styles.errorAlertText}>{updateError}</Text>
              </View>
            )}

            <View style={styles.formGroup}>
              <Text style={styles.label}>Select Status</Text>
              <View style={styles.selectContainer}>
                {statusOptions.map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.optionButton,
                      selectedStatus === option && styles.optionButtonSelected,
                    ]}
                    onPress={() => setSelectedStatus(option)}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        selectedStatus === option && styles.optionTextSelected,
                      ]}
                    >
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setSelectedItemId(null);
                  setSelectedStatus('');
                }}
                disabled={updatingStatus}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.updateButton}
                onPress={updateOrderItemStatus}
                disabled={updatingStatus}
              >
                <Text style={styles.updateButtonText}>
                  {updatingStatus ? 'Updating...' : 'Update Status'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Shipping Details Modal */}
      <Modal
        visible={showShippingModal}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Enter Shipping Details</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Height (cm)</Text>
              <TextInput
                style={styles.input}
                value={shippingDetails.height}
                onChangeText={(text) => setShippingDetails({...shippingDetails, height: text})}
                keyboardType="numeric"
                placeholder="Enter height"
              />
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Length (cm)</Text>
              <TextInput
                style={styles.input}
                value={shippingDetails.length}
                onChangeText={(text) => setShippingDetails({...shippingDetails, length: text})}
                keyboardType="numeric"
                placeholder="Enter length"
              />
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Breadth (cm)</Text>
              <TextInput
                style={styles.input}
                value={shippingDetails.breadth}
                onChangeText={(text) => setShippingDetails({...shippingDetails, breadth: text})}
                keyboardType="numeric"
                placeholder="Enter breadth"
              />
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Weight (g)</Text>
              <TextInput
                style={styles.input}
                value={shippingDetails.weight}
                onChangeText={(text) => setShippingDetails({...shippingDetails, weight: text})}
                keyboardType="numeric"
                placeholder="Enter weight"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowShippingModal(false);
                  // Reset shipping details on cancel
                  setShippingDetails({
                    height: '',
                    length: '',
                    breadth: '',
                    weight: ''
                  });
                }}
                disabled={shipmentLoading[orderId]}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.updateButton}
                onPress={createShipRocketOrder}
                disabled={shipmentLoading[orderId]}
              >
                <Text style={styles.updateButtonText}>
                  {shipmentLoading[orderId] ? 'Processing...' : 'Submit'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Order Summary Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardHeaderTitle}>Order #{order.id}</Text>
          <Text style={styles.cardHeaderSubtitle}>
            Placed on {formatDate(order.createdAt)}
          </Text>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.infoGroup}>
            <Text style={styles.infoLabel}>PAYMENT METHOD</Text>
            <Text style={styles.infoValue}>{order.paymentMode.toUpperCase()}</Text>
            <Text style={styles.infoNote}>ID: {order.paymentOrderId}</Text>
          </View>

          <View style={styles.infoGroup}>
            <Text style={styles.infoLabel}>ORDER TOTAL</Text>
            <Text style={styles.infoValue}>₹{order.totalAmount}</Text>
            <View style={styles.priceDetails}>
              {/* <Text style={styles.infoNote}>GST: ₹{order.gst}</Text>
              <Text style={styles.infoNote}>Discount: ₹{order.discount}</Text> */}
            </View>
          </View>

          <View style={styles.infoGroup}>
            <Text style={styles.infoLabel}>CUSTOMER</Text>
            <Text style={styles.infoValue}>{order.user.name}</Text>
            <Text style={styles.infoNote}>{order.user.email}</Text>
            <Text style={styles.infoNote}>{order.user.phone}</Text>
          </View>
        </View>
      </View>

      {/* Shipping and Billing */}
      <View style={styles.grid}>
        <View style={styles.addressCard}>
          <Text style={styles.sectionTitle}>Shipping Address</Text>
          <View style={styles.addressContent}>
            <Text style={styles.addressName}>{order.user.name}</Text>
            <Text style={styles.addressText}>
              {order.address.houseNo}, {order.address.street}
            </Text>
            <Text style={styles.addressText}>
              {order.address.city}, {order.address.district}
            </Text>
            <Text style={styles.addressText}>PIN: {order.address.pincode}</Text>
            {order.notes && (
              <View style={styles.notesContainer}>
                <Text style={styles.notesLabel}>DELIVERY NOTES</Text>
                <Text style={styles.notesText}>"{order.notes}"</Text>
              </View>
            )}
          </View>
        </View>

        {/* Shipment Details or Ship Now Button */}
        {order.shipments && order.shipments.length > 0 ? (
          <View style={styles.shipmentCard}>
            <Text style={styles.sectionTitle}>Shipment Details</Text>
            {order.shipments.map((shipment) => (
              <View key={shipment.id} style={styles.shipmentItem}>
                <View style={styles.shipmentInfo}>
                  <Text style={styles.shipmentText}>
                    <Text style={styles.shipmentLabel}>AWB:</Text> {shipment.awb}
                  </Text>
                  <Text style={styles.shipmentText}>
                    <Text style={styles.shipmentLabel}>Courier:</Text> {shipment.courierName}
                  </Text>
                  <Text style={styles.shipmentText}>
                    <Text style={styles.shipmentLabel}>Status:</Text> {shipment.status}
                  </Text>
                  <TouchableOpacity onPress={()=>{
                    handleDownloadPress(shipment)
                  }}>
                  <Text style={styles.shipmentText}>
                    <Text style={styles.shipmentLabel}>labelUrl:</Text> {shipment.labelUrl}
                  </Text>
                  </TouchableOpacity>
                  <Text style={styles.shipmentText}>
                    <Text style={styles.shipmentLabel}>Rate:</Text> ₹{shipment.rate}
                  </Text>
                  <Text style={styles.shipmentText}>
                    <Text style={styles.shipmentLabel}>Pickup Status:</Text> {shipment.pickupStatus}
                  </Text>
                  <Text style={styles.shipmentText}>
                    <Text style={styles.shipmentLabel}>Created:</Text> {formatDate(shipment.createdAt)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
         null
        )}
      </View>

      {/* Shipping Section */}
      {order?.shipments?.length==0 &&<View style={styles.itemsCard}>
        <Text style={styles.sectionTitle}>Shipping</Text>
        <TouchableOpacity 
          onPress={() => {
            setShowShippingModal(true);
          }}
          style={{
            alignSelf:"center",
            padding:10,
            borderRadius:10,
            backgroundColor:"#3b82f6"
          }}>
          <Text style={{
            color:"white"
          }}>Ship Now</Text>
        </TouchableOpacity>
        
      </View>}

      {/* Order Items */}
      <View style={styles.itemsCard}>
        <Text style={styles.sectionTitle}>Order Items</Text>
        {order.orderItems.map((item) => (
          <View key={item.id} style={styles.orderItem}>
            <View style={styles.itemImageContainer}>
              <Image
                source={{ uri: `${"https://shopinger.co.in"}${item.variant.images[0]}` }}
                style={styles.itemImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.itemDetails}>
              <View style={styles.itemHeader}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.variant.product.name}</Text>
                  {item.vendor && (
                    <Text style={styles.itemVendor}>Vendor: {item.vendor.name}</Text>
                  )}
                  {item.attributes.map((attr, idx) => (
                    <Text key={idx} style={styles.itemAttribute}>
                      {attr.key}: {attr.value}
                    </Text>
                  ))}
                </View>

                <View style={styles.itemPricing}>
                  <Text style={styles.itemPrice}>₹{item.price}</Text>
                  <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
                  <Text style={styles.itemTotal}>
                    Total: ₹{(parseFloat(item.price) * item.quantity).toFixed(2)}
                  </Text>
                </View>
              </View>

              <View style={styles.itemFooter}>
                <View style={[styles.statusBadge, getStatusColor(item.orderItemStatus)]}>
                  <Text style={[styles.statusText, { color: getStatusColor(item.orderItemStatus).color }]}>
                    {item.orderItemStatus}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.updateStatusButton}
                  onPress={() => handleStatusChange(item.id, item.orderItemStatus)}
                >
                  <Text style={styles.updateStatusButtonText}>Update Status</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Timeline */}
      <View style={styles.timelineCard}>
        <Text style={styles.sectionTitle}>Order Timeline</Text>
        <View style={styles.timelineContainer}>
          <View style={styles.timelineItem}>
            <View style={styles.timelineDot} />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineTitle}>Order Confirmed</Text>
              <Text style={styles.timelineDescription}>Your order has been confirmed</Text>
              <Text style={styles.timelineDate}>{formatDate(order.createdAt)}</Text>
            </View>
          </View>

          <View style={styles.timelineItem}>
            <View style={[styles.timelineDot, { backgroundColor: '#10b981' }]} />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineTitle}>Payment Received</Text>
              <Text style={styles.timelineDescription}>
                Payment successful via {order.paymentMode}
              </Text>
              <Text style={styles.timelineDate}>{formatDate(order.createdAt)}</Text>
            </View>
          </View>

          {order.orderItems.some((item) => item.orderItemStatus === 'DELIVERED') && (
            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, { backgroundColor: '#8b5cf6' }]} />
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitle}>Items Delivered</Text>
                <Text style={styles.timelineDescription}>
                  Your items have been delivered
                </Text>
                <Text style={styles.timelineDate}>
                  {formatDate(
                    order.orderItems.find((item) => item.orderItemStatus === 'DELIVERED')
                      ?.updatedAt || new Date().toString()
                  )}
                </Text>
              </View>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 16,
    marginTop:25
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 20,
    width: '90%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1e293b',
  },
  errorAlert: {
    backgroundColor: '#fee2e2',
    padding: 10,
    borderRadius: 4,
    marginBottom: 16,
  },
  errorAlertText: {
    color: '#b91c1c',
    fontSize: 14,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 6,
    padding: 10,
    fontSize: 16,
  },
  selectContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  optionButtonSelected: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  optionText: {
    fontSize: 14,
    color: '#64748b',
  },
  optionTextSelected: {
    color: 'white',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#e2e8f0',
  },
  cancelButtonText: {
    color: '#64748b',
    fontWeight: '500',
  },
  updateButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#3b82f6',
  },
  updateButtonText: {
    color: 'white',
    fontWeight: '500',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
  },
  cardHeader: {
    backgroundColor: '#1e293b',
    padding: 16,
  },
  cardHeaderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  cardHeaderSubtitle: {
    fontSize: 14,
    color: '#e2e8f0',
    marginTop: 4,
  },
  cardBody: {
    padding: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
  },
  infoGroup: {
    flex: 1,
    minWidth: 120,
  },
  infoLabel: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  infoNote: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  priceDetails: {
    flexDirection: 'row',
    gap: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 16,
  },
  addressCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flex: 1,
    minWidth: '100%',
    elevation: 2,
  },
  shipmentCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flex: 1,
    minWidth: '100%',
    elevation: 2,
  },
  shipNowCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flex: 1,
    minWidth: '100%',
    elevation: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingBottom: 8,
  },
  addressContent: {
    marginTop: 8,
  },
  addressName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 2,
  },
  notesContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  notesLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  notesText: {
    fontSize: 14,
    color: '#64748b',
    fontStyle: 'italic',
    marginTop: 4,
  },
  shipmentItem: {
    marginBottom: 16,
  },
  shipmentInfo: {
    marginBottom: 8,
  },
  shipmentText: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
  },
  shipmentLabel: {
    fontWeight: '600',
    color: '#1e293b',
  },
  shipNowButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
  },
  shipNowButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  itemsCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  orderItem: {
    flexDirection: 'row',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  itemImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    overflow: 'hidden',
    marginRight: 16,
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  itemDetails: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  itemVendor: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 2,
  },
  itemAttribute: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 2,
  },
  itemPricing: {
    alignItems: 'flex-end',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 2,
  },
  itemQuantity: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 2,
  },
  itemTotal: {
    fontSize: 12,
    color: '#64748b',
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  updateStatusButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  updateStatusButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  timelineCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  timelineContainer: {
    paddingLeft: 16,
  },
  timelineItem: {
    marginBottom: 24,
    flexDirection: 'row',
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#3b82f6',
    marginRight: 16,
    marginTop: 4,
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  timelineDescription: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
  },
  timelineDate: {
    fontSize: 12,
    color: '#94a3b8',
  },
});

export default OrderDetails;