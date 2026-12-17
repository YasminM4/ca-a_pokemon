
import { createPokemon } from '../models/pokemon';

const API_URL = 'https://pokeapi.co/api/v2/pokemon';

const TOTAL_POKEMON = 386;
const TOTAL_ENCONTROS = 20;

export async function fetchPokemon(id) {
  const response = await fetch(`${API_URL}/${id}`);

  if (!response.ok) {
    throw new Error(
      'Não foi possível encontrar o Pokémon.'
    );
  }

  const data = await response.json();

  return createPokemon(data);
}

export async function fetchRandomPokemons() {
  const selectedIds = new Set();

  while (selectedIds.size < TOTAL_ENCONTROS) {
    const randomId =
      Math.floor(Math.random() * TOTAL_POKEMON) + 1;

    selectedIds.add(randomId);
  }

  const ids = Array.from(selectedIds);

  const pokemons = await Promise.all(
    ids.map(id => fetchPokemon(id))
  );

  return pokemons;
}
