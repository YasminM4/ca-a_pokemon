
import React, {
  useState,
  useCallback,
  useRef
} from 'react';

import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  StyleSheet
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useFocusEffect } from
  '@react-navigation/native';

import {
  colors,
  getTypeColor
} from '../theme/colors';

import { formatId } from '../models/pokemon';

import {
  getCollection,
  releasePokemon
} from '../services/storage';

export default function MeusPokemon({
  navigation
}) {

  const [collection, setCollection] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [message, setMessage] = useState('');

  const lock = useRef(false);

  const loadCollection = useCallback(async () => {

    setLoading(true);
    setError('');

    try {

      const data = await getCollection();

      setCollection(
        [...data].sort(
          (a, b) =>
            new Date(b.capturedAt) -
            new Date(a.capturedAt)
        )
      );

    } catch (err) {

      setError(
        'Não foi possível carregar sua coleção.'
      );

    } finally {

      setLoading(false);

    }

  }, []);

  useFocusEffect(
    useCallback(() => {

      loadCollection();

    }, [loadCollection])
  );

  function formatDate(date) {

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
      return 'Data indisponível';
    }

    return (
      value.toLocaleDateString('pt-BR') +
      ' às ' +
      value.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
      })
    );
  }

  function openReleaseModal(pokemon) {

    setMessage('');
    setSelected(pokemon);

  }

  function closeReleaseModal() {

    if (!lock.current) {
      setSelected(null);
    }

  }

  async function confirmRelease() {

    if (!selected || lock.current) {
      return;
    }

    lock.current = true;
    setRemoving(true);

    try {

      const updated = await releasePokemon(
        selected.id
      );

      setCollection(
        [...updated].sort(
          (a, b) =>
            new Date(b.capturedAt) -
            new Date(a.capturedAt)
        )
      );

      setMessage(
        (selected.nickname || selected.name) +
        ' voltou para a natureza!'
      );

      setSelected(null);

    } catch (err) {

      setMessage(
        'Não foi possível libertar o Pokémon. Tente novamente.'
      );

    } finally {

      lock.current = false;
      setRemoving(false);

    }
  }

  function renderHeader() {

    return (

      <View>

        <View style={styles.header}>

          <View style={styles.headerIcon}>

            <Ionicons
              name="book"
              size={30}
              color="#FFFFFF"
            />

          </View>

          <View style={styles.headerText}>

            <Text style={styles.title}>
              Minha coleção
            </Text>

            <Text style={styles.subtitle}>
              Seu diário de aventuras
            </Text>

          </View>

        </View>

        <View style={styles.banner}>

          <View style={styles.bannerContent}>

            <Text style={styles.bannerLabel}>
              POKÉMON CAPTURADOS
            </Text>

            <Text style={styles.total}>
              {loading || error
                ? '—'
                : collection.length}
            </Text>

            <Text style={styles.bannerText}>
              Cada captura conta uma história.
            </Text>

          </View>

          <View style={styles.trophy}>

            <Ionicons
              name="trophy"
              size={40}
              color={colors.accent}
            />

          </View>

        </View>

        {message !== '' && !selected && (

          <View style={styles.notice}>

            <Ionicons
              name="information-circle"
              size={24}
              color={colors.primaryDark}
            />

            <Text style={styles.noticeText}>
              {message}
            </Text>

          </View>

        )}

        <Text style={styles.sectionTitle}>
          Meus companheiros
        </Text>

        <Text style={styles.sectionSubtitle}>
          Suas capturas mais recentes primeiro
        </Text>

      </View>
    );
  }

  function renderPokemon({ item }) {

    const mainColor = getTypeColor(
      item.types[0]?.key
    );

    return (

      <View style={styles.pokemonCard}>

        <View style={styles.cardTop}>

          <View
            style={[
              styles.imageArea,
              {
                backgroundColor: mainColor + '20'
              }
            ]}
          >

            {item.image ? (

              <Image
                source={{ uri: item.image }}
                style={styles.image}
                resizeMode="contain"
              />

            ) : (

              <Ionicons
                name="image-outline"
                size={45}
                color={mainColor}
              />

            )}

          </View>

          <View style={styles.info}>

            <Text style={styles.id}>
              {formatId(item.id)}
            </Text>

            <Text style={styles.nickname}>
              {item.nickname || item.name}
            </Text>

            <Text style={styles.originalName}>
              Original: {item.name}
            </Text>

            <View style={styles.types}>

              {item.types.map(type => (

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

        </View>

        <View style={styles.separator} />

        <View style={styles.dateArea}>

          <Ionicons
            name="calendar-outline"
            size={18}
            color={colors.primary}
          />

          <Text style={styles.dateText}>
            Capturado em {formatDate(item.capturedAt)}
          </Text>

        </View>

        <TouchableOpacity
          style={styles.releaseButton}
          onPress={() => openReleaseModal(item)}
        >

          <Ionicons
            name="leaf-outline"
            size={19}
            color="#B91C1C"
          />

          <Text style={styles.releaseText}>
            Libertar Pokémon
          </Text>

        </TouchableOpacity>

      </View>

    );
  }

  function renderEmpty() {

    if (loading) {

      return (

        <View style={styles.emptyCard}>

          <ActivityIndicator
            size="large"
            color={colors.primary}
          />

          <Text style={styles.emptyTitle}>
            Carregando coleção...
          </Text>

        </View>

      );
    }

    if (error) {

      return (

        <View style={styles.emptyCard}>

          <Ionicons
            name="alert-circle-outline"
            size={55}
            color={colors.danger}
          />

          <Text style={styles.emptyTitle}>
            Algo deu errado
          </Text>

          <Text style={styles.emptyText}>
            {error}
          </Text>

          <TouchableOpacity
            style={styles.exploreButton}
            onPress={loadCollection}
          >

            <Text style={styles.exploreText}>
              Tentar novamente
            </Text>

          </TouchableOpacity>

        </View>

      );
    }

    return (

      <View style={styles.emptyCard}>

        <View style={styles.emptyIcon}>

          <Ionicons
            name="albums-outline"
            size={55}
            color={colors.primary}
          />

        </View>

        <Text style={styles.emptyTitle}>
          Sua coleção está vazia
        </Text>

        <Text style={styles.emptyText}>
          Uma grande aventura começa com
          a primeira captura. Explore a região
          e encontre seu primeiro Pokémon!
        </Text>

        <TouchableOpacity
          style={styles.exploreButton}
          onPress={() =>
            navigation.navigate('Avistamentos')
          }
        >

          <Ionicons
            name="compass-outline"
            size={22}
            color="#FFFFFF"
          />

          <Text style={styles.exploreText}>
            Começar aventura
          </Text>

        </TouchableOpacity>

      </View>

    );
  }

  return (

    <View style={styles.container}>

      <FlatList
        data={loading || error ? [] : collection}

        keyExtractor={item => String(item.id)}

        renderItem={renderPokemon}

        ListHeaderComponent={renderHeader()}

        ListEmptyComponent={renderEmpty()}

        contentContainerStyle={styles.list}

        showsVerticalScrollIndicator={false}
      />

      <Modal
        visible={selected !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={closeReleaseModal}
      >

        <View style={styles.overlay}>

          <View style={styles.modalCard}>

            <View style={styles.modalIcon}>

              <Ionicons
                name="leaf-outline"
                size={38}
                color={colors.primaryDark}
              />

            </View>

            <Text style={styles.modalTitle}>
              Hora de dizer adeus?
            </Text>

            <Text style={styles.modalText}>
              Deseja realmente libertar
              {' '}
              {selected?.nickname || selected?.name}
              ?
            </Text>

            <Text style={styles.modalWarning}>
              O Pokémon será removido
              permanentemente da sua coleção.
            </Text>

            {message !== '' && (

              <Text style={styles.modalError}>
                {message}
              </Text>

            )}

            <TouchableOpacity
              style={[
                styles.confirmButton,
                removing && { opacity: 0.6 }
              ]}
              onPress={confirmRelease}
              disabled={removing}
            >

              {removing ? (

                <ActivityIndicator
                  color="#FFFFFF"
                />

              ) : (

                <Text style={styles.confirmText}>
                  Sim, libertar
                </Text>

              )}

            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={closeReleaseModal}
              disabled={removing}
            >

              <Text style={styles.cancelText}>
                Cancelar
              </Text>

            </TouchableOpacity>

          </View>

        </View>

      </Modal>

    </View>

  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: colors.background
  },

  list: {
    padding: 18,
    paddingBottom: 35
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 22
  },

  headerIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },

  headerText: {
    flex: 1
  },

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: colors.text
  },

  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4
  },

  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryDark,
    borderRadius: 25,
    padding: 22,
    marginBottom: 22
  },

  bannerContent: {
    flex: 1
  },

  bannerLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
    color: '#A7F3D0'
  },

  total: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginVertical: 5
  },

  bannerText: {
    fontSize: 12,
    color: '#D1FAE5'
  },

  trophy: {
    width: 75,
    height: 75,
    borderRadius: 25,
    backgroundColor: '#FFFFFF20',
    alignItems: 'center',
    justifyContent: 'center'
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text
  },

  sectionSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 5,
    marginBottom: 18
  },

  pokemonCard: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 15,
    marginBottom: 15
  },

  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15
  },

  imageArea: {
    width: 105,
    height: 115,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center'
  },

  image: {
    width: 100,
    height: 105
  },

  info: {
    flex: 1
  },

  id: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.textSecondary
  },

  nickname: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 4
  },

  originalName: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4
  },

  types: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 10
  },

  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15
  },

  typeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: colors.text
  },

  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14
  },

  dateArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 14
  },

  dateText: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary
  },

  releaseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    padding: 12,
    gap: 8
  },

  releaseText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#B91C1C'
  },

  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: 25,
    padding: 25,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center'
  },

  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 35,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10
  },

  emptyTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginTop: 12
  },

  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 10
  },

  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryDark,
    padding: 15,
    borderRadius: 14,
    marginTop: 20,
    gap: 8
  },

  exploreText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF'
  },

  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 14,
    padding: 13,
    marginBottom: 18,
    gap: 8
  },

  noticeText: {
    flex: 1,
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: 'bold'
  },

  overlay: {
    flex: 1,
    backgroundColor: '#00000080',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25
  },

  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderRadius: 28,
    padding: 25,
    alignItems: 'center'
  },

  modalIcon: {
    width: 80,
    height: 80,
    borderRadius: 28,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18
  },

  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center'
  },

  modalText: {
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
    lineHeight: 23,
    marginTop: 14
  },

  modalWarning: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 10,
    marginBottom: 22
  },

  modalError: {
    color: colors.danger,
    textAlign: 'center',
    marginBottom: 12
  },

  confirmButton: {
    width: '100%',
    backgroundColor: '#DC2626',
    borderRadius: 14,
    padding: 15,
    alignItems: 'center'
  },

  confirmText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold'
  },

  cancelButton: {
    width: '100%',
    backgroundColor: colors.mint,
    borderRadius: 14,
    padding: 15,
    alignItems: 'center',
    marginTop: 10
  },

  cancelText: {
    color: colors.primaryDark,
    fontSize: 15,
    fontWeight: 'bold'
  }

});
