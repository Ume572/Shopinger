import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  FlatList,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import Heart from 'react-native-vector-icons/Fontisto';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import axiosInstance from '../utils/AxiosInstance';
import RenderHtml from 'react-native-render-html';
// import HTMLView from 'react-native-htmlview';

const { width, height } = Dimensions.get('window');

// Helper function to calculate review statistics
const calculateReviewStats = reviews => {
  if (!reviews || reviews.length === 0) {
    return {
      averageRating: '0.0',
      totalReviews: 0,
      starDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    };
  }

  let totalStarsSum = 0;
  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  reviews.forEach(review => {
    totalStarsSum += review.stars;
    if (review.stars >= 1 && review.stars <= 5) {
      distribution[review.stars]++;
    }
  });

  const averageRating = (totalStarsSum / reviews.length).toFixed(1);
  const totalReviews = reviews.length;

  return { averageRating, totalReviews, starDistribution: distribution };
};

const ProductDetailsScreen = ({ navigation, route }) => {


  // heart wishlist
  const [isWishlisted, setIsWishlisted] = useState(false);

//   const [isWishlisted, setIsWishlisted] = useState(
//   product?.isWishlisted || false
// );

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [productData, setProductData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedAttributes, setSelectedAttributes] = useState({});
  const [relatedProduct, setRelatedProduct] = useState([]);
  const [imageToDispaly, setImageToDisplay] = useState([]);
  const [varients, setVarients] = useState([]);
  const [selectVarient, setSelectVarient] = useState({});
  const [pincode, setPincode] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  const [vendorName, setVendorName] = useState('');
  const [pickupPinCode, setPickupPinCode] = useState('');

  // States for dynamic review data
  const [averageRating, setAverageRating] = useState('0.0');
  const [totalReviewsCount, setTotalReviewsCount] = useState(0);
  const [starDistribution, setStarDistribution] = useState({
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  });

  const { productSlug } = route.params;


const handleToggleWishlist = async () => {
  try {
    const response = await axiosInstance.post('/web/add-to-wishlist', {
      productId: productData?.id,
    });

    if (response.data.success) {
      setIsWishlisted(prev => !prev);
      Alert.alert(
        'Success',
        `Product ${isWishlisted ? 'removed from' : 'added to'} wishlist!`
      );
    } else {
      Alert.alert('Error', response.data.message || 'Failed to update wishlist.');
    }
  } catch (error) {
    console.error('Error toggling wishlist:', error);
    Alert.alert('Error', 'Could not update wishlist. Please try again.');
  }
};


       
  const fetchProductDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get(
        `web/get-products/${productSlug}`,
      );
      setRelatedProduct(response.data.data.relatedProducts);
      if (
        response.data.success &&
        response.data.data &&
        response.data.data.product
      ) {
        const fetchedProduct = response.data.data.product;

        setProductData(fetchedProduct);
        setSelectedAttributes(fetchedProduct?.variants[0]);
        setSelectedVariant(fetchedProduct?.variants[0].sku);
        setVendorName(fetchedProduct?.vendor?.name || 'Unknown Vendor');
        setPickupPinCode(fetchedProduct?.vendor?.pickup_pin_code || '');
        setSelectVarient(fetchedProduct?.variants[0]?.attributes[0]);
        setImageToDisplay(fetchedProduct?.variants[0].images);
      } else {
        setError('Product data not found or API response indicates failure.');
      }
    } catch (e) {
      console.error('Failed to fetch product details:', e);
      if (e.response) {
        setError(
          `Server error: ${e.response.status} - ${e.response.data?.message || 'Unknown error'
          }`,
        );
      } else if (e.request) {
        setError(
          'No response from server. Please check your internet connection.',
        );
      } else {
        setError(`Error: ${e.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetails();
  }, [productSlug]);

  // Effect to calculate and set review statistics when productData changes
  useEffect(() => {
    if (productData && productData.ProductReview) {
      const { averageRating, totalReviews, starDistribution } =
        calculateReviewStats(productData.ProductReview);
      setAverageRating(averageRating);
      setTotalReviewsCount(totalReviews);
      setStarDistribution(starDistribution);
    } else {
      // Reset if no reviews or productData
      setAverageRating('0.0');
      setTotalReviewsCount(0);
      setStarDistribution({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
    }
  }, [productData]);

  const onScroll = event => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const index = Math.floor(event.nativeEvent.contentOffset.x / slideSize);
    setActiveImageIndex(index);
  };

  const handleAddToCart = async text => {
    if (!selectedVariant) {
      Alert.alert('Error', 'Please select a product variant first.');
      return;
    }

    try {
      const payload = {
        variantId: selectedAttributes?.id,
        quantity: 1,
        attributes: {
          [selectVarient?.key]: selectVarient?.value,
        },
      };

      const response = await axiosInstance.post('/web/add-to-cart', payload);

      if (response.status === 200) {
        if (text === 'Add to cart') {
          Alert.alert('Success', 'Product added to cart!', [
            {
              text: 'OK',
              onPress: () => {
                navigation.navigate('CheckoutProduct'); // Ab yaha navigate karega
              },
            },
          ]);
        }
        if (text === 'Buy Now') {
          navigation.navigate('CheckoutProduct');
        }
      }
    } catch (error) {
      console.error('Error adding product to cart:', error);
      Alert.alert('Error', 'please select Attribute and varient');
    }
  };

  // Function to check product availability
  const checkAvailability = async () => {
    console.log("Pickup Pin Code:", pickupPinCode);
    console.log("Delivery Pin Code:", pincode);

    if (!pincode) {
      Alert.alert('Error', 'Please enter a pincode');
      return;
    }

    setCheckingAvailability(true);
    try {
      // Simulate API call with timeout
      const response = await axiosInstance.post('web/check-delivery-availability', {
        pickup_postcode: pickupPinCode,
        delivery_postcode: pincode
      });
      console.log("Responce of Check availability:::", response)
      setTimeout(() => {
        // Mock response - in real app, replace with actual API call
        if (response.data?.success === true) {
          setAvailabilityStatus({
            available: true,
            message: `Delivery available to ${pincode}`,
            deliveryDate: 'Within 3-5 business days',
            pickupLocation: pickupPinCode
          });
        } else {
          setAvailabilityStatus({
            available: false,
            message: 'Delivery not available to this pincode',
            pickupLocation: pickupPinCode
          });
        }
        setCheckingAvailability(false);
      }, 1500);
    } catch (error) {
      console.error('Error checking availability:', error);
      setAvailabilityStatus({
        available: false,
        message: 'Error checking availability. Please try again.',
      });
      setCheckingAvailability(false);
    }
  };

  // Helper to render stars based on a number
  const renderStars = numStars => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Text key={i} style={styles.starEmoji}>
          {i < numStars ? '⭐' : '☆'}
        </Text>,
      );
    }
    return <View style={styles.starsContainer}>{stars}</View>;
  };

  const renderReviewCard = ({ item }) => {
    const reviewDate = new Date(item.createdAt).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });



// wishlist


//     const handleToggleWishlist = async () => {
//   try {
//     const response = await axiosInstance.post('/web/add-to-wishlist', {
//       productId: product.id,
//     });

//     if (response.data.success) {
//       setIsWishlisted(prev => !prev);
//       Alert.alert(
//         'Success',
//         `Product ${isWishlisted ? 'removed from' : 'added to'} wishlist!`
//       );
//     } else {
//       Alert.alert('Error', response.data.message || 'Failed to update wishlist.');
//     }
//   } catch (error) {
//     console.error('Error toggling wishlist:', error);
//     Alert.alert('Error', 'Could not update wishlist. Please try again.');
//   }
// };

    return (
      <View style={styles.reviewCard}>
        <View style={styles.reviewHeader}>
          {/* <Image
            source={require('../../assets/images/user1.png')}
            style={styles.reviewAvatar}
          /> */}

          <Feather
            size={30}
            name="user"
            color="black"
            style={{ right: 3, bottom: 1 }}
          />
          <View style={styles.reviewInfo}>
            <Text style={styles.reviewerName}>
              {item.user.name || 'Anonymous'}
            </Text>
            <Text style={styles.reviewDate}>{reviewDate}</Text>
          </View>
          <View style={styles.reviewRatingContainer}>
            <Text style={styles.reviewRating}>{item.stars.toFixed(1)}</Text>
            <Image
              source={{
                uri: 'https://placehold.co/14x14/FFD700/000000?text=%E2%98%85',
              }}
              style={styles.reviewStarIcon}
            />
          </View>
        </View>
        {renderStars(item.stars)}
        <Text style={styles.reviewText}>{item.comment}</Text>
        {/* <View style={styles.reviewActions}>
          <TouchableOpacity style={styles.reviewActionButton}>
            <Text style={styles.reviewActionText}>👍 Helpful (0)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.reviewActionButton}>
            <Text style={styles.reviewActionText}>Report</Text>
          </TouchableOpacity>
        </View> */}
      </View>
    );
  };

  const renderSimilarProductCard = ({ item }) => (
    <TouchableOpacity
      onPress={() => {
        navigation.navigate('ProductDetails', { productSlug: item?.slug });
      }}
      style={styles.similarProductCard}>
      <Image
        source={{ uri: `https://shopinger.co.in${item.image}` }}
        style={styles.similarProductImage}
      />
      <Text numberOfLines={1} style={styles.similarProductDescription}>
        {item.name}
      </Text>
      <View style={styles.similarProductPriceContainer}>
        <Text style={styles.similarProductPrice}>{item.price}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#ff6600" />
          <Text style={{ marginTop: 10 }}>Loading product details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !productData) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {error || 'No product data available.'}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={fetchProductDetails}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleAttributeSelection = (key, value) => {
    setSelectedAttributes(value);
    setVarients(value?.attributes);
    if (value) {
      setSelectedVariant(value?.sku);
      setSelectVarient(value?.attributes[0]);
    } else {
      setSelectedVariant(null);
      Alert.alert(
        'Selection Mismatch',
        'This combination of attributes is not available for this product.',
      );
    }
  };

  const handleVarientSelection = (key, value) => {
    if (value) {
      setSelectVarient(value);
    } else {
      setSelectedVariant(null);
      Alert.alert(
        'Selection Mismatch',
        'This combination of attributes is not available for this product.',
      );
    }
  };

  const price = selectedVariant ? selectedVariant.price : 'N/A';
  const sellingPrice = selectedVariant ? selectedVariant.sellingprice : 'N/A';
  console.log("Price Varient:::",selectedAttributes?.price,selectedAttributes?.sellingprice)
  // selectedAttributes?.sellingprice
  function calculateDiscountPercentage(price, sellingPrice) {
  if (price <= 0) {
    return 0; // avoid division by zero
  }
  let discount = price - sellingPrice;
  let percentage = (discount / price) * 100;
  return percentage.toFixed(2); // return with 2 decimal places
}

  let discountPercentage = '0% Off';
  if (
    price !== 'N/A' &&
    sellingPrice !== 'N/A' &&
    !isNaN(parseFloat(price)) &&
    !isNaN(parseFloat(sellingPrice))
  ) {
    const originalPriceNum = parseFloat(sellingPrice);
    const discountedPriceNum = parseFloat(price);
    if (originalPriceNum > 0) {
      discountPercentage = `${Math.round(
        ((originalPriceNum - discountedPriceNum) / originalPriceNum) * 100,
      )}% Off!`;
    }
  }

  const cleanDescription = productData.description
 
    ? productData.description.replace(/\\r\\n/g, '\n').trim()
    : 'No description available.';

    console.log("Clean Discription:::",cleanDescription)

  const stripHtmlTags = html => {
    console.log("Discription Data:::",html)
    return html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>|<\/li>|<\/h3>/gi, '\n')
      .replace(/<li>/gi, '• ')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&');
  };

   const htmlContentStyle = {
    body: {
      fontSize: 14,
      color: '#555',
      lineHeight: 20,
      width:"100%"
    },
    h3: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#333',
      marginTop: 15,
      marginBottom: 10,
    },
    table: {
      borderWidth: 1,
      borderColor: '#ddd',
      borderRadius: 5,
      marginVertical: 10,
      width: '100%',
    },
    th: {
      backgroundColor: '#f5f5f5',
      padding: 8,
      fontWeight: 'bold',
      width:"40%",
      borderBottomWidth: 1,
      borderBottomColor: '#ddd',
    },
    td: {
      padding: 8,
      width:"60%",
      borderBottomWidth: 1,
      borderBottomColor: '#eee',
    },
    tr: {
      flexDirection: 'row',
      width:"84%"
    },
    p: {
      marginBottom: 10,
      // width:"50%"
    },
    li: {
      // marginBottom: 5,
      // width:"90%"
    },
  };


  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView showsVerticalScrollIndicator={false} style={styles.container}>
        {/* Product Image Carousel */}
        <View style={styles.imageCarouselContainer}>
          <TouchableOpacity
            onPress={() => {
              navigation.goBack();
            }}
            style={{
              height: 20,
              width: 20,
              alignItems: 'center',
              marginLeft: 20,
            }}>
            <Image
              source={require('../../assets/images/backIcon.png')}
              style={{
                height: 15,
                width: 20,
                tintColor: 'black',
                resizeMode: 'contain',
              }}
            />
          </TouchableOpacity>

          {/* Wishlist Heart Button */}

           {/* ❤️ Heart icon overlay */}
  <TouchableOpacity
    style={styles.wishlistButton}
    onPress={handleToggleWishlist}>
    <Heart
      name={isWishlisted ? 'heart' : 'heart-alt'}
      size={20}
      color={isWishlisted ? 'red' : '#888'}
    />
  </TouchableOpacity>
  {/* <TouchableOpacity
    onPress={handleToggleWishlist}
    style={{
      position: 'absolute',
      top: 10,
      right: 10,
      zIndex: 2,
      backgroundColor: 'white',
      borderRadius: 20,
      padding: 6,
    }}>
    <Heart
      name={isWishlisted ? 'heart' : 'heart-alt'}
      size={22}
      color={isWishlisted ? 'red' : 'gray'}
    />
  </TouchableOpacity> */}
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={16}>
            {imageToDispaly.map((img, index) => (
              <Image
                key={index}
                source={{ uri: `https://shopinger.co.in/${img}` }}
                style={styles.carouselImage}
              />
            ))}
          </ScrollView>
          <View style={styles.paginationDots}>
            {imageToDispaly.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.paginationDot,
                  index === activeImageIndex && styles.activePaginationDot,
                ]}
              />
            ))}
          </View>
        </View>

        {/* Product Details Section */}
        <View style={styles.detailsSection}>
          {/* Color Selection */}
          {productData?.variants.length > 0 && (
            <View style={{ marginBottom: 10 }}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.sizeOptionsContainer}>
                {productData?.variants?.map((color, index) => {
                  return (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.colorButton,
                        selectedAttributes.sku === color?.sku &&
                        styles.selectedColorButton,
                      ]}
                      onPress={() => handleAttributeSelection('sku', color)}>
                      <Text
                        style={[
                          styles.colorButtonText,
                          selectedAttributes.sku === color?.sku &&
                          styles.selectedColorButtonText,
                        ]}>
                        {color?.sku}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Size Selection */}
          {selectedAttributes?.attributes?.length > 0 && (
            <View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.sizeOptionsContainer}>
                {selectedAttributes?.attributes?.map((size, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.sizeButton,
                      selectVarient?.value === size?.value &&
                      styles.selectedSizeButton,
                    ]}
                    onPress={() => handleVarientSelection('size', size)}>
                    <Text
                      style={[
                        styles.sizeButtonText,
                        selectVarient?.value === size?.value &&
                        styles.selectedSizeButtonText,
                      ]}>
                      {`${size?.key}:${size?.value}`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          <Text style={styles.productName}>{productData.name}</Text>
          <View style={styles.priceRatingRow}>
            <Text style={styles.originalPrice}>
              ₹{selectedAttributes?.price}
            </Text>
            <Text style={styles.discountedPrice}>
              ₹{selectedAttributes?.sellingprice}
            </Text>
            <Text style={styles.discountPercentage}>{calculateDiscountPercentage(selectedAttributes?.price,selectedAttributes?.sellingprice)}% Off</Text>
          </View>
          <View style={styles.ratingRow}>
            <Image
              source={{
                uri: 'https://placehold.co/16x16/FFD700/000000?text=%E2%98%85',
              }}
              style={styles.starIcon}
            />
            <Text style={styles.productRating}>{averageRating}</Text>
            <Text style={styles.productReviewCount}>({totalReviewsCount})</Text>
          </View>

          <Text style={styles.sectionHeading}>Product Details</Text>
           
             {/* <RenderHtml
        contentWidth={width}
        source={{ html: cleanDescription}}
      /> */}

          <View style={styles.htmlContainer}>
            <RenderHtml
              contentWidth={width - 30}
              source={{ html: productData.description || 'No description available' }}
              tagsStyles={htmlContentStyle}
              baseStyle={styles.htmlBaseStyle}
              enableExperimentalMarginCollapsing={true}
              systemFonts={['System']}
            />
          </View>
           {/* <HTMLView
        value={cleanDescription}
      /> */}
          {/* <Text style={styles.productDescriptionText}>
            {stripHtmlTags(cleanDescription)}
          </Text> */}

          {/* Vendor Detail Section */}
          <View style={styles.vendorSection}>
            <Text style={styles.vendorHeading}>Vendor Detail</Text>
            <View style={styles.vendorInfoRow}>
              <Text style={styles.vendorLabel}>Vendor</Text>
              <Text style={styles.vendorValue}>{vendorName}</Text>
            </View>

            {/* Contact Info & Legal Disclaimer */}
            <View style={styles.contactSection}>
              <Text style={styles.contactTitle}>Contact Information:</Text>
              <Text style={styles.contactText}>
                Shopinger International Private Limited{'\n'}
                Bharvaliya Bujurg, Near Maurya Complex, Taramandal, Gorakhpur, UP – 273015, India{'\n'}
                +91 94157 61434{'\n'}
                support@shopinger.co.in
              </Text>
              <Text style={styles.disclaimerTitle}>Legal Disclaimer:</Text>
              <Text style={styles.disclaimerText}>Images are indicative. Please check product packaging for details on manufacturing, expiry, usage, storage, and conditions. Information is seller-provided. Keep out of children’s reach.</Text>
            </View>
          </View> {/* <-- Close vendorSection here */}


          {/* Delivery Options Section */}
          <View style={styles.deliveryOptionsSection}>
            <Text style={styles.deliveryOptionsHeading}>Delivery Options</Text>
            <Text style={styles.deliveryOptionsSubheading}>
              Check if this item can be delivered to your location
            </Text>

            <View style={styles.pincodeInputContainer}>
              <TextInput
                style={styles.pincodeInput}
                placeholder="Enter pincode"
                placeholderTextColor={"black"}
                value={pincode}
                onChangeText={setPincode}
                keyboardType="numeric"
                maxLength={6}
              />
              <TouchableOpacity
                style={styles.checkAvailabilityButton}
                onPress={checkAvailability}
                disabled={checkingAvailability}>
                {checkingAvailability ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.checkAvailabilityButtonText}>
                    Check Availability
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {availabilityStatus && (
              <View style={styles.availabilityResult}>
                {availabilityStatus.available ? (
                  <View style={styles.availableStatus}>
                    <View style={styles.statusIconContainer}>
                      <Text style={styles.checkmarkIcon}>✓</Text>
                    </View>
                    <View style={styles.statusTextContainer}>
                      <Text style={styles.availableText}>
                        {availabilityStatus.message}
                      </Text>
                      {availabilityStatus.deliveryDate && (
                        <Text style={styles.deliveryDateText}>
                          Expected delivery: {availabilityStatus.deliveryDate}
                        </Text>
                      )}
                    </View>
                  </View>
                ) : (
                  <View style={styles.notAvailableStatus}>
                    <View style={styles.statusIconContainer}>
                      <Text style={styles.crossIcon}>✗</Text>
                    </View>
                    <View style={styles.statusTextContainer}>
                      <Text style={styles.notAvailableText}>
                        {availabilityStatus.message}
                      </Text>
                    </View>
                  </View>
                )}

                {availabilityStatus.pickupLocation && (
                  <View style={styles.pickupInfo}>
                    <Text style={styles.pickupText}>
                      Pickup location: {availabilityStatus.pickupLocation}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity
              style={styles.addToCartButton}
              onPress={() => {
                handleAddToCart('Add to cart');
              }}
              disabled={!selectedAttributes || selectedAttributes.stock === 0}>
              <Text style={styles.addToCartText}>
                {selectedAttributes && selectedAttributes.stock === 0
                  ? 'Out of Stock'
                  : 'Add to Cart'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.buyNowButton}
              onPress={() => {
                handleAddToCart('Buy Now');
              }}
              disabled={!selectedAttributes || selectedAttributes.stock === 0}>
              <Text style={styles.buyNowText}>Buy Now</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Reviews Section */}
        <View style={styles.reviewsSection}>
          <View style={styles.reviewsHeader}>
            <Text style={styles.reviewsTitle}>{totalReviewsCount} Reviews</Text>
            <View style={styles.reviewsOverallRating}>
              <Text style={styles.reviewsOverallRatingText}>
                {averageRating}
              </Text>
              <Image
                source={{
                  uri: 'https://placehold.co/14x14/FFD700/000000?text=%E2%98%85',
                }}
                style={styles.reviewsOverallStarIcon}
              />
            </View>
          </View>

          {/* Star Distribution Bar Chart */}
          <View style={styles.starRatingBreakdown}>
            {[5, 4, 3, 2, 1].map(star => {
              const count = starDistribution[star] || 0;
              const percentage =
                totalReviewsCount > 0 ? (count / totalReviewsCount) * 100 : 0;
              return (
                <View key={star} style={styles.starRow}>
                  <Text style={styles.starRowLabel}>{star}</Text>
                  <Image
                    source={{
                      uri: 'https://placehold.co/14x14/FFD700/000000?text=%E2%98%85',
                    }}
                    style={styles.starRowIcon}
                  />
                  <View style={styles.progressBarBackground}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: `${percentage}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.starRowCount}>{count}</Text>
                </View>
              );
            })}
          </View>

          {/* Individual Reviews */}
          {productData.ProductReview && productData.ProductReview.length > 0 ? (
            <FlatList
              data={productData.ProductReview}
              renderItem={renderReviewCard}
              keyExtractor={item => item.id.toString()}
              showsVerticalScrollIndicator={false}
              scrollEnabled={false}
            />
          ) : (
            <Text style={styles.noReviewsText}>
              No reviews yet. Be the first to review!
            </Text>
          )}
        </View>

        {/* Similar Products Section */}
        <View style={styles.similarProductsSection}>
          <Text style={styles.similarProductsTitle}>
            Recommended {relatedProduct.length} Items
          </Text>
          <FlatList
            horizontal
            data={relatedProduct}
            renderItem={renderSimilarProductCard}
            keyExtractor={item => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.similarProductsList}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 20

  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#ff6600',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  imageCarouselContainer: {
    height: width * 0.9,
    backgroundColor: '#fff',
    marginBottom: 10,
    position: 'relative',
  },
  carouselImage: {
    width: width,
    height: '100%',
    resizeMode: 'contain',
  },
  paginationDots: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ccc',
    marginHorizontal: 3,
  },
  activePaginationDot: {
    backgroundColor: '#ff6600',
  },
  detailsSection: {
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 10,
  },
  sizeOptionsContainer: {
    paddingVertical: 10,
  },
  sizeButton: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 10,
    backgroundColor: '#f9f9f9',
  },
  selectedSizeButton: {
    borderColor: '#ff6600',
    backgroundColor: '#fff0e6',
  },
  sizeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
  },
  selectedSizeButtonText: {
    color: '#ff6600',
  },
  wishlistButton: {
   position: 'absolute',
  top: 10,
  right: 10,
  zIndex: 10,   // always above images
  backgroundColor: '#fff',
  borderRadius: 20,
  padding: 6,
  elevation: 5, // Android shadow
  shadowColor: '#000', // iOS shadow
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.25,
  shadowRadius: 3.5
},

  colorButton: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 10,
    backgroundColor: '#f9f9f9',
  },
  selectedColorButton: {
    borderColor: '#ff6600',
    backgroundColor: '#fff0e6',
  },
  colorButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
  },
  selectedColorButtonText: {
    color: '#ff6600',
  },
  productName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 15,
  },
  priceRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  originalPrice: {
    fontSize: 16,
    color: '#999',
    textDecorationLine: 'line-through',
    marginRight: 10,
  },
  discountedPrice: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ff6600',
    marginRight: 10,
  },
  discountPercentage: {
    fontSize: 14,
    color: '#ff6600',
    backgroundColor: '#fff0e6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 5,
    fontWeight: 'bold',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  starIcon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
    marginRight: 5,
  },
  productRating: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 5,
  },
  productReviewCount: {
    fontSize: 14,
    color: '#777',
  },
  sectionHeading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
  },
  productDescriptionText: {
    fontSize: 14,

    color: '#555',
    lineHeight: 20,
  },
  // Delivery Options Styles
  deliveryOptionsSection: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  deliveryOptionsHeading: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  deliveryOptionsSubheading: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  pincodeInputContainer: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  pincodeInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginRight: 10,
    backgroundColor: '#fff',
  },
  checkAvailabilityButton: {
    backgroundColor: '#ff6600',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 120,
  },
  checkAvailabilityButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  availabilityResult: {
    marginTop: 10,
  },
  availableStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f9f0',
    padding: 12,
    borderRadius: 4,
    marginBottom: 10,
  },
  notAvailableStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef0f0',
    padding: 12,
    borderRadius: 4,
    marginBottom: 10,
  },
  statusIconContainer: {
    marginRight: 10,
  },
  checkmarkIcon: {
    fontSize: 18,
    color: '#28a745',
    fontWeight: 'bold',
  },
  crossIcon: {
    fontSize: 18,
    color: '#dc3545',
    fontWeight: 'bold',
  },
  statusTextContainer: {
    flex: 1,
  },
  availableText: {
    color: '#28a745',
    fontWeight: '500',
  },
  notAvailableText: {
    color: '#dc3545',
    fontWeight: '500',
  },
  deliveryDateText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  pickupInfo: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#eee',
  },
  pickupText: {
    fontSize: 14,
    color: '#555',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 25,
    marginHorizontal: 8,
  },
  addToCartButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ff6600',
    borderRadius: 10,
    paddingVertical: 15,
  },
  addToCartText: {
    color: '#ff6600',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buyNowButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ff6600',
    borderRadius: 10,
    paddingVertical: 15,
    marginLeft: 10,
  },
  buyNowText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  reviewsSection: {
    backgroundColor: '#fff',
    marginTop: 10,
    padding: 15,
    marginBottom: 10,
  },
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  reviewsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  reviewsOverallRating: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff0e6',
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  reviewsOverallRatingText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ff6600',
    marginRight: 5,
  },
  reviewsOverallStarIcon: {
    width: 14,
    height: 14,
    resizeMode: 'contain',
    tintColor: '#ff6600',
  },
  reviewCard: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingVertical: 15,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  reviewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    backgroundColor: '#e0e0e0',
  },
  reviewInfo: {
    flex: 1,
  },
  reviewerName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  reviewDate: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  reviewRatingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff0e6',
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  reviewRating: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ff6600',
    marginRight: 5,
  },
  reviewStarIcon: {
    width: 14,
    height: 14,
    resizeMode: 'contain',
    tintColor: '#ff6600',
  },
  reviewText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    marginBottom: 5,
  },
  starEmoji: {
    fontSize: 16,
    color: '#FFD700',
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  reviewActions: {
    flexDirection: 'row',
    marginTop: 5,
  },
  reviewActionButton: {
    marginRight: 20,
  },
  reviewActionText: {
    fontSize: 13,
    color: '#777',
  },
  similarProductsSection: {
    backgroundColor: '#fff',
    marginTop: 10,
    paddingTop: 15,
    paddingBottom: 30,
  },
  similarProductsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 15,
    marginBottom: 15,

  },
  similarProductsList: {
    paddingHorizontal: 15,
    paddingBottom: 10
  },
  similarProductCard: {
    width: width * 0.4,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    marginRight: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,

  },
  similarProductImage: {
    width: '100%',
    height: 120,
    resizeMode: 'contain',
    borderRadius: 8,
    marginBottom: 8,
  },
  similarProductDescription: {
    fontSize: 11,
    color: '#777',
    marginBottom: 8,
    minHeight: 25,
  },
  similarProductPriceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  similarProductPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#ff6600',
    marginRight: 5,
  },
  starRatingBreakdown: {
    marginTop: 10,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  starRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  starRowLabel: {
    fontSize: 14,
    color: '#333',
    width: 15,
  },
  starRowIcon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
    tintColor: '#ffc107',
    marginHorizontal: 5,
  },
  progressBarBackground: {
    flex: 1,
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 10,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#ffc107',
    borderRadius: 4,
  },
  starRowCount: {
    fontSize: 14,
    color: '#555',
    minWidth: 25,
    textAlign: 'right',
  },
  noReviewsText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#777',
    marginTop: 20,
    marginBottom: 20,
  },
  vendorSection: {
    marginTop: 16,
    marginHorizontal: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ECECEC',
    // soft shadow
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  vendorHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827', // near-black
    marginBottom: 10,
  },
  vendorInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F1F1',
    marginBottom: 8,
  },
  vendorLabel: {
    fontSize: 14,
    color: '#6B7280', // gray-500
  },
  vendorValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
  },

  // --- Contact / Disclaimer ---
  contactSection: {
    paddingTop: 6,
  },
  contactTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginTop: 6,
    marginBottom: 4,
  },
  contactText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#374151', // gray-700
  },
  disclaimerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginTop: 10,
    marginBottom: 4,
  },
  disclaimerText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#6B7280', // gray-500
  },
    htmlContainer: {
    paddingHorizontal: 5,
  },
  htmlBaseStyle: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
});
export default ProductDetailsScreen; 