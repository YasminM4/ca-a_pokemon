
import AsyncStorage from
  '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@pokequest_collection';

// Carregar os Pokémon da coleção
export async function getCollection() {
  const data = await AsyncStorage.getItem(
    STORAGE_KEY
  );

  return data ? JSON.parse(data) : [];
}

// Verificar se o Pokémon já foi capturado
export async function isCaptured(id) {
  const collection = await getCollection();

  return collection.some(
    pokemon => pokemon.id === id
  );
}

// Salvar um Pokémon capturado
export async function savePokemon(
  pokemon,
  nickname = ''
) {
  const collection = await getCollection();

  const alreadyCaptured = collection.some(
    item => item.id === pokemon.id
  );

  if (alreadyCaptured) {
    return false;
  }

  const newPokemon = {
    ...pokemon,

    nickname:
      nickname.trim() || pokemon.name,

    capturedAt:
      pokemon.capturedAt ||
      new Date().toISOString()
  };

  const updatedCollection = [
    ...collection,
    newPokemon
  ];

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedCollection)
  );

  return true;
}

// Libertar um Pokémon
export async function releasePokemon(id) {
  const collection = await getCollection();

  const updatedCollection = collection.filter(
    pokemon => pokemon.id !== id
  );

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedCollection)
  );

  return updatedCollection;
}
