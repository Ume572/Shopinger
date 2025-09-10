import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons'; // install if not added
import { hp, wp } from '../assets/GlobalCss';

const ContactInformation = ({navigation}) => {
  const phoneNumber = '+919415761434';
  const email = 'support@shopinger.co.in';
  const whatsappNumber = '+919415761434';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 20,
          paddingHorizontal: wp(2),
          paddingVertical: hp(2),
          paddingBottom: hp(8),
        }}>
        <TouchableOpacity
          onPress={() => {
            navigation.goBack();
          }}
          style={{
            height: 20,
            width: 20,
            alignItems: 'center',
          }}>
          <Image
            source={require('../../../assets/images/backIcon.png')}
            style={{
              height: 15,
              width: 20,
              tintColor: 'black',
              resizeMode: 'contain',
            }}
          />
        </TouchableOpacity>
        <Text style={styles.header}>Contact Information</Text>
      </View>

      {/* Contact Info Section */}
      <View style={{gap: hp(2.5), paddingHorizontal: wp(2)}}>
        {/* Location */}
        <View style={styles.card}>
          <View style={styles.iconBox}>
            <Icon name="location-outline" size={22} color="#F97316" />
          </View>
          <View style={styles.textBox}>
            <Text style={styles.title}>Our Location</Text>
            <Text style={styles.text}>
              Shopinger International Private Limited{'\n'}
              Bharvaliya Bujurg, Near Maurya Complex,{'\n'}
              Taramandal, Gorakhpur, Uttar Pradesh, 273015, India
            </Text>
          </View>
        </View>

        {/* Phone Number */}
        <TouchableOpacity
          style={styles.card}
          onPress={() => Linking.openURL(`tel:${phoneNumber}`)}>
          <View style={styles.iconBox}>
            <Icon name="call-outline" size={22} color="#F97316" />
          </View>
          <View style={styles.textBox}>
            <Text style={styles.title}>Phone Number</Text>
            <Text style={styles.text}>{phoneNumber}</Text>
          </View>
        </TouchableOpacity>

        {/* Email */}
        <TouchableOpacity
          style={styles.card}
          onPress={() => Linking.openURL(`mailto:${email}`)}>
          <View style={styles.iconBox}>
            <Icon name="mail-outline" size={22} color="#F97316" />
          </View>
          <View style={styles.textBox}>
            <Text style={styles.title}>Email Address</Text>
            <Text style={styles.text}>{email}</Text>
          </View>
        </TouchableOpacity>

        {/* WhatsApp */}
        <TouchableOpacity
          style={styles.card}
          onPress={() =>
            Linking.openURL(`https://wa.me/${whatsappNumber.replace('+', '')}`)
          }>
          <View style={styles.iconBox}>
            <Icon name="logo-whatsapp" size={22} color="#25D366" />
          </View>
          <View style={styles.textBox}>
            <Text style={styles.title}>WhatsApp Connect</Text>
            <Text style={styles.text}>{whatsappNumber}</Text>
          </View>
        </TouchableOpacity>

        {/* Quick Response Promise */}
        <View style={styles.responseCard}>
          <Text style={styles.responseTitle}>Quick Response Promise</Text>
          <Text style={styles.responseText}>
            We typically respond to all inquiries within 24 hours during
            business days. For urgent matters, please call us directly.
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  header: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  iconBox: {
    width: 40,
    height: 40,
    backgroundColor: '#FFF4ED',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textBox: {
    flex: 1,
  },
  title: {
    fontWeight: '700',
    fontSize: 15,
    color: '#000',
    marginBottom: 2,
  },
  text: {
    fontSize: 14,
    color: '#333',
  },
  responseCard: {
    backgroundColor: '#F5F9FF',
    borderColor: '#CFE1FF',
    borderWidth: 1,
    borderRadius: 10,
    padding: 16,
    marginTop: 20,
  },
  responseTitle: {
    fontWeight: '700',
    fontSize: 15,
    color: '#000',
    marginBottom: 6,
  },
  responseText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
});

export default ContactInformation;
