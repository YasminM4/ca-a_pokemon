
import React from 'react';

import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  colors,
  getTypeColor
} from '../theme/colors';

import { formatId } from '../models/pokemon';

export default function PokemonCard({
  pokemon,
  onPress
}) {
  const mainColor = getTypeColor(
    pokemon.types[0]?.key
  );

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        'Encontrar ' + pokemon.name
      }
    >

      <View style={styles.header}>

        <Text style={styles.id}>
          {formatId(pokemon.id)}
        </Text>

        <Ionicons
          name="compass-outline"
          size={20}
          color={colors.primary}
        />

      </View>

      <View
        style={[
          styles.imageArea,
          {
            backgroundColor: mainColor + '20'
          }
        ]}
      >

        {pokemon.image ? (
          <Image
            source={{ uri: pokemon.image }}
            style={styles.image}
            resizeMode="contain"
          />
        ) : (
          <Ionicons
            name="image-outline"
            size={48}
            color={mainColor}
          />
        )}

      </View>

      <Text
        style={styles.name}
        numberOfLines={1}
      >
        {pokemon.name}
      </Text>

      <View style={styles.types}>

        {pokemon.types.map(type => (
          <View
            key={type.key}
            style={[
              styles.typeBadge,
              {
                backgroundColor:
                  getTypeColor(type.key) + '25'
              }
            ]}
          >

            <View
              style={[
                styles.typeDot,
                {
                  backgroundColor:
                    getTypeColor(type.key)
                }
              ]}
            />

            <Text style={styles.typeText}>
              {type.name}
            </Text>

          </View>
        ))}

      </View>

      <View style={styles.button}>

        <Text style={styles.buttonText}>
          Encontrar
        </Text>

        <Ionicons
          name="arrow-forward"
          size={16}
          color={colors.primaryDark}
        />

      </View>

    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({

  card: {
    flex: 1,
    minWidth: 0,
    margin: 6,
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,

    shadowColor: '#064E3B',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10
  },

  id: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.textSecondary
  },

  imageArea: {
    height: 125,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center'
  },

  image: {
    width: '95%',
    height: 115
  },

  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 8
  },

  types: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 5,
    minHeight: 48,
    marginBottom: 8
  },

  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 15
  },

  typeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 4
  },

  typeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: colors.text
  },

  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.mint,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 'auto'
  },

  buttonText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.primaryDark
  }

});
