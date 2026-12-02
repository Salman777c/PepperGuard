import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { API } from '../api';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigation = useNavigation();

  const showMessage = (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleRegister = async () => {
    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (!cleanName || !cleanPhone || !password) {
      showMessage('Missing Fields', 'Please fill in all fields.');
      return;
    }

    if (cleanPhone.length < 10) {
      showMessage('Invalid Phone', 'Please enter a valid phone number.');
      return;
    }

    if (password.length < 8) {
      showMessage(
        'Weak Password',
        'Password must contain at least 8 characters.'
      );
      return;
    }

    setLoading(true);

    try {
      const data = await API.register(
        cleanName,
        cleanPhone,
        password
      );

      console.log('Registration response:', data);

      if (
        data.success === true ||
        data.user ||
        (data.message && /success|registered/i.test(data.message))
      ) {
        showMessage(
          'Registration Successful',
          'Your account has been created. Please sign in.'
        );

        setName('');
        setPhone('');
        setPassword('');

        navigation.navigate('SignIn');
      } else {
        showMessage(
          'Registration Failed',
          data.message || data.error || 'Something went wrong.'
        );
      }

    } catch (error) {
      console.error('Registration error:', error);

      showMessage(
        'Connection Error',
        'Could not connect to the server. Please check your connection.'
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>

        <Text style={styles.title}>
          Join PepperGuard 🌱
        </Text>

        {/* Name */}
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          placeholderTextColor="#aaa"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />

        {/* Phone */}
        <TextInput
          style={styles.input}
          placeholder="Enter your phone number"
          placeholderTextColor="#aaa"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />

        {/* Password */}
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Create a password"
            placeholderTextColor="#aaa"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
          >
            <Text style={styles.showPassword}>
              {showPassword ? 'Hide' : 'Show'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Password Requirement */}
        <Text style={styles.passwordHint}>
          Password must contain at least 8 characters.
        </Text>

        {/* Create Account */}
        <TouchableOpacity
          style={[
            styles.createBtn,
            loading && { opacity: 0.7 }
          ]}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.createBtnText}>
              Create Account
            </Text>
          )}
        </TouchableOpacity>

        {/* Sign In */}
        <Text style={styles.switchText}>
          Already have a PepperGuard account?
        </Text>

        <TouchableOpacity
          onPress={() => navigation.navigate('SignIn')}
        >
          <Text style={styles.linkText}>
            Sign in
          </Text>
        </TouchableOpacity>

      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  inner: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 40,
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1A2E',
    marginBottom: 32,
  },

  input: {
    borderWidth: 1.5,
    borderColor: '#DDD',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 15,
    color: '#1A1A2E',
    marginBottom: 16,
    backgroundColor: '#FAFAFA',
  },

  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#DDD',
    borderRadius: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FAFAFA',
    marginBottom: 10,
  },

  passwordInput: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 15,
    color: '#1A1A2E',
  },

  showPassword: {
    color: '#3A5BCD',
    fontWeight: '700',
    fontSize: 14,
    paddingLeft: 10,
  },

  passwordHint: {
    fontSize: 12,
    color: '#888',
    marginBottom: 20,
    marginLeft: 4,
  },

  createBtn: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 24,
  },

  createBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },

  switchText: {
    textAlign: 'center',
    color: '#555',
    fontSize: 14,
    marginBottom: 6,
  },

  linkText: {
    textAlign: 'center',
    color: '#3A5BCD',
    fontWeight: '700',
    fontSize: 15,
  },
});