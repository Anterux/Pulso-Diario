import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from '../store/AppContext';
import { colors } from '../config/theme';

function Raiz() {
  const { cargando } = useApp();
  if (cargando) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.fondo, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.acento} size="large" />
      </View>
    );
  }
  return (
    <>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#0E141D',
            borderTopColor: colors.tarjetaBorde,
            height: 64,
            paddingTop: 6,
          },
          tabBarActiveTintColor: colors.acento,
          tabBarInactiveTintColor: colors.textoSecundario,
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Inicio',
            tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={String(color)} size={size} />,
          }}
        />
        <Tabs.Screen
          name="analitica"
          options={{
            title: 'Analítica',
            tabBarIcon: ({ color, size }) => <Ionicons name="analytics-outline" color={String(color)} size={size} />,
          }}
        />
        <Tabs.Screen
          name="registrar"
          options={{
            title: 'Registrar',
            tabBarIcon: ({ color, size }) => <Ionicons name="add-circle-outline" color={String(color)} size={size} />,
          }}
        />
        <Tabs.Screen
          name="calendario"
          options={{
            title: 'Plan',
            tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" color={String(color)} size={size} />,
          }}
        />
        <Tabs.Screen
          name="ajustes"
          options={{
            title: 'Ajustes',
            tabBarIcon: ({ color, size }) => <Ionicons name="settings-outline" color={String(color)} size={size} />,
          }}
        />
      </Tabs>
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <Raiz />
    </AppProvider>
  );
}
