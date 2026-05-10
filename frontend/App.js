import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import MailListScreen from './src/screens/MailListScreen';
import MailDetailScreen from './src/screens/MailDetailScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="MailList"
          screenOptions={{
            headerShown: false,
            gestureEnabled: true,
          }}
        >
          <Stack.Screen
            name="MailList"
            component={MailListScreen}
            options={{ title: '游戏邮件' }}
          />
          <Stack.Screen
            name="MailDetail"
            component={MailDetailScreen}
            options={{
              title: '邮件详情',
              headerShown: true,
              headerStyle: {
                backgroundColor: '#007AFF',
              },
              headerTintColor: 'white',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
