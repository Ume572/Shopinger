import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  Alert,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  FlatList,
  TextInput,
  ActivityIndicator,
  Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import axiosInstance from '../utils/AxiosInstance';
import Feather from 'react-native-vector-icons/Feather';
import { getUserData, storeUserData } from '../utils/tokenStorage';


const { width } = Dimensions.get('window');
const IMAGE_BASE_URL = 'https://shopinger.co.in';

const ProductCard = ({ product, navigation }) => {
  console.log('Product in ProductCard:', product.variants[0]);
  const imageUrl =
    product?.variants?.length > 0 && product.variants[0]?.images?.length > 0
      ? `${IMAGE_BASE_URL}${product.variants[0].images[0]}`
      : 'https://placehold.co/120x120/cccccc/000000?text=No+Image';

  const displayPrice =
    product?.variants?.length > 0
      ? `₹${parseFloat(
        product.variants[0].sellingprice
      ).toFixed(2)}`
      : 'N/A';

  const sellingPrice =
    product?.variants?.length > 0
      ? `₹${parseFloat(
        product.variants[0].price,
      ).toFixed(2)}`
      : 'N/A';


  const rating =
    product?.averageRating !== null && product?.averageRating !== undefined
      ? product.averageRating.toFixed(1)
      : 'No reviews yet';

  const reviewCount =
    product?._count?.ProductReview && product._count.ProductReview !== 0
      ? product._count.ProductReview.toLocaleString()
      : '';

  const stripHtmlTags = (html) => {
    return html
      ?.replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>|<\/li>|<\/h3>/gi, '\n')
      .replace(/<li>/gi, '• ')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&');
  };

  return (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() =>
        navigation.navigate('ProductDetails', { productSlug: product.slug })
      }>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.productImage}
          onError={(e) =>
            console.log('Image error:', e.nativeEvent.error, imageUrl)
          }
        />
        <TouchableOpacity style={styles.wishlistButton}>
          {/* <Feather name="heart" size={18} color="#ccc" /> */}
        </TouchableOpacity>
      </View>
      <Text style={styles.productTitle} numberOfLines={2} ellipsizeMode="tail">
        {product?.name}
      </Text>
      <Text
        style={styles.productDescription}
        numberOfLines={2}
        ellipsizeMode="tail">
        {stripHtmlTags(product?.description)}
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Text style={[styles.productPrice, { textDecorationLine: "line-through", color: "black", fontWeight: "400", fontSize: 12 }]}>{sellingPrice}</Text>
        <Text style={styles.productPrice}>{displayPrice}</Text>
      </View>
      <View style={styles.ratingContainer}>
        {rating !== 'No reviews yet' && (
          <Image
            source={{ uri: 'https://placehold.co/12x12/FFD700/000000?text=%E2%98%85' }}
            style={styles.starIcon}
          />
        )}
        <Text style={styles.ratingText}>{rating}</Text>
        {reviewCount ? <Text style={styles.reviewCount}>({reviewCount})</Text> : null}
      </View>
    </TouchableOpacity>
  );
};

const App = ({ navigation }) => {
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [errorCategories, setErrorCategories] = useState(null);

  const [banners, setBanners] = useState([]);
  const [populorProduct, setPopulorProduct] = useState([]);
  const [loadingBanners, setLoadingBanners] = useState(true);
  const [errorBanners, setErrorBanners] = useState(null);

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [errorProducts, setErrorProducts] = useState(null);

  const [trendingProducts, setTrendingProducts] = useState([]);
  const [loadingTrendingProducts, setLoadingTrendingProducts] = useState(true);
  const [errorTrendingProducts, setErrorTrendingProducts] = useState(null);

  // Navigation state
  const [currentDisplayLevel, setCurrentDisplayLevel] = useState('main');
  const [parentCategory, setParentCategory] = useState(null);
  const [parentSubCategory, setParentSubCategory] = useState(null);

  // Modal state
  const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);
  const [modalCurrentLevel, setModalCurrentLevel] = useState('main');
  const [modalParentCategory, setModalParentCategory] = useState(null);
  const [modalParentSubCategory, setModalParentSubCategory] = useState(null);

  // Banner auto-scroll
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const flatListRef = useRef(null);

  // pop up
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);





  useEffect(() => {
    const checkUserProfile = async () => {
      const userData = await getUserData();
      if (!userData?.name) {
        setName(userData?.name || '');
        setEmail(userData?.email || '');
        setShowProfileModal(true); // Show modal only if name is null
      }
      setLoading(false);
    };
    checkUserProfile();
  }, []);

  const handleSubmitProfile = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Name is required.');
      return;
    }

    setUpdating(true);
    try {
      const userData = await getUserData();
      const formData = new URLSearchParams();
      formData.append('name', name);
      // formData.append('email', email);
      if (email && email.trim() !== '') {
        formData.append('email', email.trim());
      }
      formData.append('userId', userData.userId);


      console.log(" Sending to backend:", formData.toString());
      console.log(" Headers:", {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Bearer ${userData.token}`,
      });


      console.log("Request Data:::", formData.toString())

      const response = await axiosInstance.put(
        '/web/update-details',
        formData.toString(),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Authorization: `Bearer ${userData.token}`,
          },
        },
      );
      console.log('====================================');
      console.log(response, 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa');
      console.log('====================================');
    // console.log("Responce:::", response.data)
      if (response.data.success) {
       
        // Update AsyncStorage
        await storeUserData({
          ...userData,
          name,
          email: email && email.trim() !== '' ? email.trim() : userData.email,
        });
        setShowProfileModal(false);
        Alert.alert('Success', 'Profile updated successfully!');
      } else {
        Alert.alert('Error', response.data.message || 'Profile update failed.');
      }
    } catch (e) {
      console.error('Profile update error:', e);
      Alert.alert('Error', 'Something went wrong. Try again.');
    } finally {
      setUpdating(false);
    }
  };


  // if (loading) {
  //   return <ActivityIndicator size="large" color="#FF6F00" style={{ flex: 1 }} />;
  // }

  const fetchCategoriesData = async () => {
    try {
      setLoadingCategories(true);
      const response = await axiosInstance.get('/web/get-all-category');
      setCategories(response.data.categories);
    } catch (error) {
      setErrorCategories('Failed to load categories.');
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchProductsData = async () => {
    try {
      setLoadingProducts(true);
      const response = await axiosInstance.get('/web/get-products-by-sub-sub-category/t-shirts-1');
      if (response.data?.success && Array.isArray(response.data.data)) {
        setProducts(response.data.data);
      } else {
        setErrorProducts('No products found.');
      }
    } catch (error) {
      setErrorProducts('Failed to load products.');
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchTrendingProducts = async () => {
    try {
      setLoadingTrendingProducts(true);
      const response = await axiosInstance.get('/web/get-products-by-sub-sub-category/facewash');
      if (response.data?.success && Array.isArray(response.data.data)) {
        setTrendingProducts(response.data.data);
      } else {
        setErrorTrendingProducts('No trending products found.');
      }
    } catch (error) {
      setErrorTrendingProducts('Failed to load trending products.');
    } finally {
      setLoadingTrendingProducts(false);
    }
  };

  const fetchHomeApi = async () => {
    try {
      setLoadingBanners(true);
      const response = await axiosInstance.get('/web/get-home-app');
      if (response.data?.success) {
        setBanners(response.data.data.banners);
        setPopulorProduct(response.data.data.latestProducts);
      } else {
        setErrorBanners('No banners found.');
      }
    } catch (error) {
      setErrorBanners('Failed to load banners.');
    } finally {
      setLoadingBanners(false);
    }
  };

  useEffect(() => {
    fetchHomeApi();
    fetchCategoriesData();
    fetchTrendingProducts();
    fetchProductsData();
  }, []);

  // Auto-scroll banner
  useEffect(() => {
    if (banners.length <= 1) return;

    const interval = setInterval(() => {
      setActiveBannerIndex((prevIndex) => {
        const nextIndex = prevIndex + 1 >= banners.length ? 0 : prevIndex + 1;
        flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
        return nextIndex;
      });
    }, 3000); // Change every 3 seconds

    return () => clearInterval(interval);
  }, [banners]);

  const handleCategoryPress = (item) => {
    if (currentDisplayLevel === 'main') {
      setParentCategory(item);
      if (item.subCategories?.length > 0) {
        setCurrentDisplayLevel('sub');
      } else {
        navigation.navigate('ProductAllData', { categorySlug: item.slug, itemName: item.name });
      }
    } else if (currentDisplayLevel === 'sub') {
      setParentSubCategory(item);
      if (item.subSubCategories?.length > 0) {
        setCurrentDisplayLevel('sub-sub');
      } else {
        navigation.navigate('ProductAllData', { categorySlug: item.slug, itemName: item.name });
      }
    } else if (currentDisplayLevel === 'sub-sub') {
      navigation.navigate('ProductAllData', { categorySlug: item.slug, itemName: item.name });
    }
  };

  const handleGoBack = () => {
    if (currentDisplayLevel === 'sub-sub') {
      setCurrentDisplayLevel('sub');
      setParentSubCategory(null);
    } else if (currentDisplayLevel === 'sub') {
      setCurrentDisplayLevel('main');
      setParentCategory(null);
    }
  };

  const getModalCategories = () => {
    if (modalCurrentLevel === 'main') return categories;
    if (modalCurrentLevel === 'sub' && modalParentCategory)
      return modalParentCategory.subCategories || [];
    if (modalCurrentLevel === 'sub-sub' && modalParentSubCategory)
      return modalParentSubCategory.subSubCategories || [];
    return [];
  };

  const handleModalCategoryPress = (item) => {
    if (modalCurrentLevel === 'main') {
      if (item.subCategories?.length > 0) {
        setModalParentCategory(item);
        setModalCurrentLevel('sub');
      } else {
        navigation.navigate('ProductAllData', { categorySlug: item.slug });
        setIsCategoryModalVisible(false);
      }
    } else if (modalCurrentLevel === 'sub') {
      if (item.subSubCategories?.length > 0) {
        setModalParentSubCategory(item);
        setModalCurrentLevel('sub-sub');
      } else {
        navigation.navigate('ProductAllData', { categorySlug: item.slug });
        setIsCategoryModalVisible(false);
      }
    } else if (modalCurrentLevel === 'sub-sub') {
      navigation.navigate('ProductAllData', { categorySlug: item.slug });
      setIsCategoryModalVisible(false);
    }
  };

  const handleModalGoBack = () => {
    if (modalCurrentLevel === 'sub-sub') {
      setModalCurrentLevel('sub');
      setModalParentSubCategory(null);
    } else if (modalCurrentLevel === 'sub') {
      setModalCurrentLevel('main');
      setModalParentCategory(null);
    }
  };

  const handleShowAllCategories = () => {
    setModalCurrentLevel(currentDisplayLevel);
    setModalParentCategory(parentCategory);
    setModalParentSubCategory(parentSubCategory);
    setIsCategoryModalVisible(true);
  };

  const getCurrentCategoriesToDisplay = () => {
    if (currentDisplayLevel === 'main') return categories;
    if (currentDisplayLevel === 'sub' && parentCategory)
      return parentCategory.subCategories || [];
    if (currentDisplayLevel === 'sub-sub' && parentSubCategory)
      return parentSubCategory.subSubCategories || [];
    return [];
  };

  const getCurrentTitle = () => {
    if (currentDisplayLevel === 'main') return 'Categories';
    if (currentDisplayLevel === 'sub' && parentCategory) return parentCategory.name;
    if (currentDisplayLevel === 'sub-sub' && parentSubCategory) return parentSubCategory.name;
    return 'Categories';
  };

  const renderCategoryItem = ({ item }) => {
    const hasChildren =
      (currentDisplayLevel === 'main' && item.subCategories?.length > 0) ||
      (currentDisplayLevel === 'sub' && item.subSubCategories?.length > 0);

    return (
      <TouchableOpacity
        style={styles.categoryItem}
        onPress={() => handleCategoryPress(item)}
        disabled={currentDisplayLevel === 'sub-sub' && !item.slug}>
        <Image
          source={{
            uri: item.imgUrl
              ? `${IMAGE_BASE_URL}${item.imgUrl}`
              : 'https://placehold.co/50x50/cccccc/000000?text=No+Image',
          }}
          style={styles.categoryIcon}
        />
        <Text style={styles.categoryText} numberOfLines={1}>
          {item.name}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderModalCategoryItem = ({ item }) => {
    const hasChildren =
      (modalCurrentLevel === 'main' && item.subCategories?.length > 0) ||
      (modalCurrentLevel === 'sub' && item.subSubCategories?.length > 0);

    return (
      <TouchableOpacity
        style={styles.modalCategoryItem}
        onPress={() => handleModalCategoryPress(item)}>
        <Image
          source={{
            uri: item.imgUrl
              ? `${IMAGE_BASE_URL}${item.imgUrl}`
              : 'https://placehold.co/50x50/cccccc/000000?text=No+Image',
          }}
          style={styles.modalCategoryIcon}
        />
        <Text style={styles.modalCategoryText}>{item.name}</Text>
        {hasChildren && <Feather name="chevron-right" size={16} color="#999" />}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView showsVerticalScrollIndicator={false} style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={styles.logo}
          />
          <View style={styles.headerRight} />
        </View>


        {/* Profile Modal */}
        <Modal visible={showProfileModal} transparent animationType="slide">
          <View style={styles.rodalContainer}>
            <View style={styles.rodalContent}>
              <Text style={styles.rodalTitle}>Complete Your Profile</Text>

              <TextInput
                style={styles.input}
                placeholder="Name"
                value={name}
                onChangeText={setName}
              />
              <TextInput
                style={styles.input}
                placeholder="Email"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />

              <TouchableOpacity
                style={styles.rutton}
                onPress={handleSubmitProfile}
                disabled={updating}
              >
                <Text style={styles.ruttonText}>{updating ? 'Updating...' : 'Submit'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Feather name="search" size={20} color="lightgrey" style={{ right: 4, bottom: 1 }} />
          <TouchableOpacity
            onPress={() => navigation.navigate('Search')}
            style={styles.searchInput}>
            <Text style={{ color: 'black' }}>Search any product...</Text>
          </TouchableOpacity>
        </View>

        {/* Dynamic Categories Section */}
        <View style={styles.dynamicCategoriesSection}>
          <View style={styles.dynamicCategoriesHeader}>
            <Text style={styles.sectionTitleDynamic}>{getCurrentTitle()}</Text>
            {currentDisplayLevel !== 'main' && (
              <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
                <Feather name="chevron-left" size={18} color="#ff6600" />
                <Text style={styles.backButtonText}>Back</Text>
              </TouchableOpacity>
            )}
          </View>

          {loadingCategories ? (
            <ActivityIndicator size="large" color="#ff6600" style={{ marginTop: 20 }} />
          ) : errorCategories ? (
            <Text style={{ color: 'red', textAlign: 'center', marginTop: 20 }}>{errorCategories}</Text>
          ) : getCurrentCategoriesToDisplay().length > 0 ? (
            <>
              <FlatList
                data={getCurrentCategoriesToDisplay()}
                keyExtractor={(item, index) => item.id?.toString() || index.toString()}
                renderItem={renderCategoryItem}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalCategoryList}
                ItemSeparatorComponent={() => <View style={{ width: 15 }} />}
                ListEmptyComponent={
                  <Text style={styles.noCategoriesText}>No items found here</Text>
                }
              />

              {getCurrentCategoriesToDisplay().length > 6 && (
                <TouchableOpacity
                  onPress={handleShowAllCategories}
                  style={styles.viewAllCategoriesButton}>
                  <Text style={styles.viewAllCategoriesButtonText}>View All</Text>
                </TouchableOpacity>
              )}
            </>
          ) : (
            <Text style={styles.noCategoriesText}>No items found here</Text>
          )}
        </View>

        {/* Banner */}
        {loadingBanners ? (
          <ActivityIndicator size="large" color="#ff6600" style={{ marginTop: 20 }} />
        ) : errorBanners ? (
          <Text style={{ color: 'red', textAlign: 'center', marginTop: 12 }}>{errorBanners}</Text>
        ) : (
          <View style={{ alignItems: 'center', marginVertical: 20 }}>
            <FlatList
              ref={flatListRef}
              data={banners}
              keyExtractor={(item) => item.id.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={handleShowAllCategories}
                  style={{
                    marginHorizontal: 6,
                    position: 'relative',
                    width: width * 0.9,
                  }}>
                  <Image
                    source={{ uri: `${IMAGE_BASE_URL}${item.imgUrl}` }}
                    style={{ width: '100%', height: 150, borderRadius: 10 }}
                    resizeMode="cover"
                  />
                  <Text
                    style={{
                      position: 'absolute',
                      left: 10,
                      top: '50%',
                      transform: [{ translateY: -10 }],
                      color: 'white',
                      fontWeight: 'bold',
                      fontSize: 16,
                      textShadowColor: 'rgba(0, 0, 0, 0.7)',
                      textShadowOffset: { width: 1, height: 1 },
                      textShadowRadius: 3,
                    }}>
                    {item.title}
                  </Text>
                </TouchableOpacity>
              )}
              contentContainerStyle={{ paddingHorizontal: 10 }}
              pagingEnabled
              bounces={false}
              scrollEventThrottle={16}
              onScroll={({ nativeEvent }) => {
                const index = Math.round(nativeEvent.contentOffset.x / (width * 0.9));
                setActiveBannerIndex(index);
              }}
            />

            {/* Pagination Dots */}
            {banners.length > 1 && (
              <View style={styles.paginationContainer}>
                {banners.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.paginationDot,
                      activeBannerIndex === index && styles.paginationDotActive,
                    ]}
                  />
                ))}
              </View>
            )}
          </View>
        )}

        {/* Trending Products */}
        <View style={[styles.dealOfTheDayContainer, { marginTop: 10, backgroundColor: '#4392F9', marginBottom: 20 }]}>
          <View style={styles.dealTimerContainer}>
            <Text style={styles.dealOfTheDayTitle}>Trending Products</Text>
          </View>
          <TouchableOpacity
            onPress={handleShowAllCategories}
            style={{ alignItems: 'flex-end', justifyContent: 'center', flex: 1 }}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        <View style={{ paddingHorizontal: 14 }}>
          <FlatList
            data={populorProduct}
            numColumns={2}
            keyExtractor={(item, index) => index.toString()}
            columnWrapperStyle={{ justifyContent: 'space-between' }}
            renderItem={({ item }) => (
              <ProductCard product={item} navigation={navigation} />
            )}
            ListEmptyComponent={
              <Text style={{ textAlign: 'center', color: '#777', marginVertical: 20 }}>
                No products available.
              </Text>
            }
          />
        </View>
      </ScrollView>

      {/* Categories Modal */}
      <Modal
        visible={isCategoryModalVisible}
        animationType="slide"
        onRequestClose={() => setIsCategoryModalVisible(false)}>
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            {modalCurrentLevel !== 'main' && (
              <TouchableOpacity onPress={handleModalGoBack} style={styles.modalBackButton}>
                <Feather name="chevron-left" size={24} color="#333" />
              </TouchableOpacity>
            )}
            <Text style={styles.modalTitle} numberOfLines={1}>
              {modalCurrentLevel === 'main'
                ? 'All Categories'
                : modalCurrentLevel === 'sub'
                  ? `All ${modalParentCategory?.name}`
                  : `All ${modalParentSubCategory?.name}`}
            </Text>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setIsCategoryModalVisible(false)}>
              <Feather name="x" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={getModalCategories()}
            keyExtractor={(item, index) => item.id?.toString() || index.toString()}
            renderItem={renderModalCategoryItem}
            contentContainerStyle={styles.modalContentContainer}
            ListEmptyComponent={
              <Text style={styles.noCategoriesText}>No categories found</Text>
            }
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

// Styles
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1, backgroundColor: '#ffffff' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
  },
  logo: { width: 100, height: 30, resizeMode: 'contain' },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginHorizontal: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  searchInput: {
    flex: 1,
    height: 40,
    justifyContent: 'center',
    fontSize: 16,
    color: '#333',
  },
  dynamicCategoriesSection: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    borderRadius: 10,
    paddingVertical: 10,
    marginVertical: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  dynamicCategoriesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  sectionTitleDynamic: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 5,
    flex: 1,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingRight: 10,
  },
  backButtonText: {
    fontSize: 16,
    color: '#ff6600',
    marginLeft: 5,
  },
  horizontalCategoryList: {
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  categoryItem: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5,
  },
  categoryIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
    resizeMode: 'contain',
  },
  categoryText: {
    fontSize: 12,
    color: '#555',
    textAlign: 'center',
    marginTop: 5,
    width: 80,
  },
  noCategoriesText: {
    textAlign: 'center',
    color: '#777',
    marginTop: 20,
    fontSize: 14,
    paddingHorizontal: 15,
  },
  dealOfTheDayContainer: {
    flexDirection: 'row',
    marginHorizontal: 15,
    marginTop: 20,
    backgroundColor: '#4392F9',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
    alignItems: 'center',
  },
  dealOfTheDayTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  dealTimerContainer: {
    flex: 1,
  },
  viewAllText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: 'bold',
    borderWidth: 1,
    borderColor: '#fff',
    padding: 5,
    borderRadius: 5,
  },
  productCard: {
    width: (width - 45) / 2,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 120,
    marginBottom: 8,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: 120,
    resizeMode: 'contain',
    borderRadius: 8,
  },
  wishlistButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 15,
    padding: 5,
    zIndex: 1,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 11,
    color: '#777',
    marginBottom: 8,
    minHeight: 30,
  },
  productPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#ff6600',
    marginBottom: 5,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starIcon: {
    width: 12,
    height: 12,
    resizeMode: 'contain',
    marginRight: 3,
  },
  ratingText: {
    fontSize: 12,
    color: '#777',
  },
  reviewCount: {
    fontSize: 11,
    color: '#999',
  },
  viewAllCategoriesButton: {
    backgroundColor: '#ff6600',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginLeft: 15,
    marginTop: 10,
  },
  viewAllCategoriesButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  modalContainer: { flex: 1, backgroundColor: '#fff' },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalBackButton: { marginRight: 10 },
  modalTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  modalCloseButton: { marginLeft: 10 },
  modalContentContainer: { padding: 15 },
  modalCategoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  modalCategoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    resizeMode: 'contain',
    marginRight: 15,
  },
  modalCategoryText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ccc',
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: '#ff6600',
  },
  rodalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  rodalContent: {
    width: '90%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10
  },
  rodalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10
  },
  rutton: {
    backgroundColor: '#FF6F00',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  ruttonText: {
    color: '#fff',
    fontWeight: 'bold'
  }

});

export default App;