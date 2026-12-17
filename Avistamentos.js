
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import PokemonCard from '../components/PokemonCard';

import { fetchRandomPokemons } from '../services/api';

import { colors } from '../theme/colors';

export default function Avistamentos({ navigation }) {

  const [pokemons, setPokemons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadPokemons() {
    setLoading(true);
    setError('');

    try {
      const result = await fetchRandomPokemons();

      setPokemons(result);

    } catch (err) {

      setError(
        'Não foi possível encontrar os Pokémon. Verifique sua conexão.'
      );

    } finally {

      setLoading(false);

    }
  }

  useEffect(() => {
    loadPokemons();
  }, []);

  function renderHeader() {
    return (
      <View>

        <View style={styles.header}>

          <View style={styles.logo}>
            <Ionicons
              name="compass"
              size={30}
              color="#FFFFFF"
            />
          </View>

          <View style={styles.brand}>
            <Text style={styles.title}>
              PokéQuest
            </Text>

            <Text style={styles.subtitle}>
              Sua jornada Pokémon
            </Text>
          </View>

          <Ionicons
            name="leaf-outline"
            size={28}
            color={colors.primary}
          />

        </View>

        <View style={styles.banner}>

          <View style={styles.bannerTop}>

            <Text style={styles.tag}>
              NOVA AVENTURA
            </Text>

            <Ionicons
              name="map-outline"
              size={28}
              color={colors.secondary}
            />

          </View>

          <Text style={styles.bannerTitle}>
            O mundo está esperando por você!
          </Text>

          <Text style={styles.bannerText}>
            Explore, descubra e capture novos
            companheiros para sua coleção.
          </Text>

          <TouchableOpacity
            style={[
              styles.searchButton,
              loading && { opacity: 0.6 }
            ]}
            onPress={loadPokemons}
            disabled={loading}
          >

            <Ionicons
              name="shuffle"
              size={22}
              color={colors.primaryDark}
            />

            <Text style={styles.searchText}>
              Sortear novos Pokémon
            </Text>

          </TouchableOpacity>

        </View>

        <View style={styles.sectionHeader}>

          <View>
            <Text style={styles.sectionTitle}>
              Encontros selvagens
            </Text>

            <Text style={styles.sectionSubtitle}>
              Escolha seu próximo companheiro
            </Text>
          </View>

          <View style={styles.counter}>
            <Text style={styles.counterText}>
              {loading || error ? '—' : pokemons.length}
            </Text>
          </View>

        </View>

      </View>
    );
  }

  function renderEmpty() {

    if (loading) {
      return (
        <View style={styles.messageBox}>

          <ActivityIndicator
            size="large"
            color={colors.primary}
          />

          <Text style={styles.messageTitle}>
            Explorando a região...
          </Text>

          <Text style={styles.messageText}>
            Procurando novos Pokémon para você.
          </Text>

        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.messageBox}>

          <Ionicons
            name="cloud-offline-outline"
            size={50}
            color={colors.danger}
          />

          <Text style={styles.messageTitle}>
            Ops! Algo deu errado
          </Text>

          <Text style={styles.messageText}>
            {error}
          </Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={loadPokemons}
          >

            <Ionicons
              name="refresh"
              size={20}
              color="#FFFFFF"
            />

            <Text style={styles.retryText}>
              Tentar novamente
            </Text>

          </TouchableOpacity>

        </View>
      );
    }

    return (
      <View style={styles.messageBox}>
        <Text style={styles.messageText}>
          Nenhum Pokémon encontrado.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <FlatList
        data={loading || error ? [] : pokemons}

        keyExtractor={item => String(item.id)}

        numColumns={2}

        showsVerticalScrollIndicator={false}

        contentContainerStyle={styles.list}

        ListHeaderComponent={renderHeader()}

        ListEmptyComponent={renderEmpty()}

        renderItem={({ item }) => (

          <PokemonCard
            pokemon={item}
            onPress={() =>
              navigation.navigate('Detalhes', {
                pokemon: item
              })
            }
          />

        )}
      />

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: colors.background
  },

  list: {
    paddingHorizontal: 12,
    paddingBottom: 25
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 6,
    gap: 12
  },

  logo: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },

  brand: {
    flex: 1
  },

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: colors.text
  },

  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2
  },

  banner: {
    backgroundColor: colors.primaryDark,
    borderRadius: 25,
    padding: 22,
    marginHorizontal: 6,
    marginBottom: 22
  },

  bannerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },

  tag: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
    color: '#A7F3D0'
  },

  bannerTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10
  },

  bannerText: {
    fontSize: 14,
    lineHeight: 21,
    color: '#D1FAE5'
  },

  searchButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.accent,
    paddingVertical: 15,
    borderRadius: 15,
    marginTop: 20,
    gap: 8
  },

  searchText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.primaryDark
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 6,
    marginBottom: 12
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text
  },

  sectionSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4
  },

  counter: {
    backgroundColor: colors.mint,
    minWidth: 42,
    height: 42,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center'
  },

  counterText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primaryDark
  },

  messageBox: {
    backgroundColor: colors.surface,
    padding: 28,
    borderRadius: 22,
    margin: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border
  },

  messageTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginTop: 16
  },

  messageText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 10
  },

  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryDark,
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 20,
    gap: 8
  },

  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14
  }

});
