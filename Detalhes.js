
import React, {
  useState,
  useRef,
  useCallback
} from 'react';

import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { Accelerometer } from 'expo-sensors';

import { useFocusEffect } from
  '@react-navigation/native';

import {
  colors,
  getTypeColor
} from '../theme/colors';

import { formatId } from '../models/pokemon';

import { isCaptured } from '../services/storage';

const MOVEMENT_LIMIT = 1.8;
const CAPTURE_CHANCE = 0.75;

export default function Detalhes({
  route,
  navigation
}) {

  const { pokemon } = route.params;

  const [status, setStatus] = useState('checking');
  const [movement, setMovement] = useState(0);
  const [message, setMessage] = useState('');

  const subscription = useRef(null);
  const attempt = useRef(0);
  const active = useRef(false);
  const capturedAt = useRef(null);

  const scale = useRef(
    new Animated.Value(1)
  ).current;

  const mainColor = getTypeColor(
    pokemon.types[0]?.key
  );

  const stopSensor = useCallback(() => {

    attempt.current += 1;
    active.current = false;

    if (subscription.current) {
      subscription.current.remove();
      subscription.current = null;
    }

  }, []);

  const checkCollection = useCallback(async () => {

    stopSensor();

    const currentAttempt = attempt.current;

    setStatus('checking');
    setMessage('');

    try {

      const exists = await isCaptured(pokemon.id);

      if (currentAttempt !== attempt.current) {
        return;
      }

      setStatus(
        exists ? 'captured' : 'ready'
      );

    } catch (error) {

      if (currentAttempt !== attempt.current) {
        return;
      }

      setStatus('storageError');

      setMessage(
        'Não foi possível verificar sua coleção.'
      );
    }

  }, [pokemon.id, stopSensor]);

  useFocusEffect(
    useCallback(() => {

      setMovement(0);
      capturedAt.current = null;

      checkCollection();

      return () => {
        stopSensor();
        scale.stopAnimation();
        scale.setValue(1);
      };

    }, [checkCollection, stopSensor, scale])
  );

  function animatePokeball() {

    scale.setValue(1);

    Animated.sequence([

      Animated.timing(scale, {
        toValue: 1.3,
        duration: 180,
        useNativeDriver: true
      }),

      Animated.timing(scale, {
        toValue: 0.8,
        duration: 180,
        useNativeDriver: true
      }),

      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true
      })

    ]).start();
  }

  async function startCapture() {

    stopSensor();

    const currentAttempt = attempt.current;

    setMovement(0);
    setMessage('');
    setStatus('preparing');

    try {

      const available =
        await Accelerometer.isAvailableAsync();

      if (currentAttempt !== attempt.current) {
        return;
      }

      if (!available) {
        setStatus('error');

        setMessage(
          'Acelerômetro indisponível. Teste em um celular físico.'
        );

        return;
      }

      const permission =
        await Accelerometer.requestPermissionsAsync();

      if (currentAttempt !== attempt.current) {
        return;
      }

      if (!permission.granted) {
        setStatus('error');

        setMessage(
          'Permita o acesso aos sensores de movimento.'
        );

        return;
      }

      Accelerometer.setUpdateInterval(100);

      active.current = true;

      setStatus('waiting');

      subscription.current =
        Accelerometer.addListener(({ x, y, z }) => {

          if (
            !active.current ||
            currentAttempt !== attempt.current
          ) {
            return;
          }

          const intensity = Math.sqrt(
            x * x + y * y + z * z
          );

          setMovement(intensity);

          if (intensity >= MOVEMENT_LIMIT) {

            stopSensor();

            const success =
              Math.random() < CAPTURE_CHANCE;

            if (success) {

              capturedAt.current =
                new Date().toISOString();

              setStatus('success');

              setMessage(
                pokemon.name +
                ' foi capturado com sucesso!'
              );

            } else {

              setStatus('escaped');

              setMessage(
                pokemon.name +
                ' escapou da Pokébola!'
              );

            }

            animatePokeball();
          }

        });

    } catch (error) {

      if (currentAttempt !== attempt.current) {
        return;
      }

      stopSensor();

      setStatus('error');

      setMessage(
        'Não foi possível iniciar o sensor.'
      );
    }
  }

  function cancelCapture() {

    stopSensor();

    setMovement(0);
    setMessage('');
    setStatus('ready');
  }

  function registerPokemon() {

    stopSensor();

    navigation.replace('Apelido', {

      pokemon: {
        ...pokemon,
        capturedAt: capturedAt.current
      }

    });
  }

  function renderCaptureButton() {

    if (status === 'checking') {
      return (
        <Text style={styles.instruction}>
          Verificando sua coleção...
        </Text>
      );
    }

    if (status === 'storageError') {
      return (
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={checkCollection}
        >
          <Text style={styles.primaryText}>
            Verificar novamente
          </Text>
        </TouchableOpacity>
      );
    }

    if (status === 'captured') {
      return (
        <View style={styles.successBox}>

          <Ionicons
            name="checkmark-circle"
            size={25}
            color={colors.success}
          />

          <Text style={styles.successText}>
            Este Pokémon já está na sua coleção!
          </Text>

        </View>
      );
    }

    if (
      status === 'waiting' ||
      status === 'preparing'
    ) {
      return (
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={cancelCapture}
        >

          <Text style={styles.cancelText}>
            Cancelar captura
          </Text>

        </TouchableOpacity>
      );
    }

    if (status === 'success') {
      return (
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={registerPokemon}
        >

          <Ionicons
            name="checkmark-circle-outline"
            size={23}
            color="#FFFFFF"
          />

          <Text style={styles.primaryText}>
            Registrar Pokémon
          </Text>

        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        style={styles.primaryButton}
        onPress={startCapture}
      >

        <Ionicons
          name="radio-button-on"
          size={23}
          color="#FFFFFF"
        />

        <Text style={styles.primaryText}>

          {status === 'escaped' ||
          status === 'error'
            ? 'Tentar novamente'
            : 'Capturar Pokémon'}

        </Text>

      </TouchableOpacity>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >

      <View
        style={[
          styles.hero,
          {
            backgroundColor: mainColor + '20'
          }
        ]}
      >

        <View style={styles.heroHeader}>

          <Text style={styles.id}>
            {formatId(pokemon.id)}
          </Text>

          <Ionicons
            name="leaf-outline"
            size={25}
            color={colors.primaryDark}
          />

        </View>

        {pokemon.image ? (

          <Image
            source={{ uri: pokemon.image }}
            style={styles.image}
            resizeMode="contain"
          />

        ) : (

          <Ionicons
            name="image-outline"
            size={100}
            color={mainColor}
          />

        )}

        <Text style={styles.name}>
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
                    getTypeColor(type.key) + '30'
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

      <Text style={styles.sectionTitle}>
        Características
      </Text>

      <View style={styles.stats}>

        <View style={styles.statCard}>

          <Ionicons
            name="resize-outline"
            size={27}
            color={colors.primary}
          />

          <Text style={styles.statLabel}>
            Altura
          </Text>

          <Text style={styles.statValue}>
            {pokemon.height} m
          </Text>

        </View>

        <View style={styles.statCard}>

          <Ionicons
            name="scale-outline"
            size={27}
            color={colors.primary}
          />

          <Text style={styles.statLabel}>
            Peso
          </Text>

          <Text style={styles.statValue}>
            {pokemon.weight} kg
          </Text>

        </View>

      </View>

      <View style={styles.captureCard}>

        <Text style={styles.captureTitle}>
          Estação de captura
        </Text>

        <Text style={styles.instruction}>

          {status === 'waiting'
            ? 'Movimente o celular sem soltá-lo!'
            : status === 'preparing'
            ? 'Preparando o sensor...'
            : 'Prepare sua Pokébola para uma nova captura.'}

        </Text>

        <Animated.View
          style={[
            styles.pokeball,
            {
              transform: [{ scale }]
            }
          ]}
        >

          <View style={styles.ballTop} />

          <View style={styles.ballLine} />

          <View style={styles.ballCenter} />

        </Animated.View>

        {status === 'waiting' && (

          <View style={styles.sensorArea}>

            <Text style={styles.sensorText}>
              Intensidade: {movement.toFixed(2)} g
            </Text>

            <View style={styles.progressBackground}>

              <View
                style={[
                  styles.progressFill,
                  {
                    width:
                      Math.min(
                        movement / MOVEMENT_LIMIT * 100,
                        100
                      ) + '%'
                  }
                ]}
              />

            </View>

            <Text style={styles.sensorHint}>
              Objetivo: {MOVEMENT_LIMIT} g
            </Text>

          </View>

        )}

        {message !== '' && (

          <View
            style={[
              styles.feedback,
              {
                backgroundColor:
                  status === 'success'
                    ? '#DCFCE7'
                    : '#FEE2E2'
              }
            ]}
          >

            <Ionicons
              name={
                status === 'success'
                  ? 'checkmark-circle'
                  : 'alert-circle'
              }
              size={24}
              color={
                status === 'success'
                  ? colors.success
                  : colors.danger
              }
            />

            <Text
              style={[
                styles.feedbackText,
                {
                  color:
                    status === 'success'
                      ? '#166534'
                      : '#991B1B'
                }
              ]}
            >
              {message}
            </Text>

          </View>

        )}

        {renderCaptureButton()}

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >

          <Text style={styles.backText}>
            Voltar para a aventura
          </Text>

        </TouchableOpacity>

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
    padding: 18,
    paddingBottom: 35
  },

  hero: {
    borderRadius: 28,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24
  },

  heroHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },

  id: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primaryDark
  },

  image: {
    width: 220,
    height: 220
  },

  name: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center'
  },

  types: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12
  },

  typeBadge: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20
  },

  typeText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.text
  },

  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12
  },

  stats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 22
  },

  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center'
  },

  statLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 8
  },

  statValue: {
    fontSize: 23,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 4
  },

  captureCard: {
    backgroundColor: colors.surface,
    borderRadius: 25,
    padding: 22,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center'
  },

  captureTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: colors.text
  },

  instruction: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 10
  },

  pokeball: {
    width: 115,
    height: 115,
    borderRadius: 60,
    backgroundColor: '#FFFFFF',
    borderWidth: 5,
    borderColor: colors.primaryDark,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 25
  },

  ballTop: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height: '50%',
    backgroundColor: colors.primary
  },

  ballLine: {
    position: 'absolute',
    width: '100%',
    height: 7,
    backgroundColor: colors.primaryDark
  },

  ballCenter: {
    width: 31,
    height: 31,
    borderRadius: 16,
    backgroundColor: colors.accent,
    borderWidth: 5,
    borderColor: colors.primaryDark
  },

  sensorArea: {
    width: '100%',
    marginBottom: 20
  },

  sensorText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8
  },

  progressBackground: {
    height: 12,
    backgroundColor: colors.mint,
    borderRadius: 10,
    overflow: 'hidden'
  },

  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 10
  },

  sensorHint: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 6
  },

  primaryButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryDark,
    padding: 16,
    borderRadius: 15,
    gap: 8
  },

  primaryText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold'
  },

  cancelButton: {
    width: '100%',
    backgroundColor: '#FEE2E2',
    padding: 16,
    borderRadius: 15,
    alignItems: 'center'
  },

  cancelText: {
    color: '#B91C1C',
    fontWeight: 'bold',
    fontSize: 15
  },

  feedback: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    marginBottom: 16,
    gap: 10
  },

  feedbackText: {
    flex: 1,
    fontSize: 14,
    fontWeight: 'bold'
  },

  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    padding: 14,
    borderRadius: 14,
    gap: 8
  },

  successText: {
    flex: 1,
    fontSize: 14,
    color: '#166534',
    fontWeight: 'bold'
  },

  backButton: {
    padding: 15,
    marginTop: 5
  },

  backText: {
    color: colors.primaryDark,
    fontSize: 14,
    fontWeight: 'bold'
  }

});
