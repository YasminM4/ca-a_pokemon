
import React from 'react';

import { StatusBar } from 'react-native';

import {
  NavigationContainer,
  DefaultTheme
} from '@react-navigation/native';

import { createNativeStackNavigator } from
  '@react-navigation/native-stack';

import { createBottomTabNavigator } from
  '@react-navigation/bottom-tabs';

import {
  SafeAreaProvider
} from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import Avistamentos from './screens/Avistamentos';
import Detalhes from './screens/Detalhes';
import Apelido from './screens/Apelido';
import MeusPokemon from './screens/MeusPokemon';

import { colors } from './theme/colors';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const PokeQuestTheme = {
  ...DefaultTheme,

  colors: {
    ...DefaultTheme.colors,

    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.accent
  }
};

function Principal() {

  return (

    <Tab.Navigator

      initialRouteName="Avistamentos"

      screenOptions={({ route }) => ({

        headerShown: true,

        headerTitle: '',

        headerStyle: {
          backgroundColor: colors.background
        },

        headerShadowVisible: false,

        tabBarActiveTintColor:
          colors.primaryDark,

        tabBarInactiveTintColor:
          colors.textSecondary,

        tabBarActiveBackgroundColor:
          colors.background,

        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingTop: 8,
          paddingBottom: 8,
          minHeight: 65
        },

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: 'bold'
        },

        tabBarIcon: ({
          focused,
          color,
          size
        }) => {

          let iconName;

          if (route.name === 'Avistamentos') {

            iconName = focused
              ? 'compass'
              : 'compass-outline';

          } else {

            iconName = focused
              ? 'book'
              : 'book-outline';

          }

          return (

            <Ionicons
              name={iconName}
              size={size + 2}
              color={color}
            />

          );
        }

      })}
    >

      <Tab.Screen

        name="Avistamentos"

        component={Avistamentos}

        options={{
          title: 'Aventura',
          headerTitle: ''
        }}

      />

      <Tab.Screen

        name="MeusPokemon"

        component={MeusPokemon}

        options={{
          title: 'Coleção',
          headerTitle: ''
        }}

      />

    </Tab.Navigator>

  );
}

export default function App() {

  return (

    <SafeAreaProvider>

      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background}
      />

      <NavigationContainer
        theme={PokeQuestTheme}
      >

        <Stack.Navigator

          initialRouteName="Principal"

          screenOptions={{

            headerStyle: {
              backgroundColor:
                colors.background
            },

            headerTintColor:
              colors.primaryDark,

            headerTitleStyle: {
              fontWeight: 'bold',
              fontSize: 18
            },

            headerShadowVisible: false,

            headerBackTitle: 'Voltar',

            headerTitleAlign: 'center',

            contentStyle: {
              backgroundColor:
                colors.background
            }

          }}
        >

          <Stack.Screen

            name="Principal"

            component={Principal}

            options={{
              headerShown: false
            }}

          />

          <Stack.Screen

            name="Detalhes"

            component={Detalhes}

            options={{
              title: 'Encontro Pokémon'
            }}

          />

          <Stack.Screen

            name="Apelido"

            component={Apelido}

            options={{
              title: 'Nova captura'
            }}

          />

        </Stack.Navigator>

      </NavigationContainer>

    </SafeAreaProvider>

  );
}


