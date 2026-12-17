
const typeNames = {
  normal: 'Normal',
  fire: 'Fogo',
  water: 'Água',
  electric: 'Elétrico',
  grass: 'Planta',
  ice: 'Gelo',
  fighting: 'Lutador',
  poison: 'Venenoso',
  ground: 'Terrestre',
  flying: 'Voador',
  psychic: 'Psíquico',
  bug: 'Inseto',
  rock: 'Pedra',
  ghost: 'Fantasma',
  dragon: 'Dragão',
  dark: 'Sombrio',
  steel: 'Aço',
  fairy: 'Fada'
};

export function formatName(name) {
  if (!name) return '';

  return name.charAt(0).toUpperCase()
    + name.slice(1);
}

export function translateType(type) {
  return typeNames[type] || type;
}

export function formatId(id) {
  return '#' + String(id).padStart(3, '0');
}

export function createPokemon(data) {
  return {
    id: data.id,

    name: formatName(data.name),

    image:
      data.sprites.other?.['official-artwork']
        ?.front_default ||
      data.sprites.front_default,

    types: data.types.map(item => ({
      key: item.type.name,
      name: translateType(item.type.name)
    })),

    height: data.height / 10,

    weight: data.weight / 10
  };
}
