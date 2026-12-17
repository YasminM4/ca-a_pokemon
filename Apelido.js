
import React, { useState, useRef } from 'react';

import {
  View,
  Text,
  Image,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  colors,
  getTypeColor
} from '../theme/colors';

import { formatId } from '../models/pokemon';

import { savePokemon } from '../services/storage';

export default function Apelido({
  route,
  navigation
}) {

  const { pokemon } = route.params;

  const [nickname, setNickname] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState('');

  const lock = useRef(false);

  const mainColor = getTypeColor(
    pokemon.types[0]?.key
  );

  async function confirmSave() {

    if (lock.current || saved) {
      return;
    }

    lock.current = true;

    setSaving(true);
    setMessage('');

    try {

      const result = await savePokemon(
        pokemon,
        nickname
      );

      if (result) {

        setSaved(true);

        setMessage(
          (nickname.trim() || pokemon.name) +
          ' agora faz parte da sua coleção!'
        );

      } else {

        setMessage(
          'Este Pokémon já está na sua coleção.'
        );

      }

    } catch (error) {

      setMessage(
        'Não foi possível salvar. Tente novamente.'
      );

    } finally {

      lock.current = false;
      setSaving(false);

    }
  }

  function finish() {
    navigation.popToTop();
  }

  return (

    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >

      <View style={styles.celebration}>

        <View style={styles.trophy}>

          <Ionicons
            name="trophy"
            size={42}
            color={colors.primaryDark}
          />

        </View>

        <Text style={styles.tag}>
          NOVO COMPANHEIRO
        </Text>

        <Text style={styles.title}>
          Parabéns, treinador!
        </Text>

        <Text style={styles.subtitle}>
          Você realizou uma captura.
          Agora personalize seu novo Pokémon!
        </Text>

      </View>

      <View style={styles.pokemonCard}>

        <View style={styles.cardHeader}>

          <Text style={styles.id}>
            {formatId(pokemon.id)}
          </Text>

          <Ionicons
            name="checkmark-circle"
            size={26}
            color={colors.success}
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
              size={80}
              color={mainColor}
            />

          )}

        </View>

        <Text style={styles.originalLabel}>
          Nome original
        </Text>

        <Text style={styles.pokemonName}>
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

              <Text style={styles.typeText}>
                {type.name}
              </Text>

            </View>

          ))}

        </View>

      </View>

      <View style={styles.formCard}>

        <View style={styles.formHeader}>

          <Ionicons
            name="pencil-outline"
            size={24}
            color={colors.primary}
          />

          <Text style={styles.formTitle}>
            Escolha um apelido
          </Text>

        </View>

        <Text style={styles.description}>
          Dê um nome especial ao seu novo
          companheiro de aventuras.
        </Text>

        <TextInput
          style={styles.input}
          placeholder={pokemon.name}
          placeholderTextColor="#94A3B8"
          value={nickname}
          onChangeText={setNickname}
          maxLength={30}
          editable={!saving && !saved}
          autoCapitalize="words"
        />

        <Text style={styles.counter}>
          {nickname.length}/30 caracteres
        </Text>

        <View style={styles.tip}>

          <Ionicons
            name="information-circle-outline"
            size={23}
            color={colors.primaryDark}
          />

          <Text style={styles.tipText}>
            Se deixar o campo vazio, o nome
            original será utilizado.
          </Text>

        </View>

        {message !== '' && (

          <View
            style={[
              styles.feedback,
              {
                backgroundColor:
                  saved ? '#DCFCE7' : '#FEE2E2'
              }
            ]}
          >

            <Ionicons
              name={
                saved
                  ? 'checkmark-circle'
                  : 'alert-circle'
              }
              size={24}
              color={
                saved
                  ? colors.success
                  : colors.danger
              }
            />

            <Text
              style={[
                styles.feedbackText,
                {
                  color:
                    saved ? '#166534' : '#991B1B'
                }
              ]}
            >
              {message}
            </Text>

          </View>

        )}

        <TouchableOpacity
          style={[
            styles.saveButton,
            saving && { opacity: 0.6 }
          ]}
          disabled={saving}
          onPress={saved ? finish : confirmSave}
        >

          {saving ? (

            <ActivityIndicator color="#FFFFFF" />

          ) : (

            <Ionicons
              name={
                saved
                  ? 'compass-outline'
                  : 'bookmark-outline'
              }
              size={23}
              color="#FFFFFF"
            />

          )}

          <Text style={styles.saveText}>

            {saving
              ? 'Salvando...'
              : saved
              ? 'Continuar aventura'
              : 'Salvar na coleção'}

          </Text>

        </TouchableOpacity>

        {!saved && (

          <TouchableOpacity
            style={styles.backButton}
            onPress={finish}
            disabled={saving}
          >

            <Text style={styles.backText}>
              Voltar sem salvar
            </Text>

          </TouchableOpacity>

        )}

      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: colors.background
  },

  content: {
    padding: 20,
    paddingBottom: 40
  },

  celebration: {
    alignItems: 'center',
    paddingVertical: 15,
    marginBottom: 20
  },

  trophy: {
    width: 85,
    height: 85,
    borderRadius: 30,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18
  },

  tag: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
    color: colors.primary
  },

  title: {
    fontSize: 29,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginTop: 8
  },

  subtitle: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 10
  },

  pokemonCard: {
    backgroundColor: colors.surface,
    borderRadius: 25,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    marginBottom: 20
  },

  cardHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },

  id: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.textSecondary
  },

  imageArea: {
    width: 180,
    height: 180,
    borderRadius: 90,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 15
  },

  image: {
    width: 170,
    height: 170
  },

  originalLabel: {
    fontSize: 12,
    color: colors.textSecondary
  },

  pokemonName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 5
  },

  types: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12
  },

  typeBadge: {
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 20
  },

  typeText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: 'bold'
  },

  formCard: {
    backgroundColor: colors.surface,
    borderRadius: 25,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border
  },

  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },

  formTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: colors.text
  },

  description: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.textSecondary,
    marginTop: 10,
    marginBottom: 16
  },

  input: {
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: 15,
    padding: 15,
    fontSize: 17,
    color: colors.text
  },

  counter: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'right',
    marginTop: 7
  },

  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    padding: 13,
    borderRadius: 13,
    gap: 8,
    marginVertical: 18
  },

  tipText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: colors.primaryDark
  },

  feedback: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 13,
    gap: 8,
    marginBottom: 15
  },

  feedbackText: {
    flex: 1,
    fontSize: 14,
    fontWeight: 'bold'
  },

  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryDark,
    padding: 16,
    borderRadius: 15,
    gap: 8
  },

  saveText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold'
  },

  backButton: {
    alignItems: 'center',
    padding: 15,
    marginTop: 5
  },

  backText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: 'bold'
  }

});
