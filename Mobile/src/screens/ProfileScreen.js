import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const navigation = useNavigation();

  // Logout function - supports Web and Mobile
  const handleLogout = async () => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(
        'Are you sure you want to logout?'
      );

      if (!confirmed) return;

      try {
        await logout();
        window.alert('You have been logged out successfully.');
      } catch (error) {
        console.error('Logout error:', error);
        window.alert('Logout failed. Please try again.');
      }

      return;
    }

    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Logout failed. Please try again.');
            }
          },
        },
      ]
    );
  };

  // Not logged in
  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.notLoggedCard}>
          <Text style={styles.plantIcon}>🌱</Text>

          <Text style={styles.notLoggedTitle}>
            Welcome to Pepper Guard
          </Text>

          <Text style={styles.notLoggedSub}>
            Sign in to access your profile and history
          </Text>

          <TouchableOpacity
            style={styles.signInBtn}
            onPress={() => navigation.navigate('SignIn')}
          >
            <Text style={styles.signInBtnText}>
              Sign In
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.registerBtn}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.registerBtnText}>
              Create Account
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Generate initials
  const initials = user.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '??';

  return (
    <View style={styles.container}>

      {/* Avatar */}
      <View style={styles.avatarCircle}>
        <Text style={styles.avatarText}>
          {initials}
        </Text>
      </View>

      {/* Greeting */}
      <Text style={styles.greeting}>
        Hello, {user.name?.split(' ')[0]}! 👋
      </Text>

      {/* User Information */}
      <View style={styles.infoCard}>

        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>👤</Text>

          <View>
            <Text style={styles.infoLabel}>
              Full Name
            </Text>

            <Text style={styles.infoValue}>
              {user.name}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>📱</Text>

          <View>
            <Text style={styles.infoLabel}>
              Phone Number
            </Text>

            <Text style={styles.infoValue}>
              {user.phone}
            </Text>
          </View>
        </View>

      </View>

      {/* Logout Button */}
      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={handleLogout}
        activeOpacity={0.8}
      >
        <Text style={styles.logoutText}>
          Logout
        </Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F0F0F5',
    paddingHorizontal: 20,
    alignItems: 'center',
    paddingTop: 40,
  },

  avatarCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#3A5BCD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    shadowColor: '#3A5BCD',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },

  avatarText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
  },

  greeting: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 28,
  },

  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 4,
    marginBottom: 30,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 8,
  },

  infoIcon: {
    fontSize: 28,
  },

  infoLabel: {
    fontSize: 12,
    color: '#aaa',
    fontWeight: '600',
    marginBottom: 2,
  },

  infoValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A2E',
  },

  divider: {
    height: 1,
    backgroundColor: '#F0F0F5',
    marginVertical: 4,
  },

  logoutBtn: {
    backgroundColor: '#F44336',
    borderRadius: 30,
    paddingVertical: 16,
    paddingHorizontal: 60,
    shadowColor: '#F44336',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },

  logoutText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },

  // Not logged in
  notLoggedCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 4,
    gap: 12,
  },

  plantIcon: {
    fontSize: 64,
    marginBottom: 8,
  },

  notLoggedTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1A2E',
    textAlign: 'center',
  },

  notLoggedSub: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 8,
  },

  signInBtn: {
    backgroundColor: '#3A5BCD',
    borderRadius: 30,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
  },

  signInBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },

  registerBtn: {
    borderColor: '#3A5BCD',
    borderWidth: 2,
    borderRadius: 30,
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
  },

  registerBtnText: {
    color: '#3A5BCD',
    fontWeight: '700',
    fontSize: 15,
  },

});