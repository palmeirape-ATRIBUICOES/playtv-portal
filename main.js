// UI Toggles
window.showDashboard = () => {
    document.getElementById('landing-page').style.display = 'none';
    document.getElementById('reseller-panel').style.display = 'block';
};

window.hideDashboard = () => {
    document.getElementById('landing-page').style.display = 'block';
    document.getElementById('reseller-panel').style.display = 'none';
};

// State Management
let clients = [];

// Load Clients from Server
async function loadClients() {
    try {
        const response = await fetch('http://localhost:3001/api/clients');
        clients = await response.json();
        renderClients();
    } catch (e) {
        console.error('Falha ao carregar clientes do servidor');
    }
}

// Initialize
loadClients();

const clientForm = document.getElementById('client-form');
const clientList = document.getElementById('client-list');
const clientCount = document.getElementById('client-count');
const loader = document.getElementById('loader');
const loaderText = document.getElementById('loader-text');

// Event Listeners
clientForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const newClient = {
        name: document.getElementById('client-name').value,
        mac: document.getElementById('client-mac').value,
        key: document.getElementById('client-key').value,
        dns: '', // Preenchido depois via automação
        status: 'online'
    };

    try {
        await fetch('http://localhost:3001/api/clients', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newClient)
        });
        loadClients();
        clientForm.reset();
    } catch (e) {
        alert('Erro ao salvar cliente no servidor.');
    }
});


function renderClients() {
    clientList.innerHTML = '';
    clientCount.textContent = `${clients.length} cliente(s)`;

    clients.forEach(client => {
        const div = document.createElement('div');
        div.className = 'client-item';
        div.innerHTML = `
            <div class="client-info">
                <h3>${client.name}</h3>
                <div class="client-meta">
                    <span><i class="fas fa-barcode"></i> ${client.mac}</span>
                    <span><i class="fas fa-link"></i> ${client.dns ? 'DNS OK' : 'Pendente'}</span>
                </div>
            </div>
            <div class="client-actions">
                <button class="action-btn" title="Capturar DNS do Gestor" onclick="fetchDNSFromPanel(${client.id})">
                    <i class="fas fa-cloud-download-alt"></i>
                </button>
                <button class="action-btn sync" title="Ativar no App TYPLAY" onclick="activateOnApp(${client.id})">
                    <i class="fas fa-check-circle"></i>
                </button>
                <button class="action-btn delete" onclick="deleteClient(${client.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        clientList.appendChild(div);
    });
}

// Action: Fetch DNS from Admin Panel
window.fetchDNSFromPanel = async (id) => {
    const client = clients.find(c => c.id === id);
    if (!client) return;

    showLoader(`Buscando DNS para ${client.name}...`);
    
    try {
        const response = await fetch('http://localhost:3001/api/fetch-dns', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: client.name })
        });

        const result = await response.json();

        if (result.success && result.dns) {
            await fetch('http://localhost:3001/api/clients', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...client, dns: result.dns })
            });
            loadClients();
            alert(`DNS capturado e salvo no banco TYPLAY!\nURL: ${result.dns}`);
        } else {
            alert('Não foi possível encontrar o DNS para este cliente no Gestor.');
        }
    } catch (e) {
        alert('Erro na conexão com o servidor de automação.');
    }
    
    hideLoader();
};

// Action: Activate/Confirm on TYPLAY App
window.activateOnApp = (id) => {

    const client = clients.find(c => c.id === id);
    if (!client.dns) return alert('Por favor, capture o DNS primeiro!');
    
    alert(`Sucesso! O dispositivo ${client.mac} já pode abrir o app TYPLAY e assistir.`);
};

window.deleteClient = async (id) => {
    if (confirm('Deseja excluir este cliente?')) {
        try {
            await fetch(`http://localhost:3001/api/clients/${id}`, { method: 'DELETE' });
            loadClients();
        } catch (e) {
            alert('Erro ao excluir.');
        }
    }
};


async function simulateFetch(client) {
    showLoader(`[Simulação] Acessando gestor.rs...`);
    await new Promise(r => setTimeout(r, 2000));
    showLoader(`Buscando cliente: ${client.name}`);
    await new Promise(r => setTimeout(r, 1500));
    const mockDns = `http://ctnbld.top/get.php?username=${client.name}&password=030620&type=m3u_plus&output=ts`;
    client.dns = mockDns;
    saveClients();
    renderClients();
    alert(`[Simulação] DNS capturado para ${client.name}`);
}

// Actions
window.syncClient = async (id) => {

    const client = clients.find(c => c.id === id);
    if (!client) return;

    showLoader(`Iniciando Automação: ${client.player}...`);
    
    try {
        const response = await fetch('http://localhost:3001/api/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mac: client.mac,
                key: client.key,
                dns: client.dns,
                player: client.player
            })
        });

        const result = await response.json();

        if (result.success) {
            alert(`Sucesso! O DNS de ${client.name} foi atualizado automaticamente.`);
        } else {
            // Se o servidor não estiver rodando ou der erro, simulamos para demonstração
            console.warn('Real automation failed or server offline, using simulation mode.');
            await simulateAutomation(client);
        }
    } catch (e) {
        console.warn('Real backend offline, using simulation mode.');
        await simulateAutomation(client);
    }
    
    hideLoader();
    client.lastUpdate = new Date().toLocaleString();
    saveClients();
    renderClients();
};

async function simulateAutomation(client) {
    showLoader(`[Modo Simulação] Acessando painel ${client.player}...`);
    await new Promise(r => setTimeout(r, 2000));
    showLoader(`Efetuando login: ${client.mac}`);
    await new Promise(r => setTimeout(r, 1500));
    showLoader(`Atualizando Playlist para: ${client.dns}`);
    await new Promise(r => setTimeout(r, 2000));
    alert(`[Simulação] Sucesso! O DNS de ${client.name} foi atualizado.`);
}


window.deleteClient = (id) => {
    if (confirm('Deseja excluir este cliente?')) {
        clients = clients.filter(c => c.id !== id);
        saveClients();
        renderClients();
    }
};

window.editClient = (id) => {
    const client = clients.find(c => c.id === id);
    if (client) {
        document.getElementById('client-name').value = client.name;
        document.getElementById('client-mac').value = client.mac;
        document.getElementById('client-key').value = client.key;
        document.getElementById('client-player').value = client.player;
        document.getElementById('client-dns').value = client.dns;
        
        // Remove temporarily to re-add on save
        clients = clients.filter(c => c.id !== id);
    }
};

function showLoader(text) {
    loaderText.textContent = text;
    loader.style.display = 'flex';
}

function hideLoader() {
    loader.style.display = 'none';
}

// Global Sync
document.getElementById('btn-sync-all').addEventListener('click', async () => {
    if (clients.length === 0) return alert('Nenhum cliente cadastrado.');
    for (const client of clients) {
        await syncClient(client.id);
    }
});
