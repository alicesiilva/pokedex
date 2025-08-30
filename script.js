const pokemonList = document.getElementById('pokemonList');
const loadMoreButton = document.getElementById('loadMoreButton');
const modal = document.getElementById('modal');
const closeButton = document.querySelector('.close-button');
const pokemonDetailsDiv = document.getElementById('pokemonDetails');

const maxRecords = 151;
const limit = 10;
let offset = 0;

// Classe para estruturar os dados do Pokémon
class Pokemon {
    number;
    name;
    type;
    types = [];
    photo;
    height;
    weight;
    abilities = [];
    stats = [];
}

// Função para converter dados da API para o nosso objeto Pokemon
function convertPokemonApiDetailToPokemon(pokemonDetail) {
    const pokemon = new Pokemon();
    pokemon.number = pokemonDetail.id;
    pokemon.name = pokemonDetail.name;

    const types = pokemonDetail.types.map((typeSlot) => typeSlot.type.name);
    const [type] = types;
    pokemon.types = types;
    pokemon.type = type;

    pokemon.photo = pokemonDetail.sprites.other.dream_world.front_default || pokemonDetail.sprites.front_default;
    pokemon.height = pokemonDetail.height / 10;
    pokemon.weight = pokemonDetail.weight / 10;
    pokemon.abilities = pokemonDetail.abilities.map(a => a.ability.name);
    pokemon.stats = pokemonDetail.stats.map(s => ({
        name: s.stat.name,
        base_stat: s.base_stat
    }));

    return pokemon;
}

// Função para buscar e converter os detalhes de um Pokémon
async function getPokemonDetails(pokemon) {
    const response = await fetch(pokemon.url);
    const pokemonDetail = await response.json();
    return convertPokemonApiDetailToPokemon(pokemonDetail);
}

// Função para buscar a lista de Pokémon
async function getPokemons(offset, limit) {
    const url = `https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${limit}`;
    const response = await fetch(url);
    const jsonBody = await response.json();
    const pokemons = jsonBody.results;

    const detailRequests = pokemons.map(getPokemonDetails);
    const pokemonsDetails = await Promise.all(detailRequests);

    return pokemonsDetails;
}

// Função para gerar o HTML do card do Pokémon na lista
function createPokemonCard(pokemon) {
    return `
        <li class="pokemon-card ${pokemon.type}" onclick="showPokemonDetails(${pokemon.number})">
            <span class="number">#${pokemon.number}</span>
            <span class="name">${pokemon.name}</span>
            <div class="detail">
                <ol class="types">
                    ${pokemon.types.map((type) => `<li class="type ${type}">${type}</li>`).join('')}
                </ol>
                <img src="${pokemon.photo}" alt="${pokemon.name}">
            </div>
        </li>
    `;
}

// Função para carregar os Pokémon na tela
function loadPokemonItems(offset, limit) {
    getPokemons(offset, limit).then((pokemons = []) => {
        const newHtml = pokemons.map(createPokemonCard).join('');
        pokemonList.innerHTML += newHtml;
    });
}

// Função para buscar e exibir os detalhes completos de um Pokémon no modal
async function showPokemonDetails(pokemonId) {
    const url = `https://pokeapi.co/api/v2/pokemon/${pokemonId}`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        const pokemon = convertPokemonApiDetailToPokemon(data);

        pokemonDetailsDiv.innerHTML = `
            <div class="pokemon-header ${pokemon.type}">
                <h2>#${pokemon.number} - ${pokemon.name}</h2>
                <img src="${pokemon.photo}" alt="${pokemon.name}">
            </div>
            <div class="pokemon-body">
                <p><strong>Tipo(s):</strong> ${pokemon.types.join(', ')}</p>
                <p><strong>Altura:</strong> ${pokemon.height} m</p>
                <p><strong>Peso:</strong> ${pokemon.weight} kg</p>
                <p><strong>Habilidades:</strong> ${pokemon.abilities.join(', ')}</p>
                <h3>Estatísticas:</h3>
                <div class="stats">
                    ${pokemon.stats.map(stat => `
                        <div class="stat-item">
                            <strong>${stat.base_stat}</strong>
                            <span>${stat.name.replace('-', ' ')}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        modal.style.display = 'flex';
    } catch (error) {
        console.error("Erro ao carregar detalhes do Pokémon:", error);
    }
}

// Carrega os primeiros Pokémon ao iniciar a página
loadPokemonItems(offset, limit);

// Adiciona o evento de clique no botão "Carregar mais"
loadMoreButton.addEventListener('click', () => {
    offset += limit;
    const qtdRecordsWithNextPage = offset + limit;

    if (qtdRecordsWithNextPage >= maxRecords) {
        const newLimit = maxRecords - offset;
        loadPokemonItems(offset, newLimit);
        loadMoreButton.parentElement.removeChild(loadMoreButton);
    } else {
        loadPokemonItems(offset, limit);
    }
});

// Evento para fechar o modal
closeButton.addEventListener('click', () => {
    modal.style.display = 'none';
});

// Fecha o modal se o usuário clicar fora dele
window.addEventListener('click', (event) => {
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});